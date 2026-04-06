import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';
import type { DecryptedMessage } from '../../store/message.store';

interface MessageBubbleProps {
  message: DecryptedMessage;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const hasPlaintext = !!message.plaintext;
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.container, isOwn ? styles.containerOwn : styles.containerOther]}>
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {hasPlaintext ? (
          <Text style={[styles.text, isOwn ? styles.textOwn : styles.textOther]}>
            {message.plaintext}
          </Text>
        ) : (
          <View style={styles.encryptedRow}>
            <Ionicons name="lock-closed" size={12} color={isOwn ? 'rgba(255,255,255,0.7)' : colors.text.secondary} />
            <Text style={[styles.encryptedText, isOwn ? styles.textOwn : styles.textOther]}>
              {' '}Encrypted message
            </Text>
          </View>
        )}
        <View style={styles.footer}>
          <Text style={[styles.time, isOwn ? styles.timeOwn : styles.timeOther]}>{time}</Text>
          {isOwn && (
            <Ionicons
              name={message.read ? 'checkmark-done' : 'checkmark'}
              size={12}
              color="rgba(255,255,255,0.7)"
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  containerOwn: { alignItems: 'flex-end' },
  containerOther: { alignItems: 'flex-start' },
  bubble: { maxWidth: '75%', padding: spacing.sm, borderRadius: borderRadius.lg },
  bubbleOwn: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: colors.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
  text: { fontSize: typography.fontSizes.md, lineHeight: 22 },
  textOwn: { color: colors.text.inverse },
  textOther: { color: colors.text.primary },
  encryptedRow: { flexDirection: 'row', alignItems: 'center' },
  encryptedText: { fontSize: typography.fontSizes.sm, fontStyle: 'italic' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 2 },
  time: { fontSize: typography.fontSizes.xs },
  timeOwn: { color: 'rgba(255,255,255,0.7)' },
  timeOther: { color: colors.text.secondary },
});
