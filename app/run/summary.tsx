import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useRouter } from 'expo-router';
import { useRun } from '@/context/RunContext';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { StorageService } from '@/services/StorageService';

export default function RunSummaryScreen() {
    const backgroundColor = '#151718'; // Force dark mode background
    const router = useRouter();
    const { elapsedTime, distance, calories } = useRun();

    // Format time MM:SS
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleSave = async () => {
        // Create run record
        const runRecord = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            duration: elapsedTime,
            distance: distance,
            calories: calories,
            avgPace: distance > 0 ? (elapsedTime / 60) / (distance / 1000) : 0
        };

        await StorageService.saveRun(runRecord);
        router.replace('/(tabs)/analytics'); // Go to Analytics to see the new run
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor }]}>
            <View style={styles.header}>
                <ThemedText type="title">Run Summary</ThemedText>
                <ThemedText style={{ color: '#A0A0A0', fontSize: 14 }}>Good Morning Run</ThemedText>
            </View>

            <View style={styles.summaryGrid}>
                <Card style={styles.statCard}>
                    <ThemedText style={styles.label}>DISTANCE</ThemedText>
                    <ThemedText type="title">{(distance / 1000).toFixed(2)}</ThemedText>
                    <ThemedText type="subtitle">km</ThemedText>
                </Card>
                <Card style={styles.statCard}>
                    <ThemedText style={styles.label}>TIME</ThemedText>
                    <ThemedText type="title">{formatTime(elapsedTime)}</ThemedText>
                </Card>
                <Card style={styles.statCard}>
                    <ThemedText style={styles.label}>CALORIES</ThemedText>
                    <ThemedText type="title">{calories}</ThemedText>
                    <ThemedText type="subtitle">kcal</ThemedText>
                </Card>
                <Card style={styles.statCard}>
                    <ThemedText style={styles.label}>AVG PACE</ThemedText>
                    <ThemedText type="title">--</ThemedText>
                    <ThemedText type="subtitle">min/km</ThemedText>
                </Card>
            </View>

            <Button title="Save Run" onPress={handleSave} style={{ marginBottom: 16 }} />
            <Button title="Discard" variant="outline" onPress={() => router.replace('/(tabs)')} />

            {/* Dev Access to Auth */}
            <View style={{ marginTop: 40 }}>
                <ThemedText style={{ color: '#666', textAlign: 'center', marginBottom: 10 }}>DEV: Auth Preview</ThemedText>
                <Button title="Open Auth Flow" variant="secondary" onPress={() => router.push('/auth/login')} />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 60,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    summaryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    statCard: {
        width: '48%',
        marginBottom: 16,
        alignItems: 'center',
        paddingVertical: 24,
    },
    label: {
        fontSize: 10,
        color: '#A0A0A0',
        letterSpacing: 1,
        marginBottom: 8,
    }
});
