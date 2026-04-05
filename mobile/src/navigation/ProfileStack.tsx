import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Routes } from '../constants/routes';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { VerificationScreen } from '../screens/profile/VerificationScreen';
import { EmergencyContactsScreen } from '../screens/profile/EmergencyContactsScreen';
import { colors } from '../constants/theme';

const Stack = createStackNavigator();

export function ProfileStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.text.inverse,
      }}
    >
      <Stack.Screen name={Routes.PROFILE_VIEW} component={ProfileScreen} options={{ title: 'My Profile' }} />
      <Stack.Screen name={Routes.PROFILE_EDIT} component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
      <Stack.Screen name={Routes.VERIFICATION} component={VerificationScreen} options={{ title: 'Verification' }} />
      <Stack.Screen name={Routes.EMERGENCY_CONTACTS} component={EmergencyContactsScreen} options={{ title: 'Emergency Contacts' }} />
    </Stack.Navigator>
  );
}
