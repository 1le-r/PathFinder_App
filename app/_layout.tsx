import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerStyle: {
                        backgroundColor: '#0a0a0a',
                    },
                    headerTintColor: '#ffffff',
                    contentStyle: {
                        backgroundColor: '#050505',
                    },
                    headerShadowVisible: false,
                }}
            >
                <Stack.Screen
                    name="index"
                    options={{
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name="history"
                    options={{
                        title: 'Activities',
                    }}
                />
                <Stack.Screen
                    name="detail/[id]"
                    options={{
                        title: 'Activity Details',
                    }}
                />
            </Stack>
        </SafeAreaProvider>
    );
}