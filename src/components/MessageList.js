import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import Colors from '../constants/Colors';

/**
 * MessageList — scrollable list of chat messages.
 * Own messages are aligned right (teal bubble), others left (white bubble).
 */
const MessageList = ({ messages, currentUser }) => {
  const flatListRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      // Small delay to let the list render the new item first
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  /** Format timestamp like the web version */
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    const timeStr = date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (diffHours < 24) {
      return timeStr;
    }
    const dateStr = date.toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
    });
    return `${dateStr} ${timeStr}`;
  };

  /** Check if current message is from the same author as the previous one (within 5 min) */
  const isConsecutive = (index) => {
    if (index === 0) return false;
    const curr = messages[index];
    const prev = messages[index - 1];
    return (
      prev.username === curr.username &&
      prev.userId === curr.userId &&
      new Date(curr.timestamp).getTime() - new Date(prev.timestamp).getTime() < 300000
    );
  };

  /** Render a single message bubble */
  const renderMessage = ({ item, index }) => {
    const isOwn = item.username === currentUser.username;
    const consecutive = isConsecutive(index);

    return (
      <View
        style={[
          styles.messageRow,
          isOwn ? styles.ownRow : styles.otherRow,
          consecutive && styles.consecutiveRow,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isOwn ? styles.ownBubble : styles.otherBubble,
            consecutive && isOwn && styles.ownConsecutiveBubble,
            consecutive && !isOwn && styles.otherConsecutiveBubble,
          ]}
        >
          {/* Show author name for other users' first message in a group */}
          {!isOwn && !consecutive && (
            <Text style={styles.author}>{item.username}</Text>
          )}
          <Text style={[styles.messageText, isOwn && styles.ownMessageText]}>
            {item.message}
          </Text>
          <Text style={[styles.time, isOwn && styles.ownTime]}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  // Empty state — shown when there are no messages yet
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Welcome to the chat! 👋</Text>
      <Text style={styles.emptySubtitle}>
        Start a conversation by sending a message below.
      </Text>
    </View>
  );

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      keyExtractor={(item) => item._id}
      renderItem={renderMessage}
      ListEmptyComponent={renderEmptyState}
      contentContainerStyle={[
        styles.listContent,
        messages.length === 0 && styles.emptyList,
      ]}
      showsVerticalScrollIndicator={false}
    />
  );
};

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  listContent: {
    padding: 12,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  messageRow: {
    marginBottom: 4,
  },
  consecutiveRow: {
    marginBottom: 2,
  },
  ownRow: {
    alignItems: 'flex-end',
  },
  otherRow: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    elevation: 1,
  },
  ownBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 6,
  },
  otherBubble: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  ownConsecutiveBubble: {
    borderTopRightRadius: 6,
  },
  otherConsecutiveBubble: {
    borderTopLeftRadius: 6,
  },
  author: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 2,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  ownMessageText: {
    color: Colors.white,
  },
  time: {
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: 2,
  },
  ownTime: {
    color: 'rgba(255,255,255,0.7)',
  },
});

export default MessageList;
