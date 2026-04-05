import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { hikeApi } from '../../api/hike.api';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing, typography } from '../../constants/theme';

type Props = { navigation: StackNavigationProp<Record<string, object | undefined>> };

export function HikeCreateScreen({ navigation }: Props) {
  const [form, setForm] = useState({
    title: '', description: '', trailName: '', locationName: '',
    latitude: '', longitude: '', difficulty: 'moderate',
    date: '', duration: '180', maxGroupSize: '8',
  });
  const [isLoading, setIsLoading] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleCreate = async () => {
    if (!form.title || !form.description || !form.trailName || !form.date) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }
    setIsLoading(true);
    try {
      await hikeApi.createHike({
        title: form.title,
        description: form.description,
        trailName: form.trailName,
        locationName: form.locationName,
        latitude: parseFloat(form.latitude) || 0,
        longitude: parseFloat(form.longitude) || 0,
        difficulty: form.difficulty as 'easy' | 'moderate' | 'hard' | 'expert',
        date: new Date(form.date),
        duration: parseInt(form.duration, 10),
        maxGroupSize: parseInt(form.maxGroupSize, 10),
      } as Parameters<typeof hikeApi.createHike>[0]);
      Alert.alert('Hike created!', 'Your hike is now live.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed to create hike';
      Alert.alert('Error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <AppInput label="Title *" value={form.title} onChangeText={set('title')} placeholder="e.g. Sunrise Trail Adventure" />
      <AppInput label="Trail Name *" value={form.trailName} onChangeText={set('trailName')} placeholder="e.g. Blue Ridge Trail" />
      <AppInput label="Location Name *" value={form.locationName} onChangeText={set('locationName')} placeholder="e.g. Blue Ridge Mountains, VA" />
      <AppInput label="Description *" value={form.description} onChangeText={set('description')} multiline numberOfLines={4} placeholder="Describe the hike, meeting point, what to expect..." />
      <AppInput label="Date *" value={form.date} onChangeText={set('date')} placeholder="2024-06-15T08:00:00Z (ISO format)" />
      <AppInput label="Duration (minutes)" value={form.duration} onChangeText={set('duration')} keyboardType="numeric" placeholder="180" />
      <AppInput label="Max Group Size" value={form.maxGroupSize} onChangeText={set('maxGroupSize')} keyboardType="numeric" placeholder="8" />
      <AppButton title="Create Hike" onPress={handleCreate} isLoading={isLoading} size="lg" style={styles.submitBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  submitBtn: { marginTop: spacing.md },
});
