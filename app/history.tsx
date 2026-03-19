import React, { useMemo } from 'react';
import {
    Alert,
    FlatList,
    Pressable,
    Text,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SavedTrack, useTrackStore } from '../store/useTrackStore';
import {
    formatDistance,
    formatDuration,
    formatLongDate,
} from '../utils/locationUtils';

function SummaryCard({
                         totalTracks,
                         totalDistance,
                     }: {
    totalTracks: number;
    totalDistance: string;
}) {
    return (
        <View className="mb-5 rounded-[26px] border border-white/10 bg-[#0A1020]/92 px-5 py-5">
            <Text className="text-[30px] font-black tracking-tight text-white">
                History
            </Text>
            <Text className="mt-2 text-sm leading-5 text-slate-300">
                Review your saved routes, durations, and recorded distance.
            </Text>

            <View className="mt-4 flex-row gap-3">
                <View className="flex-1 rounded-[18px] border border-white/8 bg-white/5 px-4 py-4">
                    <Text className="text-[11px] uppercase tracking-[1.5px] text-slate-500">
                        Saved Tracks
                    </Text>
                    <Text className="mt-2 text-[22px] font-bold text-white">
                        {totalTracks}
                    </Text>
                </View>

                <View className="flex-1 rounded-[18px] border border-white/8 bg-white/5 px-4 py-4">
                    <Text className="text-[11px] uppercase tracking-[1.5px] text-slate-500">
                        Total Distance
                    </Text>
                    <Text className="mt-2 text-[22px] font-bold text-sky-300">
                        {totalDistance}
                    </Text>
                </View>
            </View>
        </View>
    );
}

function TrackCard({
                       item,
                       onPress,
                       onDelete,
                   }: {
    item: SavedTrack;
    onPress: () => void;
    onDelete: () => void;
}) {
    return (
        <Pressable
            onPress={onPress}
            className="mb-4 rounded-[24px] border border-white/10 bg-[#0B1220]/92 px-5 py-5"
        >
            <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-4">
                    <Text className="text-[20px] font-bold text-white">
                        {formatDistance(item.distanceMeters)}
                    </Text>
                    <Text className="mt-1 text-sm text-slate-400">
                        {formatLongDate(item.createdAt)}
                    </Text>
                </View>

                <Pressable
                    onPress={onDelete}
                    className="rounded-[16px] border border-white/10 bg-white/5 px-3 py-2"
                >
                    <Text className="text-sm font-semibold text-rose-300">Delete</Text>
                </Pressable>
            </View>

            <View className="mt-4 flex-row gap-3">
                <View className="flex-1 rounded-[18px] bg-white/5 px-4 py-4">
                    <Text className="text-[11px] uppercase tracking-[1.5px] text-slate-500">
                        Duration
                    </Text>
                    <Text className="mt-2 text-base font-semibold text-violet-300">
                        {formatDuration(item.durationMs)}
                    </Text>
                </View>

                <View className="flex-1 rounded-[18px] bg-white/5 px-4 py-4">
                    <Text className="text-[11px] uppercase tracking-[1.5px] text-slate-500">
                        Points
                    </Text>
                    <Text className="mt-2 text-base font-semibold text-emerald-300">
                        {item.coordinates.length}
                    </Text>
                </View>
            </View>

            <View className="mt-4 flex-row items-center justify-between">
                <Text className="text-sm text-slate-400">
                    Tap to open details
                </Text>
                <Text className="text-sm font-semibold text-sky-300">
                    View →
                </Text>
            </View>
        </Pressable>
    );
}

export default function HistoryScreen() {
    const insets = useSafeAreaInsets();
    const { history, deleteTrack, clearHistory } = useTrackStore();

    const totalDistance = useMemo(() => {
        const total = history.reduce((sum, item) => sum + item.distanceMeters, 0);

        if (total <= 0) return '0 m';
        if (total < 1000) return `${Math.round(total)} m`;
        return `${(total / 1000).toFixed(2)} km`;
    }, [history]);

    const onClearHistory = () => {
        Alert.alert(
            'Clear history',
            'This will permanently remove all saved tracks from local storage.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearHistory },
            ]
        );
    };

    if (history.length === 0) {
        return (
            <View className="flex-1 bg-slate-950 px-4">
                <View
                    className="flex-1 justify-center"
                    style={{ paddingBottom: Math.max(insets.bottom + 20, 28) }}
                >
                    <View className="rounded-[28px] border border-white/10 bg-[#0A1020]/92 px-6 py-8">
                        <Text className="text-center text-[28px] font-black tracking-tight text-white">
                            No saved tracks yet
                        </Text>
                        <Text className="mt-3 text-center text-[15px] leading-6 text-slate-300">
                            Finish a recorded route on the home screen and it will appear here.
                        </Text>

                        <Pressable
                            onPress={() => router.replace('/')}
                            className="mt-6 items-center rounded-[22px] bg-emerald-500 px-5 py-4"
                        >
                            <Text className="text-base font-bold text-white">
                                Go to tracker
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-slate-950 px-4">
            <FlatList
                data={history}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingTop: 16,
                    paddingBottom: Math.max(insets.bottom + 22, 30),
                }}
                ListHeaderComponent={
                    <>
                        <SummaryCard
                            totalTracks={history.length}
                            totalDistance={totalDistance}
                        />

                        <View className="mb-4 flex-row items-center justify-between">
                            <View>
                                <Text className="text-[18px] font-bold text-white">
                                    Saved Routes
                                </Text>
                                <Text className="mt-1 text-sm text-slate-400">
                                    Stored locally on this device
                                </Text>
                            </View>

                            <Pressable
                                onPress={onClearHistory}
                                className="rounded-[16px] border border-white/10 bg-white/5 px-4 py-3"
                            >
                                <Text className="text-sm font-semibold text-slate-100">
                                    Clear All
                                </Text>
                            </Pressable>
                        </View>
                    </>
                }
                renderItem={({ item }) => (
                    <TrackCard
                        item={item}
                        onPress={() => router.push(`/detail/${item.id}`)}
                        onDelete={() =>
                            Alert.alert(
                                'Delete track',
                                'Remove this saved activity from local storage?',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    {
                                        text: 'Delete',
                                        style: 'destructive',
                                        onPress: () => deleteTrack(item.id),
                                    },
                                ]
                            )
                        }
                    />
                )}
            />
        </View>
    );
}