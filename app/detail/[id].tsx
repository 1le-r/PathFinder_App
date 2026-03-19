import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapViewComponent } from '../../components/MapViewComponent';
import { useTrackStore } from '../../store/useTrackStore';
import {
    formatDistance,
    formatDuration,
    formatLongDate,
} from '../../utils/locationUtils';

function DetailMetric({
                          label,
                          value,
                          valueColor = 'text-white',
                      }: {
    label: string;
    value: string;
    valueColor?: string;
}) {
    return (
        <View className="flex-1 rounded-[20px] border border-white/8 bg-white/5 px-4 py-4">
            <Text className="text-[11px] uppercase tracking-[1.5px] text-slate-500">
                {label}
            </Text>
            <Text className={`mt-2 text-[20px] font-bold ${valueColor}`}>
                {value}
            </Text>
        </View>
    );
}

export default function TrackDetailScreen() {
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams<{ id: string }>();
    const { history } = useTrackStore();

    const track = useMemo(
        () => history.find((item) => item.id === params.id),
        [history, params.id]
    );

    if (!track) {
        return (
            <View className="flex-1 items-center justify-center bg-slate-950 px-4">
                <View className="w-full rounded-[28px] border border-white/10 bg-[#0A1020]/92 px-6 py-8">
                    <Text className="text-center text-[28px] font-black tracking-tight text-white">
                        Track not found
                    </Text>
                    <Text className="mt-3 text-center text-[15px] leading-6 text-slate-300">
                        This saved activity may have been removed from local storage.
                    </Text>

                    <Pressable
                        onPress={() => router.replace('/history')}
                        className="mt-6 items-center rounded-[22px] bg-sky-500 px-5 py-4"
                    >
                        <Text className="text-base font-bold text-white">
                            Back to history
                        </Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    return (
        <ScrollView
            className="flex-1 bg-slate-950"
            contentContainerStyle={{
                paddingBottom: Math.max(insets.bottom + 24, 32),
            }}
            showsVerticalScrollIndicator={false}
        >
            <View className="h-[330px] overflow-hidden">
                <MapViewComponent
                    coordinates={track.coordinates}
                    currentLocation={null}
                    followUser={false}
                    interactive={false}
                    emptyLabel="No coordinates were saved for this activity."
                />
            </View>

            <View className="px-4 pt-5">
                <View className="rounded-[26px] border border-white/10 bg-[#0A1020]/92 px-5 py-5">
                    <Text className="text-[28px] font-black tracking-tight text-white">
                        Track Details
                    </Text>
                    <Text className="mt-2 text-sm text-slate-300">
                        Saved on {formatLongDate(track.createdAt)}
                    </Text>

                    <View className="mt-5 flex-row gap-3">
                        <DetailMetric
                            label="Distance"
                            value={formatDistance(track.distanceMeters)}
                            valueColor="text-sky-300"
                        />
                        <DetailMetric
                            label="Duration"
                            value={formatDuration(track.durationMs)}
                            valueColor="text-violet-300"
                        />
                    </View>

                    <View className="mt-3 flex-row gap-3">
                        <DetailMetric
                            label="Points"
                            value={String(track.coordinates.length)}
                            valueColor="text-emerald-300"
                        />
                        <DetailMetric
                            label="Started"
                            value={new Date(track.startedAt).toLocaleTimeString([], {
                                hour: 'numeric',
                                minute: '2-digit',
                            })}
                            valueColor="text-amber-300"
                        />
                    </View>
                </View>

                <View className="mt-4 rounded-[24px] border border-white/10 bg-[#0B1220]/92 px-5 py-5">
                    <Text className="text-[18px] font-bold text-white">
                        Session Summary
                    </Text>
                    <Text className="mt-3 text-[15px] leading-7 text-slate-300">
                        This route captured {track.coordinates.length} points over{' '}
                        {formatDuration(track.durationMs)} and covered an estimated{' '}
                        {formatDistance(track.distanceMeters)}.
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}