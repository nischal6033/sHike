import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { pushService } from './src/services/push.service';

export default function App() {
  useEffect(() => {
    // Register for push notifications
    pushService.registerForPushNotifications()
      .then((token) => {
        if (token) return pushService.uploadPushToken(token);
      })
      .catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <AppNavigator />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
