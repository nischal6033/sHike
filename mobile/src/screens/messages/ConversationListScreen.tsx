import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useMessageStore } from '../../store/message.store';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';

type Props = { navigation: StackNavigationProp<Record<string, object | undefined>> };

interface Conversation {
  _id: string;
  user: { firstName: string; lastName: string };
  lastMessage?: { timestamp: string };
  unreadCount: number;
}

export function ConversationListScreen({ navigation }: Props) {
  const { conversations, fetchConversations, isLoading } = useMessageStore();

  useEffect(() => { void fetchConversations(); }, []);

  if (isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  return (
    <FlatList
      data={conversations as Conversation[]}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.row}
          onPress={() => navigation.navigate(Routes.CHAT, { userId: item._id, name: `${item.user.firstName} ${item.user.lastName}` })}
        >
          <View style={styles.avatar}><Text style={styles.avatarText}>{item.user.firstName[0]}{item.user.lastName[0]}</Text></View>
          <View style={styles.info}>
            <Text style={styles.name}>{item.user.firstName} {item.user.lastName}</Text>
            <Text style={styles.preview} numberOfLines={1}>🔒 Encrypted message</Text>
          </View>
          {item.unreadCount > 0 && (
            <View style={styles.badge}><Text style={styles.badgeText}>{item.unreadCount}</Text></View>
          )}
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>💬</Text>
          <Text style={styles.emptyText}>No conversations yet.</Text>
          <Text style={styles.emptySubtext}>Join a hike to connect with fellow hikers!</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  avatarText: { color: '#fff', fontWeight: typography.fontWeights.bold, fontSize: typography.fontSizes.md },
  info: { flex: 1 },
  name: { fontSize: typography.fontSizes.md, fontWeight: typography.fontWeights.semibold, color: colors.text.primary },
  preview: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, marginTop: 2 },
  badge: { backgroundColor: colors.primary, borderRadius: 12, minWidth: 24, paddingHorizontal: 6, height: 24, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: typography.fontSizes.xs, fontWeight: typography.fontWeights.bold },
  empty: { flex: 1, alignItems: 'center', padding: spacing.xxl, marginTop: spacing.xxl },
  emptyEmoji: { fontSize: 64, marginBottom: spacing.md },
  emptyText: { fontSize: typography.fontSizes.lg, fontWeight: typography.fontWeights.semibold, color: colors.text.primary },
  emptySubtext: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginTop: spacing.sm, textAlign: 'center' },
});
