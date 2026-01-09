/**
 * WorkoutPlaylist Component
 * 
 * Displays the generated playlist for a workout with BPM color-coding.
 */

import React from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Image } from 'react-native';
import { ThemedText } from './themed-text';
import { IconSymbol } from './ui/icon-symbol';
import { PlaylistTrack } from '@/services/PlaylistGenerator';
import { WorkoutEngine } from '@/services/WorkoutEngine';

interface WorkoutPlaylistProps {
    tracks: PlaylistTrack[];
    currentTrackId?: string;
    onTrackPress?: (track: PlaylistTrack) => void;
    showHeader?: boolean;
    maxVisible?: number;
}

export function WorkoutPlaylist({
    tracks,
    currentTrackId,
    onTrackPress,
    showHeader = true,
    maxVisible = 5,
}: WorkoutPlaylistProps) {
    const visibleTracks = tracks.slice(0, maxVisible);
    const hiddenCount = tracks.length - maxVisible;

    const formatDuration = (ms: number): string => {
        const mins = Math.floor(ms / 60000);
        const secs = Math.floor((ms % 60000) / 1000);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            {showHeader && (
                <View style={styles.header}>
                    <ThemedText style={styles.headerTitle}>WORKOUT PLAYLIST</ThemedText>
                    <ThemedText style={styles.headerCount}>{tracks.length} tracks</ThemedText>
                </View>
            )}

            <ScrollView
                horizontal={false}
                showsVerticalScrollIndicator={false}
                style={styles.trackList}
            >
                {visibleTracks.map((track, index) => {
                    const isCurrent = track.id === currentTrackId;
                    const bpmColor = track.phaseColor || WorkoutEngine.getBPMColor(track.bpm);

                    return (
                        <TouchableOpacity
                            key={track.id}
                            style={[
                                styles.trackItem,
                                isCurrent && styles.currentTrack,
                                { borderLeftColor: bpmColor },
                            ]}
                            onPress={() => onTrackPress?.(track)}
                            activeOpacity={0.7}
                        >
                            {/* Track Number or Playing Indicator */}
                            <View style={styles.trackNumber}>
                                {isCurrent ? (
                                    <IconSymbol name="play.fill" size={16} color="#8B5CF6" />
                                ) : (
                                    <ThemedText style={styles.trackIndex}>{index + 1}</ThemedText>
                                )}
                            </View>

                            {/* Album Art */}
                            {track.albumArt ? (
                                <Image
                                    source={{ uri: track.albumArt }}
                                    style={styles.albumArt}
                                />
                            ) : (
                                <View style={[styles.albumArt, styles.albumPlaceholder]}>
                                    <IconSymbol name="music.note" size={16} color="#666" />
                                </View>
                            )}

                            {/* Track Info */}
                            <View style={styles.trackInfo}>
                                <ThemedText
                                    style={[styles.trackName, isCurrent && styles.currentText]}
                                    numberOfLines={1}
                                >
                                    {track.name}
                                </ThemedText>
                                <ThemedText style={styles.trackArtist} numberOfLines={1}>
                                    {track.artist}
                                </ThemedText>
                            </View>

                            {/* BPM Badge */}
                            <View style={[styles.bpmBadge, { backgroundColor: bpmColor + '22' }]}>
                                <ThemedText style={[styles.bpmText, { color: bpmColor }]}>
                                    {track.bpm}
                                </ThemedText>
                            </View>

                            {/* Duration */}
                            <ThemedText style={styles.duration}>
                                {formatDuration(track.durationMs)}
                            </ThemedText>
                        </TouchableOpacity>
                    );
                })}

                {hiddenCount > 0 && (
                    <View style={styles.moreIndicator}>
                        <ThemedText style={styles.moreText}>
                            +{hiddenCount} more tracks
                        </ThemedText>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

/**
 * Compact horizontal version for inline display
 */
export function WorkoutPlaylistCompact({
    tracks,
    currentTrackId,
    onTrackPress,
}: Omit<WorkoutPlaylistProps, 'showHeader' | 'maxVisible'>) {

    return (
        <View style={styles.compactContainer}>
            <View style={styles.compactHeader}>
                <IconSymbol name="music.note" size={14} color="#666" />
                <ThemedText style={styles.compactTitle}>Up Next</ThemedText>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.compactScroll}
            >
                {tracks.slice(0, 8).map((track, index) => {
                    const isCurrent = track.id === currentTrackId;
                    const bpmColor = track.phaseColor || WorkoutEngine.getBPMColor(track.bpm);

                    return (
                        <TouchableOpacity
                            key={track.id}
                            style={[
                                styles.compactTrack,
                                isCurrent && styles.compactCurrent,
                            ]}
                            onPress={() => onTrackPress?.(track)}
                        >
                            {track.albumArt ? (
                                <Image
                                    source={{ uri: track.albumArt }}
                                    style={styles.compactArt}
                                />
                            ) : (
                                <View style={[styles.compactArt, styles.albumPlaceholder]}>
                                    <IconSymbol name="music.note" size={12} color="#666" />
                                </View>
                            )}

                            <View style={[styles.compactBpm, { backgroundColor: bpmColor }]}>
                                <ThemedText style={styles.compactBpmText}>{track.bpm}</ThemedText>
                            </View>

                            <ThemedText style={styles.compactName} numberOfLines={1}>
                                {track.name}
                            </ThemedText>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    headerTitle: {
        fontSize: 10,
        letterSpacing: 2,
        color: '#666',
    },
    headerCount: {
        fontSize: 12,
        color: '#8B5CF6',
    },
    trackList: {
        maxHeight: 280,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderLeftWidth: 3,
        paddingLeft: 12,
        marginLeft: -16,
        paddingRight: 4,
    },
    currentTrack: {
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
    },
    trackNumber: {
        width: 24,
        alignItems: 'center',
    },
    trackIndex: {
        fontSize: 12,
        color: '#666',
    },
    albumArt: {
        width: 40,
        height: 40,
        borderRadius: 6,
        marginLeft: 8,
    },
    albumPlaceholder: {
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    trackInfo: {
        flex: 1,
        marginLeft: 12,
    },
    trackName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#fff',
    },
    currentText: {
        color: '#8B5CF6',
    },
    trackArtist: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    bpmBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
        marginRight: 8,
    },
    bpmText: {
        fontSize: 11,
        fontWeight: '700',
    },
    duration: {
        fontSize: 11,
        color: '#666',
        width: 36,
        textAlign: 'right',
    },
    moreIndicator: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    moreText: {
        fontSize: 12,
        color: '#666',
    },

    // Compact styles
    compactContainer: {
        marginBottom: 16,
    },
    compactHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 6,
    },
    compactTitle: {
        fontSize: 11,
        color: '#666',
        letterSpacing: 1,
    },
    compactScroll: {
        gap: 12,
    },
    compactTrack: {
        alignItems: 'center',
        width: 64,
    },
    compactCurrent: {
        opacity: 1,
    },
    compactArt: {
        width: 56,
        height: 56,
        borderRadius: 8,
    },
    compactBpm: {
        position: 'absolute',
        top: 0,
        right: 0,
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: 6,
        borderTopRightRadius: 8,
    },
    compactBpmText: {
        fontSize: 9,
        fontWeight: '700',
        color: '#000',
    },
    compactName: {
        fontSize: 10,
        color: '#A0A0A0',
        marginTop: 4,
        textAlign: 'center',
    },
});
