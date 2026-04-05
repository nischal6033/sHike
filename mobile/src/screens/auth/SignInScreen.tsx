import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { AuthStackParams } from '../../navigation/AuthStack';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { useAuthStore } from '../../store/auth.store';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';

type Props = { navigation: StackNavigationProp<AuthStackParams, typeof Routes.SIGN_IN> };

export function SignInScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const { login, isLoading, error, clearError } = useAuthStore();

  const validate = () => {
    const e: typeof errors = {};
    if (!email.includes('@')) e.email = 'Enter a valid email address';
    if (password.length < 1) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    clearError();
    try {
      const result = await login(email.trim(), password);
      if (result.requiresTwoFactor && result.challengeToken) {
        navigation.navigate(Routes.TWO_FACTOR, { challengeToken: result.challengeToken });
      }
      // If !requiresTwoFactor, AppNavigator will automatically switch to MainTabs
    } catch {
      // error is in store
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Welcome back 👋</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>

        {error && <View style={styles.errorBanner}><Text style={styles.errorText}>{error}</Text></View>}

        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
          placeholder="you@example.com"
        />
        <AppInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          isPassword
          error={errors.password}
          placeholder="••••••••"
        />

        <AppButton
          title="Forgot Password?"
          variant="ghost"
          size="sm"
          onPress={() => navigation.navigate(Routes.FORGOT_PASSWORD)}
          style={styles.forgotBtn}
          textStyle={{ color: colors.primary }}
        />

        <AppButton title="Sign In" onPress={handleLogin} isLoading={isLoading} size="lg" style={styles.submitBtn} />

        <AppButton
          title="Don't have an account? Sign Up"
          variant="ghost"
          onPress={() => navigation.replace(Routes.SIGN_UP)}
          textStyle={{ color: colors.text.secondary }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingTop: spacing.xxl },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.xs },
  subtitle: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.xl },
  errorBanner: { backgroundColor: '#fde8e8', borderRadius: 8, padding: spacing.md, marginBottom: spacing.md },
  errorText: { color: colors.error, fontSize: typography.fontSizes.sm },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: spacing.md },
  submitBtn: { marginBottom: spacing.md },
});
