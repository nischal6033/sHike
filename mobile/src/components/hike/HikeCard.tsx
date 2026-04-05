import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../../constants/theme';
import type { IHike } from '@shike/shared';

interface HikeCardProps {
  hike: IHike;
  onPress: () => void;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: colors.difficulty.easy,
  moderate: colors.difficulty.moderate,
  hard: colors.difficulty.hard,
  expert: colors.difficulty.expert,
};

export function HikeCard({ hike, onPress }: HikeCardProps) {
  const spotsLeft = hike.maxGroupSize - hike.currentParticipants;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {hike.photoUrl ? (
        <Image source={{ uri: hike.photoUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Ionicons name="trail-sign-outline" size={40} color={colors.primary} />
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>{hike.title}</Text>
          <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[hike.difficulty] ?? colors.primary }]}>
            <Text style={styles.difficultyText}>{hike.difficulty.toUpperCase()}</Text>
          </View>
        </View>

        <Text style={styles.trail} numberOfLines={1}>
          <Ionicons name="location-outline" size={13} color={colors.text.secondary} /> {hike.locationName}
        </Text>

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color={colors.text.secondary} />
            <Text style={styles.metaText}>
              {new Date(hike.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={colors.text.secondary} />
            <Text style={styles.metaText}>{Math.floor(hike.duration / 60)}h {hike.duration % 60 ? `${hike.duration % 60}m` : ''}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={14} color={spotsLeft <= 2 ? colors.warning : colors.text.secondary} />
            <Text style={[styles.metaText, spotsLeft <= 2 && { color: colors.warning }]}>
              {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} left
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  image: { width: '100%', height: 160 },
  imagePlaceholder: { backgroundColor: colors.divider, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.xs },
  title: { flex: 1, fontSize: typography.fontSizes.lg, fontWeight: typography.fontWeights.semibold, color: colors.text.primary, marginRight: spacing.sm },
  difficultyBadge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: borderRadius.full },
  difficultyText: { fontSize: typography.fontSizes.xs, fontWeight: typography.fontWeights.bold, color: '#fff' },
  trail: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, marginBottom: spacing.sm },
  meta: { flexDirection: 'row', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: typography.fontSizes.sm, color: colors.text.secondary },
});
