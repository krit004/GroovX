import React, { useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useRouter } from 'expo-router';
import { useRun } from '@/context/RunContext';
import { Button } from '@/components/Button';
import { usePlayer, IntensityLevel } from '@/context/PlayerContext';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ActiveRunScreen() {
    const backgroundColor = '#151718'; // Force dark mode background
    const router = useRouter();
    const { isRunning, isPaused, elapsedTime, distance, startRun, pauseRun, resumeRun, stopRun } = useRun();
    const { setIntensity, intensity } = usePlayer();

    // Format time MM:SS
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    // Pace: min/km
    const pace = distance > 0 ? (elapsedTime / 60) / (distance / 1000) : 0;
    const formatPace = (p: number) => {
        if (!isFinite(p) || isNaN(p)) return '0:00';
        const mins = Math.floor(p);
        const secs = Math.round((p - mins) * 60);
        return `${mins}'${secs < 10 ? '0' : ''}${secs}"`;
    };

    const handleStop = () => {
        stopRun();
        router.replace('/run/summary');
    };

    useEffect(() => {
        // Auto-start if not running? Or wait for user? 
        // For now, let's assume user pressed "Play music for run" -> lands here -> we start.
        if (!isRunning && elapsedTime === 0) {
            startRun();
        }
    }, []);

    return (
        <View style={[styles.container, { backgroundColor }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.minimizeBtn}>
                    <IconSymbol name="chevron.down" size={28} color="#fff" />
                </TouchableOpacity>
                <ThemedText type="subtitle">RUNNING</ThemedText>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.mainStat}>
                    <ThemedText style={styles.timerText}>{formatTime(elapsedTime)}</ThemedText>
                    <ThemedText style={styles.label}>DURATION</ThemedText>
                </View>

                <View style={styles.row}>
                    <View style={styles.statItem}>
                        <ThemedText type="title">{(distance / 1000).toFixed(2)}</ThemedText>
                        <ThemedText style={styles.label}>KILOMETERS</ThemedText>
                    </View>
                    <View style={styles.statItem}>
                        <ThemedText type="title">{formatPace(pace)}</ThemedText>
                        <ThemedText style={styles.label}>AVG PACE</ThemedText>
                    </View>
                </View>
            </View>

            {/* Intensity Controls */}
            <View style={{ flexDirection: 'row', marginBottom: 30, backgroundColor: '#2A2A2A', borderRadius: 20, padding: 4 }}>
                {(['low', 'medium', 'high'] as IntensityLevel[]).map((level) => (
                    <TouchableOpacity
                        key={level}
                        onPress={() => setIntensity(level)}
                        style={{
                            paddingVertical: 10,
                            paddingHorizontal: 20,
                            borderRadius: 16,
                            backgroundColor: intensity === level ? '#8B5CF6' : 'transparent'
                        }}
                    >
                        <ThemedText style={{ color: '#fff', fontWeight: 'bold', fontSize: 12 }}>
                            {level.toUpperCase()}
                        </ThemedText>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Mock Map Placeholder */}
            <View style={styles.mapPlaceholder}>
                <IconSymbol name="map" size={48} color="#444" />
                <ThemedText style={{ color: '#666', marginTop: 8 }}>Map View</ThemedText>
            </View>

            <View style={styles.controls}>
                {isPaused ? (
                    <TouchableOpacity style={[styles.controlBtn, { backgroundColor: '#22C55E' }]} onPress={resumeRun}>
                        <IconSymbol name="play.fill" size={32} color="#fff" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={[styles.controlBtn, { backgroundColor: '#EAB308' }]} onPress={pauseRun}>
                        <IconSymbol name="pause.fill" size={32} color="#fff" />
                    </TouchableOpacity>
                )}

                <TouchableOpacity style={[styles.controlBtn, { backgroundColor: '#EF4444', marginLeft: 20 }]} onPress={handleStop}>
                    <View style={{ width: 24, height: 24, backgroundColor: '#fff', borderRadius: 4 }} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 60,
        alignItems: 'center',
    },
    header: {
        marginBottom: 40,
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    minimizeBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 20,
    },
    statsContainer: {
        alignItems: 'center',
        marginBottom: 40,
        width: '100%',
    },
    mainStat: {
        alignItems: 'center',
        marginBottom: 32,
    },
    timerText: {
        fontSize: 80,
        fontWeight: 'bold',
        fontVariant: ['tabular-nums'],
        color: '#fff',
        // Force white for contrast on dark background
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
    },
    statItem: {
        alignItems: 'center',
    },
    label: {
        fontSize: 12,
        color: '#A0A0A0',
        letterSpacing: 2,
        marginTop: 4,
    },
    mapPlaceholder: {
        width: '100%',
        height: 200,
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    controlBtn: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
    }

});
