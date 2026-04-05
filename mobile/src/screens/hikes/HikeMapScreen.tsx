import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { RouteProp } from '@react-navigation/native';
import { useHikeStore } from '../../store/hike.store';
import { colors } from '../../constants/theme';

type Props = { route: RouteProp<Record<string, { hikeId?: string }>, string> };

export function HikeMapScreen({ route }: Props) {
  const { selectedHike, hikes } = useHikeStore();
  const displayHikes = selectedHike ? [selectedHike] : hikes;

  const initialRegion = selectedHike
    ? {
        latitude: selectedHike.location.coordinates[1],
        longitude: selectedHike.location.coordinates[0],
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      }
    : { latitude: 37.0902, longitude: -95.7129, latitudeDelta: 30, longitudeDelta: 30 };

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={initialRegion} showsUserLocation showsMyLocationButton>
        {displayHikes.map((hike) => (
          <Marker
            key={hike._id}
            coordinate={{
              latitude: hike.location.coordinates[1],
              longitude: hike.location.coordinates[0],
            }}
            title={hike.title}
            description={`${hike.difficulty} · ${new Date(hike.date).toLocaleDateString()}`}
            pinColor={colors.primary}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});
