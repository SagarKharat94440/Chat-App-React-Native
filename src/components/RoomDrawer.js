import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Colors from '../constants/Colors';

/**
 * RoomDrawer — slide-in drawer listing all chat rooms.
 * Also contains the "Create Room" form, user info, and logout button.
 * On mobile this replaces the web's fixed sidebar with a modal overlay.
 */
const RoomDrawer = ({
  visible,
  onClose,
  rooms,
  currentRoom,
  onRoomSelect,
  onCreateRoom,
  user,
  connectionStatus,
  onLogout,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');

  /** Submit new room creation */
  const handleCreate = () => {
    if (newRoomName.trim() && newRoomName.trim().length <= 30) {
      onCreateRoom(newRoomName.trim());
      setNewRoomName('');
      setShowCreateForm(false);
    }
  };

  /** Render a single room item */
  const renderRoom = ({ item }) => {
    const isActive = currentRoom?._id === item._id;

    return (
      <TouchableOpacity
        style={[styles.roomItem, isActive && styles.roomItemActive]}
        onPress={() => onRoomSelect(item)}
        activeOpacity={0.7}
      >
        <Text
          style={[styles.roomName, isActive && styles.roomNameActive]}
          numberOfLines={1}
        >
          # {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  // Connection status label
  const statusLabel =
    connectionStatus === 'connected'
      ? '🟢 Online'
      : connectionStatus === 'connecting'
        ? '🟡 Connecting'
        : '🔴 Offline';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={styles.drawer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Drawer header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>💬 Chat Rooms</Text>
            <TouchableOpacity onPress={() => setShowCreateForm(true)} style={styles.addBtn}>
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Create room form */}
          {showCreateForm && (
            <View style={styles.createForm}>
              <TextInput
                style={styles.createInput}
                value={newRoomName}
                onChangeText={setNewRoomName}
                placeholder="Room name..."
                placeholderTextColor={Colors.textMuted}
                autoFocus
                maxLength={30}
              />
              <View style={styles.formActions}>
                <TouchableOpacity
                  style={[
                    styles.formBtn,
                    styles.createBtn,
                    !newRoomName.trim() && styles.formBtnDisabled,
                  ]}
                  onPress={handleCreate}
                  disabled={!newRoomName.trim()}
                >
                  <Text style={styles.formBtnText}>Create</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.formBtn, styles.cancelBtn]}
                  onPress={() => {
                    setShowCreateForm(false);
                    setNewRoomName('');
                  }}
                >
                  <Text style={[styles.formBtnText, styles.cancelBtnText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Room list */}
          <FlatList
            data={rooms}
            keyExtractor={(item) => item._id}
            renderItem={renderRoom}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyRooms}>
                <Text style={styles.emptyRoomsText}>No rooms available</Text>
              </View>
            }
          />

          {/* Footer — user info + logout */}
          <View style={styles.footer}>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.username.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.userTextBlock}>
                <Text style={styles.username} numberOfLines={1}>
                  {user.username}
                </Text>
                <Text style={styles.statusText}>{statusLabel}</Text>
              </View>
              <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
                <Text style={styles.logoutIcon}>⏻</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Close drawer tap area at bottom */}
          <TouchableOpacity style={styles.closeArea} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
  },
  drawer: {
    flex: 1,
    backgroundColor: Colors.sidebarDarker,
    marginRight: 60, // leave a peek so user can tap outside to close
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.sidebarBorder,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
  },
  // ─── Create room form ─────────────────────
  createForm: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.sidebarBorder,
  },
  createInput: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  formActions: {
    flexDirection: 'row',
    gap: 8,
  },
  formBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  createBtn: {
    backgroundColor: Colors.success,
  },
  cancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  formBtnDisabled: {
    opacity: 0.5,
  },
  formBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '500',
  },
  cancelBtnText: {
    color: 'rgba(255,255,255,0.7)',
  },
  // ─── Room list ─────────────────────────────
  listContent: {
    paddingVertical: 8,
  },
  roomItem: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  roomItemActive: {
    backgroundColor: 'rgba(13, 148, 136, 0.3)',
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  roomName: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 15,
    fontWeight: '500',
  },
  roomNameActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  emptyRooms: {
    padding: 20,
    alignItems: 'center',
  },
  emptyRoomsText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
  },
  // ─── Footer ────────────────────────────────
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.sidebarBorder,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 16,
  },
  userTextBlock: {
    flex: 1,
  },
  username: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  logoutBtn: {
    padding: 8,
  },
  logoutIcon: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.7)',
  },
  // ─── Close area ────────────────────────────
  closeArea: {
    padding: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  closeText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
});

export default RoomDrawer;
