import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { AuthStackParams } from '../../navigation/AuthStack';
import { AppButton } from '../../components/common/AppButton';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';

type Props = { navigation: StackNavigationProp<AuthStackParams, typeof Routes.WELCOME> };

export function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🥾</Text>
        <Text style={styles.title}>Hiking Buddy</Text>
        <Text style={styles.subtitle}>Find your perfect trail partner. Adventure safely, together.</Text>
      </View>

      <View style={styles.actions}>
        <AppButton title="Get Started" onPress={() => navigation.navigate(Routes.SIGN_UP)} size="lg" style={styles.btn} />
        <AppButton
          title="Sign In"
          onPress={() => navigation.navigate(Routes.SIGN_IN)}
          variant="outline"
          size="lg"
          style={styles.btn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary, justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 80, marginBottom: spacing.lg },
  title: { fontSize: typography.fontSizes.xxxl, fontWeight: typography.fontWeights.bold, color: colors.text.inverse, marginBottom: spacing.md },
  subtitle: { fontSize: typography.fontSizes.lg, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 26 },
  actions: { gap: spacing.md },
  btn: { backgroundColor: undefined },
});
