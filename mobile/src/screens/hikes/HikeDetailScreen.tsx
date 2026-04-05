import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useHikeStore } from '../../store/hike.store';
import { useAuthStore } from '../../store/auth.store';
import { hikeApi } from '../../api/hike.api';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing, typography, shadows } from '../../constants/theme';

type Props = { route: RouteProp<Record<string, { hikeId: string }>, string> };

export function HikeDetailScreen({ route }: Props) {
  const { hikeId } = route.params;
  const { selectedHike, fetchHike, isLoading } = useHikeStore();
  const { user } = useAuthStore();
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    void fetchHike(hikeId);
  }, [hikeId]);

  if (isLoading || !selectedHike) {
    return <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>;
  }

  const hike = selectedHike;
  const isOrganizer = user?._id === (hike.organizerId as unknown as string);

  const handleJoin = async () => {
    setIsJoining(true);
    try {
      await hikeApi.joinHike(hike._id);
      Alert.alert('Request sent!', 'Your join request has been sent to the organizer.');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed to join';
      Alert.alert('Error', msg);
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {hike.photoUrl ? (
        <Image source={{ uri: hike.photoUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Ionicons name="trail-sign" size={60} color={colors.primary} />
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{hike.title}</Text>
        <Text style={styles.trail}>{hike.trailName} · {hike.locationName}</Text>

        <View style={styles.statsRow}>
          <StatItem icon="calendar" label={new Date(hike.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} />
          <StatItem icon="time" label={`${Math.floor(hike.duration / 60)}h ${hike.duration % 60 ? `${hike.duration % 60}m` : ''}`} />
          <StatItem icon="people" label={`${hike.currentParticipants}/${hike.maxGroupSize}`} />
          <StatItem icon="trending-up" label={hike.difficulty} />
        </View>

        <Text style={styles.sectionTitle}>About this hike</Text>
        <Text style={styles.description}>{hike.description}</Text>

        {hike.requiredGear.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Required gear</Text>
            {hike.requiredGear.map((gear, i) => (
              <Text key={i} style={styles.gearItem}>• {gear}</Text>
            ))}
          </>
        )}

        {!isOrganizer && hike.status === 'open' && (
          <AppButton title="Request to Join" onPress={handleJoin} isLoading={isJoining} size="lg" style={styles.joinBtn} />
        )}
        {isOrganizer && (
          <AppButton title="Manage Hike" variant="outline" onPress={() => {}} size="lg" style={styles.joinBtn} />
        )}
        {hike.status === 'full' && !isOrganizer && (
          <View style={styles.fullBadge}><Text style={styles.fullText}>This hike is full</Text></View>
        )}
      </View>
    </ScrollView>
  );
}

function StatItem({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={statStyles.container}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}
const statStyles = StyleSheet.create({
  container: { alignItems: 'center', flex: 1 },
  label: { fontSize: typography.fontSizes.xs, color: colors.text.secondary, marginTop: 4, textAlign: 'center' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: 220 },
  imagePlaceholder: { backgroundColor: colors.divider, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg },
  title: { fontSize: typography.fontSizes.xxl, fontWeight: typography.fontWeights.bold, color: colors.text.primary, marginBottom: spacing.xs },
  trail: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: spacing.lg },
  statsRow: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, marginBottom: spacing.lg, ...shadows.sm },
  sectionTitle: { fontSize: typography.fontSizes.lg, fontWeight: typography.fontWeights.semibold, color: colors.text.primary, marginBottom: spacing.sm, marginTop: spacing.sm },
  description: { fontSize: typography.fontSizes.md, color: colors.text.secondary, lineHeight: 24, marginBottom: spacing.md },
  gearItem: { fontSize: typography.fontSizes.md, color: colors.text.secondary, marginBottom: 4 },
  joinBtn: { marginTop: spacing.lg },
  fullBadge: { backgroundColor: colors.border, borderRadius: 8, padding: spacing.md, alignItems: 'center', marginTop: spacing.lg },
  fullText: { color: colors.text.secondary, fontWeight: typography.fontWeights.semibold },
});
