import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import MapView, { Marker, Polyline, UrlTile } from 'react-native-maps';

import { TrackPoint } from '../store/useTrackStore';
import { getBoundingRegion } from '../utils/locationUtils';

type Props = {
  coordinates: TrackPoint[];
  currentLocation?: TrackPoint | null;
  followUser?: boolean;
  interactive?: boolean;
  isLoading?: boolean;
  emptyLabel?: string;
};

const DEFAULT_REGION = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export function MapViewComponent({
  coordinates,
  currentLocation = null,
  followUser = false,
  interactive = true,
  isLoading = false,
  emptyLabel = 'Waiting for location…',
}: Props) {
  const mapRef = useRef<MapView | null>(null);
  const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY;

  const region = useMemo(() => {
    if (coordinates.length > 0) return getBoundingRegion(coordinates, currentLocation ?? undefined);
    if (currentLocation) {
      return {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      };
    }
    return DEFAULT_REGION;
  }, [coordinates, currentLocation]);

  useEffect(() => {
    if (!mapRef.current) return;

    if (coordinates.length > 1 && !followUser) {
      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: { top: 72, right: 32, bottom: 140, left: 32 },
        animated: true,
      });
      return;
    }

    if (followUser && currentLocation) {
      mapRef.current.animateToRegion(
        {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.006,
          longitudeDelta: 0.006,
        },
        750
      );
    }
  }, [coordinates, currentLocation, followUser]);

  return (
    <View className="flex-1 bg-slate-950">
      <MapView
        ref={mapRef}
        initialRegion={region}
        style={{ flex: 1 }}
        mapType="none"
        rotateEnabled={interactive}
        pitchEnabled={interactive}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        toolbarEnabled={false}
      >
        {mapTilerKey ? (
          <UrlTile
            urlTemplate={`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${mapTilerKey}`}
            maximumZ={20}
            flipY={false}
            zIndex={-1}
          />
        ) : null}

        {coordinates.length > 1 ? (
          <Polyline
            coordinates={coordinates}
            strokeColor="#38bdf8"
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
          />
        ) : null}

        {coordinates.length > 0 ? (
            <Marker coordinate={coordinates[0]} title="Start" pinColor="#10b981" />
        ) : null}

        {coordinates.length > 1 ? (
            <Marker coordinate={coordinates[coordinates.length - 1]} title="Latest" pinColor="#ef4444" />
        ) : null}

        {currentLocation ? (
          <Marker coordinate={currentLocation} title="You" pinColor="#3b82f6" />
        ) : null}
      </MapView>

      {!mapTilerKey ? (
        <View className="absolute left-4 right-4 top-4 rounded-2xl border border-amber-400/20 bg-amber-500/15 px-4 py-3">
          <Text className="text-sm font-medium text-amber-100">
            Missing EXPO_PUBLIC_MAPTILER_KEY. Add it to your .env file to render the custom map.
          </Text>
        </View>
      ) : null}

      {isLoading ? (
        <View className="absolute inset-0 items-center justify-center bg-slate-950/35">
          <ActivityIndicator size="large" color="#f8fafc" />
        </View>
      ) : null}

      {!isLoading && !currentLocation && coordinates.length === 0 ? (
        <View className="absolute inset-x-6 top-6 rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3">
          <Text className="text-center text-sm text-slate-200">{emptyLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}
