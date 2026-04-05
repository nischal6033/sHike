import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type { AuthStackParams } from '../../navigation/AuthStack';
import { OTPInput } from '../../components/auth/OTPInput';
import { useAuthStore } from '../../store/auth.store';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';

type Props = {
  navigation: StackNavigationProp<AuthStackParams, typeof Routes.TWO_FACTOR>;
  route: RouteProp<AuthStackParams, typeof Routes.TWO_FACTOR>;
};

export function TwoFactorScreen({ route }: Props) {
  const { challengeToken } = route.params;
  const { loginWithTwoFactor, isLoading, error } = useAuthStore();

  const handleCode = async (code: string) => {
    await loginWithTwoFactor(challengeToken, code);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>🔐</Text>
        <Text style={styles.title}>Two-Factor Authentication</Text>
        <Text style={styles.subtitle}>Enter the 6-digit code from your authenticator app.</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <OTPInput onComplete={handleCode} disabled={isLoading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.lg, justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 64, marginBottom: spacing.lg },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.sm, textAlign: 'center' },
  subtitle: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.xl, textAlign: 'center' },
  error: { color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
});
