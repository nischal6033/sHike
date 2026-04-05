import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/auth.store';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing, typography } from '../../constants/theme';
import { authApi } from '../../api/auth.api';

export function VerificationScreen() {
  const { user } = useAuthStore();

  const badges = user?.verificationBadges ?? [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Account Verification</Text>
      <Text style={styles.subtitle}>Verify your identity to access more hikes and build trust with the community.</Text>

      <VerificationItem
        icon="mail"
        title="Email Verified"
        verified={badges.includes('email_verified')}
        description="Confirm your email address to get started."
      />
      <VerificationItem
        icon="phone-portrait"
        title="Phone Verified"
        verified={badges.includes('phone_verified')}
        description="Verify your phone number for added security."
        action={badges.includes('phone_verified') ? undefined : { label: 'Verify Phone', onPress: () => {} }}
      />
      <VerificationItem
        icon="card"
        title="ID Verified"
        verified={badges.includes('id_verified')}
        description="Verify your government-issued ID (Jumio/IDology)."
        action={badges.includes('id_verified') ? undefined : { label: 'Verify ID', onPress: () => Alert.alert('ID Verification', 'This will redirect to a secure third-party verification service.') }}
      />
      <VerificationItem
        icon="shield-checkmark"
        title="Background Check"
        verified={badges.includes('background_checked')}
        description="Run a background check to unlock all hikes."
        action={badges.includes('background_checked') ? undefined : { label: 'Start Check', onPress: () => Alert.alert('Background Check', 'This will initiate a background check through our partner service.') }}
      />
    </ScrollView>
  );
}

function VerificationItem({ icon, title, verified, description, action }: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  verified: boolean;
  description: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={itemStyles.container}>
      <View style={[itemStyles.iconWrapper, { backgroundColor: verified ? colors.success + '20' : colors.border }]}>
        <Ionicons name={icon} size={24} color={verified ? colors.success : colors.text.secondary} />
      </View>
      <View style={itemStyles.info}>
        <View style={itemStyles.titleRow}>
          <Text style={itemStyles.title}>{title}</Text>
          {verified && <Ionicons name="checkmark-circle" size={18} color={colors.success} />}
        </View>
        <Text style={itemStyles.description}>{description}</Text>
        {!verified && action && (
          <AppButton title={action.label} variant="outline" size="sm" onPress={action.onPress} style={itemStyles.actionBtn} />
        )}
      </View>
    </View>
  );
}

const itemStyles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, marginBottom: spacing.md, gap: spacing.md },
  iconWrapper: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: 4 },
  title: { fontSize: typography.fontSizes.md, fontWeight: typography.fontWeights.semibold, color: colors.text.primary },
  description: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, lineHeight: 20 },
  actionBtn: { marginTop: spacing.sm, alignSelf: 'flex-start' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  title: { fontSize: typography.fontSizes.xl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.xs },
  subtitle: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.lg },
});
