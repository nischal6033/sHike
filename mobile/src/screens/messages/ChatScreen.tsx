import React, { useEffect, useState, useRef } from 'react';
import { View, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useMessageStore } from '../../store/message.store';
import { useAuthStore } from '../../store/auth.store';
import { MessageBubble } from '../../components/messages/MessageBubble';
import { messageApi } from '../../api/message.api';
import { userApi } from '../../api/user.api';
import { cryptoService } from '../../services/crypto.service';
import { socketService } from '../../services/socket.service';
import { colors, spacing, typography } from '../../constants/theme';
import type { DecryptedMessage } from '../../store/message.store';

type Props = {
  route: RouteProp<Record<string, { userId: string; name: string }>, string>;
  navigation: StackNavigationProp<Record<string, object | undefined>>;
};

export function ChatScreen({ route, navigation }: Props) {
  const { userId, name } = route.params;
  const { activeConversation, openConversation, addMessage, isLoading } = useMessageStore();
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [recipientPublicKey, setRecipientPublicKey] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    navigation.setOptions({ title: name });
    void openConversation(userId);
    void userApi.getPublicKey(userId).then(setRecipientPublicKey).catch(() => {});

    // Listen for incoming messages via socket
    socketService.on<DecryptedMessage>('message:receive', (msg) => {
      addMessage(msg);
    });

    return () => socketService.off('message:receive');
  }, [userId]);

  const sendMessage = async () => {
    if (!text.trim() || !user) return;
    setIsSending(true);
    const plaintext = text.trim();
    setText('');

    try {
      let payload: Parameters<typeof messageApi.sendMessage>[0];

      if (recipientPublicKey) {
        const { encryptedContent, nonce } = await cryptoService.encryptForUser(plaintext, recipientPublicKey);
        payload = { recipientId: userId, encryptedContent, nonce };
      } else {
        // Fallback: send placeholder if recipient hasn't set up E2E keys yet
        payload = { recipientId: userId, encryptedContent: btoa(plaintext), nonce: 'no-e2e' };
      }

      const message = await messageApi.sendMessage(payload);
      addMessage({ ...message, plaintext } as DecryptedMessage);
      listRef.current?.scrollToEnd({ animated: true });
    } catch (err) {
      setText(plaintext); // restore text on failure
    } finally {
      setIsSending(false);
    }
  };

  const decryptMessages = async (messages: DecryptedMessage[]) => {
    if (!recipientPublicKey) return messages;
    return Promise.all(messages.map(async (msg) => {
      if (msg.plaintext) return msg;
      try {
        const plaintext = await cryptoService.decryptFromUser(msg.encryptedContent, msg.nonce, recipientPublicKey);
        return { ...msg, plaintext };
      } catch {
        return msg;
      }
    }));
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <FlatList
          ref={listRef}
          data={activeConversation?.messages ?? []}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <MessageBubble message={item} isOwn={item.senderId === user?._id} />
          )}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Message"
          placeholderTextColor={colors.text.disabled}
          multiline
          maxLength={2000}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!text.trim() || isSending) && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!text.trim() || isSending}
        >
          <Ionicons name="send" size={20} color={colors.text.inverse} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  messageList: { paddingVertical: spacing.md },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  input: { flex: 1, fontSize: typography.fontSizes.md, color: colors.text.primary, maxHeight: 100, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.background, borderRadius: 20, marginRight: spacing.sm },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: colors.text.disabled },
});
