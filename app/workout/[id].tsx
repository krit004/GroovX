import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Image, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { IntensityModal } from '@/components/IntensityModal';
import { usePlayer } from '@/context/PlayerContext';
import { WORKOUT_PRESETS, WorkoutEngine } from '@/services/WorkoutEngine';
import { SpotifyService } from '@/services/SpotifyService';

const { width } = Dimensions.get('window');

interface TrackWithBPM {
    id: string;
    name: string;
    artist: string;
    bpm: number;
    image: string | null;
    uri: string;
}

// Workout images mapping
const WORKOUT_IMAGES: Record<string, any> = {
    'endurance-builder': require('@/assets/images/relaxing-jog.png'),
    'recovery-run': require('@/assets/images/cardio-workout.png'),
    'tempo-trainer': require('@/assets/images/keeping-pace.png'),
    'hiit-intervals': require('@/assets/images/upbeat-run.png'),
    'hill-strength': require('@/assets/images/cardio-workout.png'),
    'race-simulation': require('@/assets/images/upbeat-run.png'),
};

export default function WorkoutDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { setIntensity, token } = usePlayer();
    const [modalVisible, setModalVisible] = useState(false);
    const [tracks, setTracks] = useState<TrackWithBPM[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentlyPlaying, setCurrentlyPlaying] = useState<TrackWithBPM | null>(null);

    // Get workout preset data
    const workoutId = typeof id === 'string' ? id : '';
    const preset = WORKOUT_PRESETS[workoutId];
    const heroImage = WORKOUT_IMAGES[workoutId] || require('@/assets/images/cardio-workout.png');

    // Fetch tracks for this workout based on BPM
    useEffect(() => {
        if (token && preset) {
            fetchTracksForWorkout();
        }
    }, [token, preset]);

    const fetchTracksForWorkout = async () => {
        if (!preset) return;

        setLoading(true);
        try {
            // Get the main phase's BPM range for track selection
            const mainPhase = preset.phases.find(p => p.id !== 'warmup' && p.id !== 'cooldown') || preset.phases[0];

            console.log(`🎵 Fetching tracks from your library for ${preset.name} (${mainPhase.targetBPM.min}-${mainPhase.targetBPM.max} BPM)`);

            // Import UserLibraryPlaylist dynamically to avoid circular deps
            const { UserLibraryPlaylist } = await import('@/services/UserLibraryPlaylist');

            // Get tracks from user's library matching the BPM range
            const libraryTracks = await UserLibraryPlaylist.getTracksByBPMRange(
                mainPhase.targetBPM.min - 10,
                mainPhase.targetBPM.max + 10,
                10
            );

            if (libraryTracks.length > 0) {
                const tracksWithBPM: TrackWithBPM[] = libraryTracks.map(track => ({
                    id: track.id,
                    name: track.name,
                    artist: track.artist,
                    bpm: track.bpm,
                    image: track.albumArt,
                    uri: track.uri,
                }));

                setTracks(tracksWithBPM);
                if (tracksWithBPM.length > 0) {
                    setCurrentlyPlaying(tracksWithBPM[0]);
                }
                console.log(`✓ Found ${tracksWithBPM.length} tracks from your library`);
            } else {
                console.log('⚠️ No matching tracks found in your library for this BPM range');
            }
        } catch (e) {
            console.log('Error fetching tracks:', e);
        } finally {
            setLoading(false);
        }
    };

    const handlePlayPress = () => {
        setModalVisible(true);
    };

    const handleIntensitySelect = async (level: 'low' | 'medium' | 'high') => {
        setModalVisible(false);
        await setIntensity(level);

        // Queue tracks for playback
        if (tracks.length > 0) {
            try {
                const trackUris = tracks.map(t => t.uri);
                await SpotifyService.playTracks(trackUris);
            } catch (e) {
                console.log('Error playing tracks:', e);
            }
        }

        // Navigate to active run with workout ID for phase tracking
        router.push(`/run/active?workout=${workoutId}`);
    };

    const handleTrackPress = async (track: TrackWithBPM) => {
        setCurrentlyPlaying(track);
        try {
            await SpotifyService.playTracks([track.uri]);
        } catch (e) {
            console.log('Error playing track:', e);
        }
    };

    const formatDuration = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        return `${mins} min`;
    };

    if (!preset) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ThemedText>Workout not found</ThemedText>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Hero Section */}
                <View style={styles.heroContainer}>
                    <Image source={heroImage} style={styles.heroImage} />

                    {/* Header Overlay */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
                            <IconSymbol name="chevron.left" size={28} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconBtn}>
                            <IconSymbol name="ellipsis" size={28} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content Section */}
                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        <View style={{ flex: 1 }}>
                            <ThemedText type="title" style={styles.workoutTitle}>{preset.name}</ThemedText>
                            <View style={styles.metaRow}>
                                <View style={[styles.difficultyBadge, { backgroundColor: WorkoutEngine.getDifficultyColor(preset.difficulty) }]}>
                                    <ThemedText style={styles.difficultyText}>{preset.difficulty.toUpperCase()}</ThemedText>
                                </View>
                                <ThemedText style={styles.metaText}>{formatDuration(preset.totalDurationSeconds)}</ThemedText>
                                <ThemedText style={styles.metaText}>•</ThemedText>
                                <ThemedText style={styles.metaText}>{preset.averageBPM.min}-{preset.averageBPM.max} BPM</ThemedText>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.playFab} onPress={handlePlayPress}>
                            <IconSymbol name="play.fill" size={32} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <ThemedText style={styles.description}>{preset.description}</ThemedText>

                    {/* Phases Preview */}
                    <ThemedText type="subtitle" style={styles.sectionHeader}>Workout Phases</ThemedText>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.phasesScroll}>
                        {preset.phases.map((phase, index) => (
                            <View key={phase.id} style={[styles.phaseCard, { borderLeftColor: phase.color }]}>
                                <ThemedText style={styles.phaseName}>{phase.name}</ThemedText>
                                <ThemedText style={styles.phaseTime}>{Math.round(phase.durationSeconds / 60)} min</ThemedText>
                                <ThemedText style={styles.phaseBPM}>{phase.targetBPM.min}-{phase.targetBPM.max} BPM</ThemedText>
                            </View>
                        ))}
                    </ScrollView>

                    <ThemedText type="subtitle" style={styles.sectionHeader}>
                        Recommended Tracks {tracks.length > 0 && `(${tracks.length})`}
                    </ThemedText>

                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#8B5CF6" />
                            <ThemedText style={styles.loadingText}>Finding tracks for your workout...</ThemedText>
                        </View>
                    ) : tracks.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <IconSymbol name="music.note" size={48} color="#666" />
                            <ThemedText style={styles.emptyText}>Connect Spotify to see tracks</ThemedText>
                        </View>
                    ) : (
                        tracks.map((track, index) => (
                            <TouchableOpacity
                                key={track.id}
                                style={[
                                    styles.trackItem,
                                    currentlyPlaying?.id === track.id && styles.trackItemActive
                                ]}
                                onPress={() => handleTrackPress(track)}
                            >
                                <Image
                                    source={{ uri: track.image || 'https://via.placeholder.com/50' }}
                                    style={styles.trackImage}
                                />
                                <View style={styles.trackInfo}>
                                    <ThemedText
                                        type="defaultSemiBold"
                                        style={{ color: currentlyPlaying?.id === track.id ? '#A855F7' : '#fff' }}
                                        numberOfLines={1}
                                    >
                                        {track.name}
                                    </ThemedText>
                                    <ThemedText style={styles.trackArtist} numberOfLines={1}>{track.artist}</ThemedText>
                                </View>
                                <View style={[styles.bpmBadge, { backgroundColor: WorkoutEngine.getBPMColor(track.bpm) + '22' }]}>
                                    <ThemedText style={[styles.bpmText, { color: WorkoutEngine.getBPMColor(track.bpm) }]}>{track.bpm}</ThemedText>
                                    <ThemedText style={styles.bpmLabel}>BPM</ThemedText>
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Now Playing Bar */}
            {currentlyPlaying && (
                <View style={styles.nowPlayingBar}>
                    <View style={[styles.progressBar, { width: '40%' }]} />
                    <View style={styles.nowPlayingContent}>
                        <Image
                            source={{ uri: currentlyPlaying.image || 'https://via.placeholder.com/40' }}
                            style={styles.miniArt}
                        />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <ThemedText type="defaultSemiBold" style={{ fontSize: 14 }} numberOfLines={1}>
                                {currentlyPlaying.name}
                            </ThemedText>
                            <ThemedText style={{ fontSize: 12, color: '#A0A0A0' }} numberOfLines={1}>
                                {currentlyPlaying.artist}
                            </ThemedText>
                        </View>
                        <IconSymbol name="heart" size={24} color="#fff" style={{ marginRight: 16 }} />
                        <IconSymbol name="pause.fill" size={24} color="#fff" />
                    </View>
                </View>
            )}

            <IntensityModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSelectIntensity={handleIntensitySelect}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
    },
    heroContainer: {
        height: 300,
        width: '100%',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    header: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        padding: 20,
        backgroundColor: '#000000',
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    workoutTitle: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 8,
    },
    difficultyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    difficultyText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#000',
    },
    metaText: {
        fontSize: 12,
        color: '#A0A0A0',
    },
    playFab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    description: {
        color: '#A0A0A0',
        marginBottom: 24,
        lineHeight: 20,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
        marginTop: 8,
    },
    phasesScroll: {
        marginBottom: 24,
    },
    phaseCard: {
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 12,
        marginRight: 12,
        minWidth: 120,
        borderLeftWidth: 4,
    },
    phaseName: {
        fontWeight: '600',
        marginBottom: 4,
    },
    phaseTime: {
        fontSize: 12,
        color: '#A0A0A0',
    },
    phaseBPM: {
        fontSize: 11,
        color: '#8B5CF6',
        marginTop: 4,
    },
    loadingContainer: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    loadingText: {
        color: '#A0A0A0',
        marginTop: 12,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        color: '#666',
        marginTop: 12,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        backgroundColor: '#1A1A1A',
        padding: 10,
        borderRadius: 12,
    },
    trackItemActive: {
        backgroundColor: '#2D1F4A',
        borderWidth: 1,
        borderColor: '#8B5CF6',
    },
    trackImage: {
        width: 48,
        height: 48,
        borderRadius: 6,
        backgroundColor: '#333',
    },
    trackInfo: {
        flex: 1,
        marginLeft: 12,
    },
    trackArtist: {
        fontSize: 12,
        color: '#A0A0A0',
        marginTop: 2,
    },
    bpmBadge: {
        backgroundColor: '#2A2A2A',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignItems: 'center',
    },
    bpmText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#8B5CF6',
    },
    bpmLabel: {
        fontSize: 9,
        color: '#666',
    },
    nowPlayingBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 64,
        backgroundColor: '#4C1D95',
        justifyContent: 'center',
    },
    progressBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        height: 2,
        backgroundColor: '#fff',
    },
    nowPlayingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    miniArt: {
        width: 40,
        height: 40,
        borderRadius: 4,
        backgroundColor: '#333',
    }
});
