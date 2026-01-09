import React from 'react';
import { StyleSheet, TouchableOpacity, View, Image, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from './themed-text';
import { IconSymbol } from './ui/icon-symbol';

interface WorkoutCardProps {
    title: string;
    image: ImageSourcePropType;
    type: 'tempo' | 'custom' | 'favorite';
    bpmRange?: { min: number; max: number };
    difficulty?: 'easy' | 'medium' | 'hard' | 'intense' | 'professional';
    duration?: string;
    onPress: () => void;
}

export function WorkoutCard({
    title,
    image,
    type,
    bpmRange,
    difficulty,
    duration,
    onPress
}: WorkoutCardProps) {

    const getGradientColors = (): [string, string] => {
        switch (type) {
            case 'tempo':
                return ['rgba(139, 92, 246, 0.8)', 'rgba(59, 130, 246, 0.9)'];
            case 'custom':
                return ['rgba(249, 115, 22, 0.8)', 'rgba(234, 88, 12, 0.9)'];
            case 'favorite':
                return ['rgba(29, 185, 84, 0.8)', 'rgba(22, 163, 74, 0.9)'];
            default:
                return ['rgba(0, 0, 0, 0.5)', 'rgba(0, 0, 0, 0.8)'];
        }
    };

    const getDifficultyColor = (): string => {
        switch (difficulty) {
            case 'easy': return '#4ADE80';
            case 'medium': return '#F59E0B';
            case 'hard': return '#EF4444';
            case 'intense': return '#DC2626';
            case 'professional': return '#8B5CF6';
            default: return '#8B5CF6';
        }
    };

    const getTypeIcon = () => {
        switch (type) {
            case 'tempo': return 'bolt';
            case 'custom': return 'figure.run';
            case 'favorite': return 'heart.fill';
            default: return 'play.fill';
        }
    };

    return (
        <TouchableOpacity
            style={styles.cardWrapper}
            activeOpacity={0.85}
            onPress={onPress}
        >
            <View style={styles.card}>
                {/* Background Image */}
                <Image source={image} style={styles.backgroundImage} />

                {/* Gradient Overlay */}
                <LinearGradient
                    colors={getGradientColors()}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradient}
                >
                    {/* BPM Badge - Only for tempo workouts */}
                    {type === 'tempo' && bpmRange && (
                        <View style={styles.bpmBadge}>
                            <IconSymbol name="speed" size={12} color="#FFFFFF" />
                            <ThemedText style={styles.bpmText}>
                                {bpmRange.min}-{bpmRange.max} BPM
                            </ThemedText>
                        </View>
                    )}

                    {/* Type Icon - Only for non-tempo */}
                    {type !== 'tempo' && (
                        <View style={[styles.typeBadge, type === 'favorite' && styles.favoriteBadge]}>
                            <IconSymbol
                                name={getTypeIcon() as any}
                                size={14}
                                color="#FFFFFF"
                            />
                        </View>
                    )}

                    {/* Content */}
                    <View style={styles.content}>
                        {/* Difficulty Indicator */}
                        {difficulty && (
                            <View style={[styles.difficultyDot, { backgroundColor: getDifficultyColor() }]} />
                        )}

                        <ThemedText style={styles.title} numberOfLines={2}>
                            {title}
                        </ThemedText>

                        {duration && (
                            <ThemedText style={styles.duration}>
                                {duration}
                            </ThemedText>
                        )}
                    </View>
                </LinearGradient>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    cardWrapper: {
        width: '48%',
        marginBottom: 16,
    },
    card: {
        height: 100,
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
    },
    backgroundImage: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    gradient: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: 12,
    },
    bpmBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    bpmText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '600',
    },
    typeBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(249, 115, 22, 0.8)',
        padding: 6,
        borderRadius: 8,
    },
    favoriteBadge: {
        backgroundColor: 'rgba(29, 185, 84, 0.8)',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    difficultyDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
        flex: 1,
    },
    duration: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.7)',
    },
});
