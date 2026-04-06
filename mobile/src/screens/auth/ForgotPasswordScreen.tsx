import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { authApi } from '../../api/auth.api';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing, typography } from '../../constants/theme';

export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.includes('@')) { Alert.alert('Error', 'Enter a valid email address.'); return; }
    setIsLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.emoji}>✉️</Text>
          <Text style={styles.title}>Check your email</Text>
          <Text style={styles.body}>If an account exists for {email}, we've sent a password reset link.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Reset password</Text>
        <Text style={styles.body}>Enter your email and we'll send you a reset link.</Text>
        <AppInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" />
        <AppButton title="Send Reset Link" onPress={handleSubmit} isLoading={isLoading} size="lg" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.lg, paddingTop: spacing.xxl },
  emoji: { fontSize: 64, textAlign: 'center', marginBottom: spacing.lg },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.sm },
  body: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.xl },
});
