import React from 'react';
import { StyleSheet, View, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRun } from '@/context/RunContext';
import { useThemeColor } from '@/hooks/use-theme-color';
import { BlurView } from 'expo-blur';

export function ActiveRunBar() {
    const router = useRouter();
    const pathname = usePathname();
    const { isRunning, isPaused, elapsedTime } = useRun();
    const backgroundColor = useThemeColor({ light: '#fff', dark: '#1E1E1E' }, 'card');

    // Only show if running or paused, AND not already on the active run screen
    const shouldShow = (isRunning || isPaused) && pathname !== '/run/active';

    if (!shouldShow) return null;

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <TouchableOpacity
            style={[styles.container, { backgroundColor }]}
            onPress={() => router.push('/run/active')}
            activeOpacity={0.9}
        >
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <IconSymbol name="figure.run" size={24} color="#fff" />
                </View>
                <View style={styles.info}>
                    <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>Run in Progress</ThemedText>
                    <ThemedText style={styles.timer}>{formatTime(elapsedTime)} • Tap to return</ThemedText>
                </View>
                <IconSymbol name="chevron.right" size={24} color="#A0A0A0" />
            </View>
            {/* Progress Bar Line at bottom (mock) */}
            <View style={{ height: 2, backgroundColor: '#8B5CF6', width: '100%' }} />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 80, // Above tab bar (approx 50-60 height + margins)
        left: 16,
        right: 16,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
        overflow: 'hidden',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    timer: {
        fontSize: 12,
        color: '#A0A0A0',
        fontVariant: ['tabular-nums'],
    }
});
