import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useAuthStore } from '../../store/auth.store';
import { AppButton } from '../../components/common/AppButton';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography, shadows } from '../../constants/theme';

type Props = { navigation: StackNavigationProp<Record<string, object | undefined>> };

export function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuthStore();
  if (!user) return null;

  const badgeLabels: Record<string, string> = {
    email_verified: '✉️ Email',
    phone_verified: '📱 Phone',
    id_verified: '🪪 ID',
    background_checked: '✅ Background',
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.firstName[0]}{user.lastName[0]}</Text>
        </View>
        <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
        <Text style={styles.skillLevel}>{user.skillLevel?.charAt(0).toUpperCase()}{user.skillLevel?.slice(1)} hiker</Text>
        <View style={styles.badges}>
          {user.verificationBadges?.map((badge) => (
            <View key={badge} style={styles.badge}>
              <Text style={styles.badgeText}>{badgeLabels[badge] ?? badge}</Text>
            </View>
          ))}
        </View>
        {user.bio && <Text style={styles.bio}>{user.bio}</Text>}
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{user.reputationScore?.toFixed(1) ?? '—'}</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{user.interests?.length ?? 0}</Text>
          <Text style={styles.statLabel}>Interests</Text>
        </View>
      </View>

      <View style={styles.menu}>
        <MenuItem icon="create-outline" label="Edit Profile" onPress={() => navigation.navigate(Routes.PROFILE_EDIT)} />
        <MenuItem icon="shield-checkmark-outline" label="Verification" onPress={() => navigation.navigate(Routes.VERIFICATION)} />
        <MenuItem icon="call-outline" label="Emergency Contacts" onPress={() => navigation.navigate(Routes.EMERGENCY_CONTACTS)} />
        <MenuItem icon="star-outline" label="My Ratings" onPress={() => navigation.navigate(Routes.RATINGS)} />
      </View>

      <AppButton title="Sign Out" variant="outline" onPress={logout} style={styles.logoutBtn} />
    </ScrollView>
  );
}

function MenuItem({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={menuStyles.row} onPress={onPress}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={menuStyles.label}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.text.secondary} />
    </TouchableOpacity>
  );
}
const menuStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider },
  label: { flex: 1, fontSize: typography.fontSizes.md, color: colors.text.primary },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  header: { alignItems: 'center', padding: spacing.xl, backgroundColor: colors.surface },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm },
  avatarText: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: '#fff' },
  name: { fontSize: typography.fontSizes.xl, fontWeight: typography.fontWeights.bold, color: colors.text.primary },
  skillLevel: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm, justifyContent: 'center' },
  badge: { backgroundColor: colors.primaryLight + '20', borderRadius: 12, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  badgeText: { fontSize: typography.fontSizes.xs, color: colors.primaryLight },
  bio: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, textAlign: 'center', marginTop: spacing.sm, paddingHorizontal: spacing.lg },
  stats: { flexDirection: 'row', backgroundColor: colors.surface, margin: spacing.md, borderRadius: 12, ...shadows.sm },
  statItem: { flex: 1, alignItems: 'center', padding: spacing.md },
  statValue: { fontSize: typography.fontSizes.xl, fontWeight: typography.fontWeights.bold, color: colors.primary },
  statLabel: { fontSize: typography.fontSizes.sm, color: colors.text.secondary },
  statDivider: { width: 1, backgroundColor: colors.divider, marginVertical: spacing.md },
  menu: { backgroundColor: colors.surface, marginHorizontal: spacing.md, borderRadius: 12, overflow: 'hidden', ...shadows.sm },
  logoutBtn: { margin: spacing.md, marginTop: spacing.lg },
});
