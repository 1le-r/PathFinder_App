import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Location from 'expo-location';

import { TrackPoint, useTrackStore } from '../store/useTrackStore';

const STALE_FIX_MS = 15000;

type LocationTrackingResult = {
  isInitializing: boolean;
  permissionGranted: boolean;
  permissionDenied: boolean;
  servicesEnabled: boolean;
  error: string | null;
  gpsWarning: string | null;
  currentLocation: TrackPoint | null;
  requestPermission: () => Promise<boolean>;
};

function toTrackPoint(location: Location.LocationObject): TrackPoint {
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    timestamp: location.timestamp ?? Date.now(),
    accuracy: location.coords.accuracy ?? null,
    altitude: location.coords.altitude ?? null,
    heading: location.coords.heading ?? null,
    speed: location.coords.speed ?? null,
  };
}

export function useLocationTracking(): LocationTrackingResult {
  const { isTracking, appendCoordinate, discardActiveTrack } = useTrackStore();

  const [isInitializing, setIsInitializing] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [servicesEnabled, setServicesEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gpsWarning, setGpsWarning] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState<TrackPoint | null>(null);

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const lastFixTimestampRef = useRef<number | null>(null);

  const stopWatching = useCallback(() => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      setError(null);

      const enabled = await Location.hasServicesEnabledAsync();
      setServicesEnabled(enabled);

      if (!enabled) {
        setPermissionGranted(false);
        setPermissionDenied(false);
        setError('Location services are turned off. Enable GPS to track activity.');
        return false;
      }

      const permission = await Location.requestForegroundPermissionsAsync();
      const granted = permission.status === Location.PermissionStatus.GRANTED;

      setPermissionGranted(granted);
      setPermissionDenied(!granted);

      if (!granted) {
        setError('Location permission was denied. Allow it to start tracking.');
        return false;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const point = toTrackPoint(current);
      setCurrentLocation(point);
      lastFixTimestampRef.current = point.timestamp;
      return true;
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : 'Unable to request location permission.';
      setError(message);
      return false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        setIsInitializing(true);
        const enabled = await Location.hasServicesEnabledAsync();
        if (!mounted) return;

        setServicesEnabled(enabled);
        if (!enabled) {
          setPermissionGranted(false);
          setPermissionDenied(false);
          setError('Location services are turned off. Enable GPS to continue.');
          return;
        }

        const permission = await Location.getForegroundPermissionsAsync();
        if (!mounted) return;

        const granted = permission.status === Location.PermissionStatus.GRANTED;
        setPermissionGranted(granted);
        setPermissionDenied(
          permission.canAskAgain === false && permission.status !== Location.PermissionStatus.GRANTED
        );

        if (!granted) {
          setError('Location permission is required to track routes.');
          return;
        }

        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!mounted) return;

        const point = toTrackPoint(current);
        setCurrentLocation(point);
        lastFixTimestampRef.current = point.timestamp;
        setError(null);
      } catch (bootstrapError) {
        const message =
          bootstrapError instanceof Error
            ? bootstrapError.message
            : 'Failed to initialize location services.';
        if (mounted) setError(message);
      } finally {
        if (mounted) setIsInitializing(false);
      }
    };

    bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const startWatching = async () => {
      stopWatching();
      setGpsWarning(null);

      if (!isTracking || !permissionGranted || !servicesEnabled) return;

      try {
        const subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            distanceInterval: 3,
            timeInterval: 1500,
            mayShowUserSettingsDialog: true,
          },
          (location) => {
            if (cancelled) return;

            const point = toTrackPoint(location);
            setCurrentLocation(point);
            lastFixTimestampRef.current = point.timestamp;
            setError(null);
            setGpsWarning(null);
            appendCoordinate(point);
          }
        );

        if (cancelled) {
          subscription.remove();
          return;
        }

        subscriptionRef.current = subscription;
      } catch (watchError) {
        const message =
          watchError instanceof Error
            ? watchError.message
            : 'Unable to subscribe to live location updates.';
        setError(message);
        discardActiveTrack();
      }
    };

    startWatching();

    return () => {
      cancelled = true;
      stopWatching();
    };
  }, [appendCoordinate, discardActiveTrack, isTracking, permissionGranted, servicesEnabled, stopWatching]);

  useEffect(() => {
    if (!isTracking) {
      setGpsWarning(null);
      return;
    }

    const interval = setInterval(() => {
      const lastFix = lastFixTimestampRef.current;

      if (!lastFix) {
        setGpsWarning('Waiting for a GPS fix...');
        return;
      }

      const elapsed = Date.now() - lastFix;
      if (elapsed > STALE_FIX_MS) {
        setGpsWarning('GPS signal looks weak. Keep the app open and move to an open area.');
      } else {
        setGpsWarning(null);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isTracking]);

  return useMemo(
    () => ({
      isInitializing,
      permissionGranted,
      permissionDenied,
      servicesEnabled,
      error,
      gpsWarning,
      currentLocation,
      requestPermission,
    }),
    [
      isInitializing,
      permissionGranted,
      permissionDenied,
      servicesEnabled,
      error,
      gpsWarning,
      currentLocation,
      requestPermission,
    ]
  );
}
