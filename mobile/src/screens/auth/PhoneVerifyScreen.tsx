import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { authApi } from '../../api/auth.api';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { OTPInput } from '../../components/auth/OTPInput';
import { colors, spacing, typography } from '../../constants/theme';

export function PhoneVerifyScreen() {
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [isLoading, setIsLoading] = useState(false);

  const sendOtp = async () => {
    if (!phone.startsWith('+') || phone.length < 8) {
      Alert.alert('Invalid phone', 'Enter phone in international format, e.g. +1234567890');
      return;
    }
    setIsLoading(true);
    try {
      await authApi.sendPhoneOtp(phone);
      setStep('otp');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed to send OTP';
      Alert.alert('Error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (code: string) => {
    setIsLoading(true);
    try {
      await authApi.verifyPhoneOtp(phone, code);
      Alert.alert('Success', 'Phone verified successfully!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Invalid code';
      Alert.alert('Error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>📱</Text>
        <Text style={styles.title}>Verify your phone</Text>

        {step === 'phone' ? (
          <>
            <Text style={styles.subtitle}>Enter your phone number to receive a verification code.</Text>
            <AppInput label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+1 (555) 000-0000" />
            <AppButton title="Send Code" onPress={sendOtp} isLoading={isLoading} size="lg" />
          </>
        ) : (
          <>
            <Text style={styles.subtitle}>Enter the 6-digit code sent to {phone}</Text>
            <OTPInput onComplete={verifyOtp} disabled={isLoading} />
            <AppButton title="Resend Code" variant="ghost" onPress={() => setStep('phone')} style={styles.resendBtn} textStyle={{ color: colors.primary }} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.lg, paddingTop: spacing.xxl },
  emoji: { fontSize: 64, marginBottom: spacing.lg, textAlign: 'center' },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.sm, textAlign: 'center' },
  subtitle: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.xl, textAlign: 'center' },
  resendBtn: { marginTop: spacing.lg, alignSelf: 'center' },
});
