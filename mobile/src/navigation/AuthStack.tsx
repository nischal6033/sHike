import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Routes } from '../constants/routes';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { SignInScreen } from '../screens/auth/SignInScreen';
import { SignUpScreen } from '../screens/auth/SignUpScreen';
import { EmailVerifyScreen } from '../screens/auth/EmailVerifyScreen';
import { PhoneVerifyScreen } from '../screens/auth/PhoneVerifyScreen';
import { TwoFactorScreen } from '../screens/auth/TwoFactorScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';

export type AuthStackParams = {
  [Routes.WELCOME]: undefined;
  [Routes.SIGN_IN]: undefined;
  [Routes.SIGN_UP]: undefined;
  [Routes.EMAIL_VERIFY]: { email: string };
  [Routes.PHONE_VERIFY]: undefined;
  [Routes.TWO_FACTOR]: { challengeToken: string };
  [Routes.FORGOT_PASSWORD]: undefined;
};

const Stack = createStackNavigator<AuthStackParams>();

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={Routes.WELCOME} component={WelcomeScreen} />
      <Stack.Screen name={Routes.SIGN_IN} component={SignInScreen} />
      <Stack.Screen name={Routes.SIGN_UP} component={SignUpScreen} />
      <Stack.Screen name={Routes.EMAIL_VERIFY} component={EmailVerifyScreen} />
      <Stack.Screen name={Routes.PHONE_VERIFY} component={PhoneVerifyScreen} />
      <Stack.Screen name={Routes.TWO_FACTOR} component={TwoFactorScreen} />
      <Stack.Screen name={Routes.FORGOT_PASSWORD} component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}
