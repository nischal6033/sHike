import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { hikeApi } from '../../api/hike.api';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing, typography } from '../../constants/theme';

type Props = { route: RouteProp<Record<string, { hikeId: string }>, string> };

interface Participant {
  _id: string;
  status: string;
  userId: { _id: string; firstName: string; lastName: string };
}

export function HikeManageScreen({ route }: Props) {
  const { hikeId } = route.params;
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try {
      const data = await hikeApi.getParticipants(hikeId);
      setParticipants(data as Participant[]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { void load(); }, [hikeId]);

  const approve = async (userId: string) => {
    try {
      await hikeApi.approveParticipant(hikeId, userId);
      void load();
    } catch (err: unknown) {
      Alert.alert('Error', (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed');
    }
  };

  const decline = async (userId: string) => {
    try {
      await hikeApi.declineParticipant(hikeId, userId);
      void load();
    } catch (err: unknown) {
      Alert.alert('Error', (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed');
    }
  };

  if (isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={participants}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{item.userId.firstName} {item.userId.lastName}</Text>
            <Text style={[styles.status, item.status === 'joined' ? styles.statusJoined : styles.statusPending]}>
              {item.status}
            </Text>
            {item.status === 'pending' && (
              <View style={styles.actions}>
                <AppButton title="Approve" size="sm" onPress={() => approve(item.userId._id)} style={styles.approveBtn} />
                <AppButton title="Decline" size="sm" variant="outline" onPress={() => decline(item.userId._id)} />
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No participants yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider, flexWrap: 'wrap' },
  name: { flex: 1, fontSize: typography.fontSizes.md, color: colors.text.primary },
  status: { fontSize: typography.fontSizes.sm, marginRight: spacing.sm },
  statusJoined: { color: colors.success },
  statusPending: { color: colors.warning },
  actions: { flexDirection: 'row', gap: spacing.sm },
  approveBtn: { marginRight: 0 },
  empty: { textAlign: 'center', padding: spacing.xl, color: colors.text.secondary },
});
