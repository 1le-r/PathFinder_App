import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  calculateTotalDistance,
  getDistanceBetweenCoordinates,
} from '../utils/locationUtils';

export type TrackPoint = {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number | null;
  altitude?: number | null;
  heading?: number | null;
  speed?: number | null;
};

export type SavedTrack = {
  id: string;
  createdAt: string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  distanceMeters: number;
  coordinates: TrackPoint[];
};

type TrackStore = {
  isHydrated: boolean;
  isTracking: boolean;
  startTime: number | null;
  activeCoordinates: TrackPoint[];
  history: SavedTrack[];
  markHydrated: () => void;
  startTracking: (seedPoint?: TrackPoint | null) => void;
  appendCoordinate: (point: TrackPoint) => void;
  stopAndSave: () => SavedTrack | null;
  discardActiveTrack: () => void;
  deleteTrack: (id: string) => void;
  clearHistory: () => void;
};

const STORAGE_KEY = 'pathfinder-store-v1';
const MIN_POINT_DISTANCE_METERS = 3;

const sortNewestFirst = (tracks: SavedTrack[]) =>
  [...tracks].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

export const useTrackStore = create<TrackStore>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      isTracking: false,
      startTime: null,
      activeCoordinates: [],
      history: [],

      markHydrated: () => set({ isHydrated: true }),

      startTracking: (seedPoint) => {
        const now = Date.now();
        set({
          isTracking: true,
          startTime: now,
          activeCoordinates: seedPoint ? [seedPoint] : [],
        });
      },

      appendCoordinate: (point) => {
        const { isTracking, activeCoordinates } = get();
        if (!isTracking) return;

        const last = activeCoordinates[activeCoordinates.length - 1];
        if (!last) {
          set({ activeCoordinates: [point] });
          return;
        }

        const distanceFromLast = getDistanceBetweenCoordinates(last, point);
        if (distanceFromLast < MIN_POINT_DISTANCE_METERS) return;

        set({ activeCoordinates: [...activeCoordinates, point] });
      },

      stopAndSave: () => {
        const { isTracking, startTime, activeCoordinates, history } = get();

        if (!isTracking || !startTime) {
          set({
            isTracking: false,
            startTime: null,
            activeCoordinates: [],
          });
          return null;
        }

        const endedAtMs = Date.now();
        const durationMs = Math.max(0, endedAtMs - startTime);
        const distanceMeters = calculateTotalDistance(activeCoordinates);

        const savedTrack: SavedTrack = {
          id: `${startTime}-${activeCoordinates.length}`,
          createdAt: new Date(endedAtMs).toISOString(),
          startedAt: new Date(startTime).toISOString(),
          endedAt: new Date(endedAtMs).toISOString(),
          durationMs,
          distanceMeters,
          coordinates: activeCoordinates,
        };

        set({
          isTracking: false,
          startTime: null,
          activeCoordinates: [],
          history: sortNewestFirst([savedTrack, ...history]),
        });

        return savedTrack;
      },

      discardActiveTrack: () => {
        set({
          isTracking: false,
          startTime: null,
          activeCoordinates: [],
        });
      },

      deleteTrack: (id) => {
        const { history } = get();
        set({ history: history.filter((track) => track.id !== id) });
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ history: state.history }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    }
  )
);
