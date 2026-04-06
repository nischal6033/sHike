import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet, Text, ActivityIndicator, RefreshControl } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useHikeStore } from '../../store/hike.store';
import { HikeCard } from '../../components/hike/HikeCard';
import { AppButton } from '../../components/common/AppButton';
import { Routes } from '../../constants/routes';
import { colors, spacing, typography } from '../../constants/theme';
import type { IHike } from '@shike/shared';

type Props = { navigation: StackNavigationProp<Record<string, object | undefined>> };

export function HikeDiscoveryScreen({ navigation }: Props) {
  const { hikes, isLoading, discoverHikes, loadMore, pagination } = useHikeStore();

  useEffect(() => {
    void discoverHikes({});
  }, []);

  const handleHikePress = (hike: IHike) => {
    navigation.navigate(Routes.HIKE_DETAIL, { hikeId: hike._id });
  };

  if (isLoading && hikes.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={hikes}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <HikeCard hike={item} onPress={() => handleHikePress(item)} />}
        contentContainerStyle={styles.list}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        refreshControl={<RefreshControl refreshing={isLoading && hikes.length > 0} onRefresh={() => discoverHikes({})} colors={[colors.primary]} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🏔️</Text>
            <Text style={styles.emptyTitle}>No hikes found nearby</Text>
            <Text style={styles.emptyText}>Be the first to create a hike in your area!</Text>
            <AppButton title="Create a Hike" onPress={() => navigation.navigate(Routes.HIKE_CREATE)} style={styles.createBtn} />
          </View>
        }
        ListFooterComponent={
          isLoading && hikes.length > 0 ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.lg }} />
          ) : null
        }
      />

      <AppButton
        title="+ Create Hike"
        onPress={() => navigation.navigate(Routes.HIKE_CREATE)}
        style={styles.fab}
        size="md"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingTop: spacing.md, paddingBottom: 80 },
  empty: { alignItems: 'center', padding: spacing.xl, marginTop: spacing.xxl },
  emptyEmoji: { fontSize: 64, marginBottom: spacing.md },
  emptyTitle: { fontSize: typography.fontSizes.xl, fontWeight: typography.fontWeights.semibold, color: colors.text.primary, marginBottom: spacing.sm },
  emptyText: { fontSize: typography.fontSizes.md, color: colors.text.secondary, textAlign: 'center', marginBottom: spacing.lg },
  createBtn: { minWidth: 160 },
  fab: { position: 'absolute', bottom: spacing.lg, right: spacing.lg, borderRadius: 24, paddingHorizontal: spacing.lg },
});
