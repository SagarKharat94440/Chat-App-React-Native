import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';
import Colors from '../constants/Colors';

/**
 * MessageInput — text input + send button at the bottom of the chat.
 * Emits typing events and sends messages on submit.
 */
const MessageInput = ({ onSendMessage, onTyping, disabled }) => {
  const [message, setMessage] = useState('');
  const typingTimeoutRef = useRef(null);

  /** Called when the user presses the send button */
  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message);
      setMessage('');
      onTyping(false);
    }
  };

  /** Track text changes and emit typing events */
  const handleChange = (text) => {
    setMessage(text);

    if (text.length > 0 && !disabled) {
      onTyping(true);

      // Stop typing after 1s of inactivity
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 1000);
    } else {
      onTyping(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, disabled && styles.inputDisabled]}
        value={message}
        onChangeText={handleChange}
        placeholder={
          disabled
            ? 'Select a room to start chatting...'
            : 'Type a message...'
        }
        placeholderTextColor={Colors.textMuted}
        editable={!disabled}
        maxLength={500}
        multiline={false}
        returnKeyType="send"
        onSubmitEditing={handleSend}
        blurOnSubmit={false}
      />

      <TouchableOpacity
        style={[
          styles.sendBtn,
          (disabled || !message.trim()) && styles.sendBtnDisabled,
        ]}
        onPress={handleSend}
        disabled={disabled || !message.trim()}
        activeOpacity={0.7}
      >
        <Text style={styles.sendIcon}>➤</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
    marginRight: 8,
  },
  inputDisabled: {
    backgroundColor: '#f0f0f0',
    opacity: 0.7,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#ccc',
  },
  sendIcon: {
    color: Colors.white,
    fontSize: 18,
  },
});

export default MessageInput;
