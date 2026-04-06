import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Routes } from '../constants/routes';
import { HikeDiscoveryScreen } from '../screens/hikes/HikeDiscoveryScreen';
import { HikeDetailScreen } from '../screens/hikes/HikeDetailScreen';
import { HikeCreateScreen } from '../screens/hikes/HikeCreateScreen';
import { HikeManageScreen } from '../screens/hikes/HikeManageScreen';
import { HikeMapScreen } from '../screens/hikes/HikeMapScreen';
import { colors } from '../constants/theme';

const Stack = createStackNavigator();

export function HikeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.text.inverse,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name={Routes.DISCOVERY} component={HikeDiscoveryScreen} options={{ title: 'Discover Hikes' }} />
      <Stack.Screen name={Routes.HIKE_DETAIL} component={HikeDetailScreen} options={{ title: 'Hike Details' }} />
      <Stack.Screen name={Routes.HIKE_CREATE} component={HikeCreateScreen} options={{ title: 'Create Hike' }} />
      <Stack.Screen name={Routes.HIKE_MANAGE} component={HikeManageScreen} options={{ title: 'Manage Hike' }} />
      <Stack.Screen name={Routes.HIKE_MAP} component={HikeMapScreen} options={{ title: 'Trail Map' }} />
    </Stack.Navigator>
  );
}
