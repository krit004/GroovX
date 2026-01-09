/**
 * Loading Skeleton Component
 * 
 * Provides animated placeholder UI while content is loading.
 * Creates a smooth pulse animation effect.
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';

interface SkeletonProps {
    width?: number | string;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export function Skeleton({
    width = '100%',
    height = 20,
    borderRadius = 8,
    style
}: SkeletonProps) {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.7,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [opacity]);

    return (
        <Animated.View
            style={[
                styles.skeleton,
                { width: width as any, height, borderRadius, opacity },
                style,
            ]}
        />
    );
}

// Pre-built skeleton layouts for common UI patterns
export function CardSkeleton() {
    return (
        <View style={styles.card}>
            <Skeleton width={60} height={60} borderRadius={12} />
            <View style={styles.cardContent}>
                <Skeleton width="70%" height={16} style={{ marginBottom: 8 }} />
                <Skeleton width="50%" height={12} />
            </View>
        </View>
    );
}

export function TrackSkeleton() {
    return (
        <View style={styles.track}>
            <Skeleton width={48} height={48} borderRadius={8} />
            <View style={styles.trackInfo}>
                <Skeleton width="60%" height={14} style={{ marginBottom: 6 }} />
                <Skeleton width="40%" height={12} />
            </View>
            <Skeleton width={40} height={20} borderRadius={10} />
        </View>
    );
}

export function StatCardSkeleton() {
    return (
        <View style={styles.statCard}>
            <Skeleton width={32} height={32} borderRadius={16} style={{ marginBottom: 8 }} />
            <Skeleton width={60} height={24} style={{ marginBottom: 4 }} />
            <Skeleton width={80} height={12} />
        </View>
    );
}

export function WorkoutCardSkeleton() {
    return (
        <View style={styles.workoutCard}>
            <Skeleton width="100%" height={120} borderRadius={16} />
            <View style={{ padding: 12 }}>
                <Skeleton width="60%" height={16} style={{ marginBottom: 8 }} />
                <Skeleton width="80%" height={12} />
            </View>
        </View>
    );
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
    return (
        <View>
            {Array.from({ length: count }).map((_, index) => (
                <TrackSkeleton key={index} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#2A2A2A',
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        marginBottom: 12,
    },
    cardContent: {
        flex: 1,
        marginLeft: 12,
    },
    track: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        marginBottom: 8,
    },
    trackInfo: {
        flex: 1,
        marginLeft: 12,
    },
    statCard: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        width: '48%',
        marginBottom: 12,
    },
    workoutCard: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        overflow: 'hidden',
        width: 200,
        marginRight: 12,
    },
});
