import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Routes } from '../constants/routes';
import { ConversationListScreen } from '../screens/messages/ConversationListScreen';
import { ChatScreen } from '../screens/messages/ChatScreen';
import { colors } from '../constants/theme';

const Stack = createStackNavigator();

export function MessagesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.text.inverse,
      }}
    >
      <Stack.Screen name={Routes.CONVERSATION_LIST} component={ConversationListScreen} options={{ title: 'Messages' }} />
      <Stack.Screen name={Routes.CHAT} component={ChatScreen} />
    </Stack.Navigator>
  );
}
