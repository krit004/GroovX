import React from 'react';
import { StyleSheet, View, ScrollView, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useRouter } from 'expo-router';
import { useRun } from '@/context/RunContext';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { StorageService } from '@/services/StorageService';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function RunSummaryScreen() {
    const backgroundColor = '#151718';
    const router = useRouter();
    const { elapsedTime, distance, calories } = useRun();

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const avgPace = distance > 0 ? (elapsedTime / 60) / (distance / 1000) : 0;
    const formatPace = (p: number) => {
        if (!isFinite(p) || isNaN(p) || p === 0) return '--';
        const mins = Math.floor(p);
        const secs = Math.round((p - mins) * 60);
        return `${mins}'${secs < 10 ? '0' : ''}${secs}"`;
    };

    const handleSave = async () => {
        const runRecord = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            duration: elapsedTime,
            distance: distance,
            calories: calories,
            avgPace: avgPace
        };

        await StorageService.saveRun(runRecord);
        Alert.alert('Run Saved! 🎉', 'Your run has been saved to your history.', [
            { text: 'View Stats', onPress: () => router.replace('/(tabs)/analytics') }
        ]);
    };

    const handleShare = () => {
        Alert.alert('Share', 'Sharing functionality coming soon!');
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor }]}>
            {/* Success Header */}
            <View style={styles.successHeader}>
                <View style={styles.checkCircle}>
                    <IconSymbol name="heart.fill" size={40} color="#fff" />
                </View>
                <ThemedText type="title" style={styles.successTitle}>Great Run!</ThemedText>
                <ThemedText style={styles.successSubtitle}>
                    You crushed it today 💪
                </ThemedText>
            </View>

            {/* Stats Grid */}
            <View style={styles.summaryGrid}>
                <Card style={styles.statCard}>
                    <IconSymbol name="figure.run" size={24} color="#8B5CF6" />
                    <ThemedText type="title" style={styles.statValue}>{(distance / 1000).toFixed(2)}</ThemedText>
                    <ThemedText style={styles.statUnit}>km</ThemedText>
                    <ThemedText style={styles.label}>DISTANCE</ThemedText>
                </Card>
                <Card style={styles.statCard}>
                    <IconSymbol name="bolt" size={24} color="#F59E0B" />
                    <ThemedText type="title" style={styles.statValue}>{formatTime(elapsedTime)}</ThemedText>
                    <ThemedText style={styles.label}>DURATION</ThemedText>
                </Card>
                <Card style={styles.statCard}>
                    <IconSymbol name="flame.fill" size={24} color="#EF4444" />
                    <ThemedText type="title" style={styles.statValue}>{calories}</ThemedText>
                    <ThemedText style={styles.statUnit}>kcal</ThemedText>
                    <ThemedText style={styles.label}>CALORIES</ThemedText>
                </Card>
                <Card style={styles.statCard}>
                    <IconSymbol name="speed" size={24} color="#22C55E" />
                    <ThemedText type="title" style={styles.statValue}>{formatPace(avgPace)}</ThemedText>
                    <ThemedText style={styles.statUnit}>min/km</ThemedText>
                    <ThemedText style={styles.label}>AVG PACE</ThemedText>
                </Card>
            </View>

            {/* Action Buttons */}
            <Button title="Save Run" onPress={handleSave} style={{ marginBottom: 12 }} />
            <Button title="Share" variant="outline" onPress={handleShare} style={{ marginBottom: 12 }} />
            <Button title="Discard" variant="secondary" onPress={() => router.replace('/(tabs)')} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 60,
    },
    successHeader: {
        alignItems: 'center',
        marginBottom: 32,
    },
    checkCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    successTitle: {
        fontSize: 28,
        marginBottom: 8,
    },
    successSubtitle: {
        color: '#A0A0A0',
        fontSize: 16,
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
        paddingVertical: 20,
    },
    statValue: {
        marginVertical: 8,
    },
    statUnit: {
        fontSize: 12,
        color: '#A0A0A0',
    },
    label: {
        fontSize: 10,
        color: '#666',
        letterSpacing: 1,
        marginTop: 4,
    }
});
