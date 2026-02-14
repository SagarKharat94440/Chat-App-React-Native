import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import Colors from '../constants/Colors';
import api from '../services/api';
import { createSocket } from '../services/socket';

// Sub-components (same breakdown as the web frontend)
import ChatHeader from '../components/ChatHeader';
import RoomDrawer from '../components/RoomDrawer';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import TypingIndicator from '../components/TypingIndicator';
import OnlineUsersModal from '../components/OnlineUsersModal';

/**
 * ChatRoomScreen — main screen after login.
 * Manages socket connection, rooms, messages, typing, and online users.
 */
const ChatRoomScreen = ({ user, onLogout }) => {
  const [socket, setSocket] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showUsersModal, setShowUsersModal] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  // Ref to avoid stale closures inside socket listeners
  const currentRoomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ─── Socket setup (runs once) ────────────────────────
  useEffect(() => {
    const newSocket = createSocket();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnectionStatus('connected');
    });

    newSocket.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

    newSocket.on('connect_error', () => {
      setConnectionStatus('disconnected');
    });

    // Incoming chat message
    newSocket.on('chat-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    // Online users list update
    newSocket.on('online-users', (users) => {
      setOnlineUsers(users);
    });

    // Typing indicator
    newSocket.on('typing', ({ typingUsers: typingList }) => {
      setTypingUsers(typingList.filter((u) => u !== user.username));
    });

    // Load rooms on mount
    loadRooms(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Fetch all rooms and auto-join the first one */
  const loadRooms = async (socketInstance) => {
    try {
      const roomsData = await api.getRooms();
      setRooms(roomsData);

      // Auto-join the first room if available
      if (roomsData.length > 0) {
        joinRoom(roomsData[0], socketInstance);
      }
    } catch (err) {
      console.error('Error loading rooms:', err);
    }
  };

  /** Join a specific room */
  const joinRoom = useCallback(
    async (room, socketInstance) => {
      const sock = socketInstance || socket;
      if (!sock) return;

      // Don't rejoin the same room
      if (currentRoomRef.current?._id === room._id) return;

      currentRoomRef.current = room;
      setCurrentRoom(room);
      setMessages([]);
      setOnlineUsers([]);
      setTypingUsers([]);

      // Tell the server we're joining
      sock.emit('join-room', {
        roomId: room._id,
        username: user.username,
        userId: user.userId,
      });

      // Fetch existing message history
      try {
        const messagesData = await api.getMessages(room._id);
        setMessages(messagesData);
      } catch (err) {
        console.error('Error loading messages:', err);
      }
    },
    [socket, user],
  );

  /** Send a new chat message */
  const sendMessage = useCallback(
    (messageText) => {
      if (!socket || !currentRoom || !messageText.trim()) return;

      socket.emit('chat-message', {
        roomId: currentRoom._id,
        message: messageText.trim(),
        username: user.username,
        userId: user.userId,
      });
    },
    [socket, currentRoom, user],
  );

  /** Emit typing status to the room */
  const handleTyping = useCallback(
    (isTyping) => {
      if (!socket || !currentRoom) return;

      if (isTyping) {
        socket.emit('typing', {
          roomId: currentRoom._id,
          username: user.username,
          isTyping: true,
        });

        // Auto-stop typing after 2 seconds of inactivity
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
          socket.emit('typing', {
            roomId: currentRoom._id,
            username: user.username,
            isTyping: false,
          });
          typingTimeoutRef.current = null;
        }, 2000);
      } else {
        socket.emit('typing', {
          roomId: currentRoom._id,
          username: user.username,
          isTyping: false,
        });
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = null;
        }
      }
    },
    [socket, currentRoom, user],
  );

  /** Create a new room and auto-join it */
  const createRoom = useCallback(
    async (roomName) => {
      try {
        const newRoom = await api.createRoom(roomName);
        setRooms((prev) => [...prev, newRoom]);
        joinRoom(newRoom);
      } catch (err) {
        Alert.alert('Error', err.message || 'Failed to create room');
      }
    },
    [joinRoom],
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.primaryDark} barStyle="light-content" />

      {/* Top header bar */}
      <ChatHeader
        roomName={currentRoom?.name}
        connectionStatus={connectionStatus}
        onlineCount={onlineUsers.length}
        onMenuPress={() => setShowDrawer(true)}
        onUsersPress={() => setShowUsersModal(true)}
      />

      {/* Message list area */}
      <View style={styles.chatBody}>
        <MessageList messages={messages} currentUser={user} />
        <TypingIndicator typingUsers={typingUsers} />
      </View>

      {/* Message input bar */}
      <MessageInput
        onSendMessage={sendMessage}
        onTyping={handleTyping}
        disabled={!currentRoom || connectionStatus !== 'connected'}
      />

      {/* Slide-in room drawer */}
      <RoomDrawer
        visible={showDrawer}
        onClose={() => setShowDrawer(false)}
        rooms={rooms}
        currentRoom={currentRoom}
        onRoomSelect={(room) => {
          joinRoom(room);
          setShowDrawer(false);
        }}
        onCreateRoom={createRoom}
        user={user}
        connectionStatus={connectionStatus}
        onLogout={onLogout}
      />

      {/* Online users modal */}
      <OnlineUsersModal
        visible={showUsersModal}
        onClose={() => setShowUsersModal(false)}
        users={onlineUsers}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  chatBody: {
    flex: 1,
    backgroundColor: Colors.cardBg,
  },
});

export default ChatRoomScreen;
