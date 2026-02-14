import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

/**
 * TypingIndicator — shows who is currently typing.
 * Renders nothing when nobody is typing.
 */
const TypingIndicator = ({ typingUsers }) => {
  if (!typingUsers || typingUsers.length === 0) return null;

  // Build a descriptive text like the web version
  const getTypingText = () => {
    if (typingUsers.length === 1) {
      return `${typingUsers[0]} is typing`;
    } else if (typingUsers.length === 2) {
      return `${typingUsers[0]} and ${typingUsers[1]} are typing`;
    }
    return `${typingUsers.length} people are typing`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>✏️</Text>
      <Text style={styles.text}>{getTypingText()}</Text>
      {/* Simple animated dots */}
      <Text style={styles.dots}>...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: Colors.cardBg,
  },
  icon: {
    fontSize: 14,
    marginRight: 6,
  },
  text: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  dots: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '700',
    marginLeft: 2,
  },
});

export default TypingIndicator;
