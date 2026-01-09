/**
 * HeartRateDisplay Component
 * 
 * Shows live heart rate from wearable with comparison to target music BPM.
 */

import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { ThemedText } from './themed-text';
import { IconSymbol } from './ui/icon-symbol';

interface HeartRateDisplayProps {
    currentHR: number | null;
    targetBPM: { min: number; max: number } | null;
    isConnected: boolean;
    deviceName?: string;
    onPressConnect?: () => void;
}

export function HeartRateDisplay({
    currentHR,
    targetBPM,
    isConnected,
    deviceName,
    onPressConnect,
}: HeartRateDisplayProps) {

    const getHRColor = (hr: number): string => {
        if (hr < 100) return '#4ADE80';  // Green - Easy
        if (hr < 130) return '#60A5FA';  // Blue - Moderate
        if (hr < 160) return '#FBBF24';  // Yellow - Hard
        if (hr < 180) return '#F97316';  // Orange - Very Hard
        return '#EF4444';                 // Red - Maximum
    };

    const getComparisonStatus = () => {
        if (!currentHR || !targetBPM) return null;

        const targetMid = (targetBPM.min + targetBPM.max) / 2;
        const diff = currentHR - targetMid;

        if (currentHR < targetBPM.min - 10) {
            return { status: 'below', icon: 'arrow.down', color: '#60A5FA', text: 'Pick up pace' };
        } else if (currentHR > targetBPM.max + 10) {
            return { status: 'above', icon: 'arrow.up', color: '#EF4444', text: 'Ease up' };
        } else {
            return { status: 'sync', icon: 'checkmark.circle', color: '#4ADE80', text: 'In sync!' };
        }
    };

    const comparison = getComparisonStatus();

    if (!isConnected) {
        return (
            <TouchableOpacity style={styles.disconnectedCard} onPress={onPressConnect}>
                <IconSymbol name="heart" size={24} color="#666" />
                <View style={styles.disconnectedText}>
                    <ThemedText style={styles.disconnectedTitle}>Connect Heart Rate Monitor</ThemedText>
                    <ThemedText style={styles.disconnectedSub}>Tap to pair your wearable</ThemedText>
                </View>
                <IconSymbol name="chevron.right" size={20} color="#666" />
            </TouchableOpacity>
        );
    }

    return (
        <View style={styles.container}>
            {/* Heart Rate Section */}
            <View style={styles.hrSection}>
                <View style={styles.iconContainer}>
                    <IconSymbol name="heart.fill" size={18} color={currentHR ? getHRColor(currentHR) : '#666'} />
                </View>
                <View style={styles.valueContainer}>
                    <ThemedText style={[styles.hrValue, currentHR ? { color: getHRColor(currentHR) } : undefined]}>
                        {currentHR || '--'}
                    </ThemedText>
                    <ThemedText style={styles.hrLabel}>BPM</ThemedText>
                </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Music BPM Section */}
            <View style={styles.hrSection}>
                <View style={styles.iconContainer}>
                    <IconSymbol name="music.note" size={18} color="#8B5CF6" />
                </View>
                <View style={styles.valueContainer}>
                    <ThemedText style={[styles.hrValue, { color: '#8B5CF6' }]}>
                        {targetBPM ? `${targetBPM.min}-${targetBPM.max}` : '--'}
                    </ThemedText>
                    <ThemedText style={styles.hrLabel}>TARGET</ThemedText>
                </View>
            </View>

            {/* Comparison Status */}
            {comparison && (
                <View style={[styles.statusBadge, { backgroundColor: comparison.color + '22' }]}>
                    <IconSymbol name={comparison.icon as any} size={14} color={comparison.color} />
                    <ThemedText style={[styles.statusText, { color: comparison.color }]}>
                        {comparison.text}
                    </ThemedText>
                </View>
            )}

            {/* Device Name */}
            {deviceName && (
                <ThemedText style={styles.deviceName} numberOfLines={1}>
                    {deviceName}
                </ThemedText>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        position: 'relative',
    },
    disconnectedCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#333',
        borderStyle: 'dashed',
    },
    disconnectedText: {
        flex: 1,
        marginLeft: 12,
    },
    disconnectedTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    disconnectedSub: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    hrSection: {
        flex: 1,
        alignItems: 'center',
    },
    iconContainer: {
        marginBottom: 4,
    },
    valueContainer: {
        alignItems: 'center',
    },
    hrValue: {
        fontSize: 24,
        fontWeight: '700',
        color: '#fff',
    },
    hrLabel: {
        fontSize: 10,
        color: '#666',
        letterSpacing: 1,
        marginTop: 2,
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: '#333',
        marginHorizontal: 8,
    },
    statusBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
    },
    deviceName: {
        position: 'absolute',
        bottom: 4,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontSize: 9,
        color: '#444',
    },
});
