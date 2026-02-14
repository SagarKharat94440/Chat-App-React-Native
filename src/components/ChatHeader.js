import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

/**
 * ChatHeader — top bar showing room name, connection status,
 * a hamburger menu for the room drawer and an online users button.
 */
const ChatHeader = ({
  roomName,
  connectionStatus,
  onlineCount,
  onMenuPress,
  onUsersPress,
}) => {
  // Map connection status to a readable label and color
  const statusConfig = {
    connected: { label: 'Connected', color: Colors.success },
    connecting: { label: 'Connecting...', color: Colors.warning },
    disconnected: { label: 'Disconnected', color: Colors.danger },
  };
  const status = statusConfig[connectionStatus] || statusConfig.disconnected;

  return (
    <View style={styles.header}>
      {/* Hamburger menu — opens room drawer */}
      <TouchableOpacity onPress={onMenuPress} style={styles.menuBtn}>
        <Text style={styles.menuIcon}>☰</Text>
      </TouchableOpacity>

      {/* Room name + connection status */}
      <View style={styles.info}>
        <Text style={styles.roomName} numberOfLines={1}>
          {roomName ? `#${roomName}` : 'Select a room'}
        </Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: status.color }]} />
          <Text style={styles.statusLabel}>{status.label}</Text>
        </View>
      </View>

      {/* Online users button */}
      <TouchableOpacity onPress={onUsersPress} style={styles.usersBtn}>
        <Text style={styles.usersBtnText}>👥 {onlineCount}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 12,
    elevation: 4,
  },
  menuBtn: {
    padding: 6,
    marginRight: 10,
  },
  menuIcon: {
    fontSize: 22,
    color: Colors.white,
  },
  info: {
    flex: 1,
  },
  roomName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
  },
  usersBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  usersBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default ChatHeader;
