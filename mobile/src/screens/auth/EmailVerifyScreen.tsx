import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type { AuthStackParams } from '../../navigation/AuthStack';
import { AppButton } from '../../components/common/AppButton';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';

type Props = {
  navigation: StackNavigationProp<AuthStackParams, typeof Routes.EMAIL_VERIFY>;
  route: RouteProp<AuthStackParams, typeof Routes.EMAIL_VERIFY>;
};

export function EmailVerifyScreen({ navigation, route }: Props) {
  const { email } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>📧</Text>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.body}>
          We sent a verification link to <Text style={styles.email}>{email}</Text>.
          Please click the link to activate your account.
        </Text>
        <Text style={styles.note}>The link expires in 24 hours. Check your spam folder if you don't see it.</Text>
      </View>
      <AppButton
        title="Back to Sign In"
        variant="outline"
        onPress={() => navigation.replace(Routes.SIGN_IN)}
        size="lg"
        style={styles.btn}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 72, marginBottom: spacing.lg },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.md, textAlign: 'center' },
  body: { fontSize: typography.fontSizes.md, color: colors.text.secondary, textAlign: 'center', lineHeight: 24, marginBottom: spacing.lg },
  email: { fontWeight: typography.fontWeights.semibold, color: colors.text.primary },
  note: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, textAlign: 'center' },
  btn: { marginBottom: spacing.md },
});
