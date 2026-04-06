import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { AuthStackParams } from '../../navigation/AuthStack';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { useAuthStore } from '../../store/auth.store';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';

type Props = { navigation: StackNavigationProp<AuthStackParams, typeof Routes.SIGN_UP> };

export function SignUpScreen({ navigation }: Props) {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { register, isLoading, error, clearError } = useAuthStore();

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.includes('@')) e.email = 'Enter a valid email address';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(form.password)) e.password = 'Password must contain an uppercase letter';
    if (!/[0-9]/.test(form.password)) e.password = 'Password must contain a number';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    clearError();
    try {
      await register(form.email.trim(), form.password, form.firstName.trim(), form.lastName.trim());
      navigation.navigate(Routes.EMAIL_VERIFY, { email: form.email });
    } catch {
      // error in store
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join the Hiking Buddy community</Text>

        {error && <View style={styles.errorBanner}><Text style={styles.errorText}>{error}</Text></View>}

        <View style={styles.nameRow}>
          <AppInput label="First Name" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} style={styles.nameInput} placeholder="Jane" />
          <AppInput label="Last Name" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} style={styles.nameInput} placeholder="Doe" />
        </View>
        <AppInput label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" error={errors.email} placeholder="you@example.com" />
        <AppInput label="Password" value={form.password} onChangeText={set('password')} isPassword error={errors.password} placeholder="Min 8 chars, 1 uppercase, 1 number" />
        <AppInput label="Confirm Password" value={form.confirmPassword} onChangeText={set('confirmPassword')} isPassword error={errors.confirmPassword} placeholder="••••••••" />

        <AppButton title="Create Account" onPress={handleRegister} isLoading={isLoading} size="lg" style={styles.submitBtn} />
        <AppButton title="Already have an account? Sign In" variant="ghost" onPress={() => navigation.replace(Routes.SIGN_IN)} textStyle={{ color: colors.text.secondary }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.xs },
  subtitle: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.xl },
  errorBanner: { backgroundColor: '#fde8e8', borderRadius: 8, padding: spacing.md, marginBottom: spacing.md },
  errorText: { color: colors.error, fontSize: typography.fontSizes.sm },
  nameRow: { flexDirection: 'row', gap: spacing.sm },
  nameInput: { flex: 1 },
  submitBtn: { marginBottom: spacing.md },
});
