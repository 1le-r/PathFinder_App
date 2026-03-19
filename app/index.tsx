import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Linking,
    Pressable,
    Text,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapViewComponent } from '../components/MapViewComponent';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { useTrackStore } from '../store/useTrackStore';
import {
    calculateTotalDistance,
    formatDistance,
    formatDuration,
} from '../utils/locationUtils';

function StatusPill({
                        label,
                        tone = 'neutral',
                    }: {
    label: string;
    tone?: 'neutral' | 'success' | 'warning' | 'danger';
}) {
    const style =
        tone === 'success'
            ? 'bg-green-500/15 text-green-300'
            : tone === 'warning'
                ? 'bg-yellow-500/15 text-yellow-300'
                : tone === 'danger'
                    ? 'bg-red-500/15 text-red-300'
                    : 'bg-white/10 text-zinc-200';

    return (
        <View className={`rounded-full px-3 py-2 ${style}`}>
            <Text className="text-[11px] font-bold uppercase tracking-[1px]">
                {label}
            </Text>
        </View>
    );
}

export default function HomeScreen() {
    const insets = useSafeAreaInsets();

    const {
        isTracking,
        startTime,
        activeCoordinates,
        startTracking,
        stopAndSave,
    } = useTrackStore();

    const {
        isInitializing,
        permissionGranted,
        permissionDenied,
        servicesEnabled,
        error,
        gpsWarning,
        currentLocation,
        requestPermission,
    } = useLocationTracking();

    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        if (!isTracking) return;
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(interval);
    }, [isTracking]);

    const distance = useMemo(
        () => calculateTotalDistance(activeCoordinates),
        [activeCoordinates]
    );

    const duration = useMemo(() => {
        if (!startTime) return 0;
        return Math.max(0, now - startTime);
    }, [now, startTime]);

    const speedText = useMemo(() => {
        const speed = currentLocation?.speed;
        if (typeof speed !== 'number' || speed <= 0) return '0.0';
        return (speed * 3.6).toFixed(1);
    }, [currentLocation]);

    const accuracyText = useMemo(() => {
        const accuracy = currentLocation?.accuracy;
        if (typeof accuracy !== 'number') return '—';
        return `${Math.round(accuracy)} m`;
    }, [currentLocation]);

    const statusTone =
        !servicesEnabled || permissionDenied
            ? 'danger'
            : gpsWarning
                ? 'warning'
                : isTracking
                    ? 'success'
                    : 'neutral';

    const statusText = !servicesEnabled
        ? 'GPS OFF'
        : permissionDenied
            ? 'BLOCKED'
            : gpsWarning
                ? 'WEAK SIGNAL'
                : isTracking
                    ? 'RECORDING'
                    : 'READY';

    const onStartTracking = async () => {
        const granted = permissionGranted || (await requestPermission());
        if (!granted) return;
        startTracking(currentLocation ?? undefined);
    };

    const onStopAndSave = () => {
        const saved = stopAndSave();
        if (!saved) {
            Alert.alert('Nothing to save', 'Start an activity first.');
            return;
        }
        router.push(`/detail/${saved.id}`);
    };

    const onOpenSettings = async () => {
        try {
            await Linking.openSettings();
        } catch {
            Alert.alert('Enable location access in settings.');
        }
    };

    return (
        <View className="flex-1 bg-black">
            <MapViewComponent
                coordinates={activeCoordinates}
                currentLocation={currentLocation}
                followUser={isTracking}
                isLoading={isInitializing}
                emptyLabel="Waiting for location..."
            />

            {/* HEADER (НЕ ГО ЧЕПКАМЕ) */}
            <View
                className="absolute left-0 right-0 z-20 px-4"
                style={{ top: Math.max(insets.top + 8, 16) }}
            >
                <View className="rounded-[22px] bg-black/72 px-4 py-4">
                    <Text className="text-[30px] font-black text-white">
                        PathFinder
                    </Text>
                    <Text className="mt-1 text-sm text-zinc-500"> Train. Track. Review. </Text>
                    <View className="mt-4 flex-row flex-wrap gap-2">
                        <StatusPill label={statusText} tone={statusTone} />
                    </View>
                </View>
            </View>


            <View
                className="absolute bottom-0 left-0 right-0 z-20 rounded-t-[28px] border-t border-white/10 bg-[#061129]/95 px-4"
                style={{
                    paddingTop: 14,
                    paddingBottom: Math.max(insets.bottom + 18, 24),
                }}
            >
                <View className="mb-4 self-center h-1.5 w-12 rounded-full bg-white/15" />

                <View className="mb-3 flex-row gap-3">
                    <View className="flex-1 rounded-[18px] border border-white/10 bg-[#0b1120] px-4 py-4">
                        <Text className="text-xs text-slate-500">DISTANCE</Text>
                        <Text className="text-3xl font-black text-sky-300">
                            {formatDistance(distance)}
                        </Text>
                    </View>

                    <View className="flex-1 rounded-[18px] border border-white/10 bg-[#0b1120] px-4 py-4">
                        <Text className="text-xs text-slate-500">DURATION</Text>
                        <Text className="text-3xl font-black text-violet-300">
                            {formatDuration(duration)}
                        </Text>
                    </View>
                </View>

                <View className="mb-4 flex-row gap-3">
                    <View className="flex-1 rounded-[18px] border border-white/10 bg-[#0b1120] px-4 py-4">
                        <Text className="text-xs text-slate-500">SPEED</Text>
                        <Text className="text-3xl font-black text-emerald-300">
                            {speedText}
                        </Text>
                    </View>

                    <View className="flex-1 rounded-[18px] border border-white/10 bg-[#0b1120] px-4 py-4">
                        <Text className="text-xs text-slate-500">ACCURACY</Text>
                        <Text className="text-3xl font-black text-amber-300">
                            {accuracyText}
                        </Text>
                    </View>
                </View>

                <View className="mb-4 rounded-[18px] border border-white/10 bg-[#0b1120] px-4 py-4">
                    <Text className="text-xs text-slate-500">SESSION</Text>
                    <Text className="mt-2 text-slate-200">
                        Press Start Tracking when you are ready. Your route will
                        be saved locally on this device.
                    </Text>
                </View>

                <View className="flex-row gap-3">
                    <Pressable
                        onPress={
                            isTracking ? onStopAndSave : onStartTracking
                        }
                        className={`flex-1 items-center justify-center rounded-[18px] py-4 ${
                            isTracking
                                ? 'bg-[#fc4c02]'
                                : 'bg-[#18c58f]'
                        }`}
                    >
                        <Text className="font-black text-white">
                            {isTracking ? 'Stop & Save' : 'Start Tracking'}
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => router.push('/history')}
                        className="w-[110px] items-center justify-center rounded-[18px] border border-white/10 bg-[#0b1120] py-4"
                    >
                        <Text className="font-black text-white">History</Text>
                    </Pressable>
                </View>
            </View>
        </View>
    );
}