import React, { useState } from 'react';
import { View, ScrollView, Alert, StyleSheet } from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { userApi } from '../../api/user.api';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing } from '../../constants/theme';

export function EditProfileScreen() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    bio: user?.bio ?? '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    setIsLoading(true);
    try {
      const updated = await userApi.updateProfile(form);
      updateUser(updated);
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch {
      Alert.alert('Error', 'Failed to save profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <AppInput label="First Name" value={form.firstName} onChangeText={set('firstName')} />
      <AppInput label="Last Name" value={form.lastName} onChangeText={set('lastName')} />
      <AppInput label="Bio" value={form.bio} onChangeText={set('bio')} multiline numberOfLines={4} placeholder="Tell other hikers about yourself..." />
      <AppButton title="Save Changes" onPress={save} isLoading={isLoading} size="lg" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
});
