import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Image, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { IntensityModal } from '@/components/IntensityModal';
import { usePlayer } from '@/context/PlayerContext';
import { SpotifyService } from '@/services/SpotifyService';

interface TrackWithBPM {
    id: string;
    name: string;
    artist: string;
    bpm: number;
    energy: number;
    image: string | null;
    uri: string;
}

export default function FavouriteSongsScreen() {
    const router = useRouter();
    const { setIntensity, token } = usePlayer();
    const [modalVisible, setModalVisible] = useState(false);
    const [tracks, setTracks] = useState<TrackWithBPM[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentlyPlaying, setCurrentlyPlaying] = useState<TrackWithBPM | null>(null);
    const [selectedIntensity, setSelectedIntensity] = useState<'all' | 'low' | 'medium' | 'high'>('all');

    // BPM ranges for intensity filtering
    const BPM_RANGES = {
        low: { min: 80, max: 120 },
        medium: { min: 120, max: 145 },
        high: { min: 145, max: 200 },
    };

    useEffect(() => {
        if (token) {
            fetchLikedTracks();
        }
    }, [token]);

    const fetchLikedTracks = async () => {
        setLoading(true);
        try {
            console.log('❤️ Fetching liked tracks...');

            // Get user's saved tracks
            const savedTracks = await SpotifyService.getMySavedTracks(50, 0);

            if (savedTracks?.items && savedTracks.items.length > 0) {
                const trackIds = savedTracks.items.map(item => item.track.id);

                // Get audio features for BPM analysis
                let audioFeatures: SpotifyApi.MultipleAudioFeaturesResponse | null = null;
                try {
                    audioFeatures = await SpotifyService.getSeveralAudioFeatures(trackIds);
                    console.log('🎵 Got audio features for', audioFeatures?.audio_features?.length || 0, 'tracks');
                } catch (e) {
                    console.log('Could not get audio features:', e);
                }

                const tracksWithBPM: TrackWithBPM[] = savedTracks.items.map((item, index) => {
                    const features = audioFeatures?.audio_features?.[index];
                    const track = item.track;
                    return {
                        id: track.id,
                        name: track.name,
                        artist: track.artists[0]?.name || 'Unknown',
                        bpm: features?.tempo ? Math.round(features.tempo) : 120,
                        energy: features?.energy || 0.5,
                        image: track.album?.images[0]?.url || null,
                        uri: track.uri,
                    };
                });

                // Sort by BPM for easy browsing
                tracksWithBPM.sort((a, b) => a.bpm - b.bpm);
                setTracks(tracksWithBPM);
                console.log('❤️ Loaded', tracksWithBPM.length, 'liked tracks with BPM');
            }
        } catch (e) {
            console.log('Error fetching liked tracks:', e);
        } finally {
            setLoading(false);
        }
    };

    const getFilteredTracks = () => {
        if (selectedIntensity === 'all') {
            return tracks;
        }
        const range = BPM_RANGES[selectedIntensity];
        return tracks.filter(t => t.bpm >= range.min && t.bpm <= range.max);
    };

    const handlePlayPress = () => {
        setModalVisible(true);
    };

    const handleIntensitySelect = async (level: 'low' | 'medium' | 'high') => {
        setModalVisible(false);
        await setIntensity(level);

        // Get tracks matching intensity and play them
        const range = BPM_RANGES[level];
        const matchingTracks = tracks.filter(t => t.bpm >= range.min && t.bpm <= range.max);

        if (matchingTracks.length > 0) {
            try {
                const trackUris = matchingTracks.map(t => t.uri);
                await SpotifyService.playTracks(trackUris);
            } catch (e) {
                console.log('Error playing tracks:', e);
            }
        }

        router.push('/run/active');
    };

    const handleTrackPress = async (track: TrackWithBPM) => {
        setCurrentlyPlaying(track);
        try {
            await SpotifyService.playTracks([track.uri]);
        } catch (e) {
            console.log('Error playing track:', e);
        }
    };

    const getBPMColor = (bpm: number): string => {
        if (bpm < 120) return '#4ADE80'; // Green - Low
        if (bpm < 145) return '#F59E0B'; // Orange - Medium
        return '#EF4444'; // Red - High
    };

    const filteredTracks = getFilteredTracks();
    const avgBPM = filteredTracks.length > 0
        ? Math.round(filteredTracks.reduce((sum, t) => sum + t.bpm, 0) / filteredTracks.length)
        : 0;

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <IconSymbol name="chevron.left" size={28} color="#fff" />
                    </TouchableOpacity>
                    <ThemedText type="title">Favourite Songs</ThemedText>
                    <View style={{ width: 40 }} />
                </View>

                {/* Hero Stats */}
                <View style={styles.heroStats}>
                    <View style={styles.statCard}>
                        <IconSymbol name="heart.fill" size={24} color="#1DB954" />
                        <ThemedText style={styles.statValue}>{tracks.length}</ThemedText>
                        <ThemedText style={styles.statLabel}>Liked Tracks</ThemedText>
                    </View>
                    <View style={styles.statCard}>
                        <IconSymbol name="speed" size={24} color="#8B5CF6" />
                        <ThemedText style={styles.statValue}>{avgBPM}</ThemedText>
                        <ThemedText style={styles.statLabel}>Avg BPM</ThemedText>
                    </View>
                </View>

                {/* Description */}
                <ThemedText style={styles.description}>
                    Run to your favourite Spotify tracks! We've analyzed the BPM of each song so you can match the tempo to your workout intensity.
                </ThemedText>

                {/* Intensity Filter */}
                <View style={styles.filterContainer}>
                    <ThemedText style={styles.filterLabel}>Filter by intensity:</ThemedText>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {(['all', 'low', 'medium', 'high'] as const).map((level) => (
                            <TouchableOpacity
                                key={level}
                                style={[
                                    styles.filterBtn,
                                    selectedIntensity === level && styles.filterBtnActive
                                ]}
                                onPress={() => setSelectedIntensity(level)}
                            >
                                <ThemedText style={[
                                    styles.filterText,
                                    selectedIntensity === level && styles.filterTextActive
                                ]}>
                                    {level === 'all' ? 'All' : `${level.charAt(0).toUpperCase() + level.slice(1)} (${BPM_RANGES[level].min}-${BPM_RANGES[level].max})`}
                                </ThemedText>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Play Button */}
                <TouchableOpacity style={styles.playButton} onPress={handlePlayPress}>
                    <IconSymbol name="play.fill" size={24} color="#fff" />
                    <ThemedText style={styles.playButtonText}>
                        Start Run with {filteredTracks.length} Tracks
                    </ThemedText>
                </TouchableOpacity>

                {/* Track List */}
                <ThemedText type="subtitle" style={styles.sectionHeader}>
                    Your Tracks {selectedIntensity !== 'all' && `(${filteredTracks.length})`}
                </ThemedText>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#1DB954" />
                        <ThemedText style={styles.loadingText}>Analyzing your music library...</ThemedText>
                    </View>
                ) : tracks.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <IconSymbol name="heart" size={48} color="#666" />
                        <ThemedText style={styles.emptyText}>No liked tracks found</ThemedText>
                        <ThemedText style={styles.emptySubtext}>Like some songs on Spotify to use them for your runs!</ThemedText>
                    </View>
                ) : (
                    filteredTracks.map((track) => (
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
                                    style={{ color: currentlyPlaying?.id === track.id ? '#1DB954' : '#fff' }}
                                    numberOfLines={1}
                                >
                                    {track.name}
                                </ThemedText>
                                <ThemedText style={styles.trackArtist} numberOfLines={1}>
                                    {track.artist}
                                </ThemedText>
                            </View>
                            <View style={[styles.bpmBadge, { borderColor: getBPMColor(track.bpm) }]}>
                                <ThemedText style={[styles.bpmText, { color: getBPMColor(track.bpm) }]}>
                                    {track.bpm}
                                </ThemedText>
                                <ThemedText style={styles.bpmLabel}>BPM</ThemedText>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            {/* Now Playing Bar */}
            {currentlyPlaying && (
                <View style={styles.nowPlayingBar}>
                    <Image
                        source={{ uri: currentlyPlaying.image || 'https://via.placeholder.com/40' }}
                        style={styles.miniArt}
                    />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <ThemedText type="defaultSemiBold" style={{ fontSize: 14 }} numberOfLines={1}>
                            {currentlyPlaying.name}
                        </ThemedText>
                        <ThemedText style={{ fontSize: 12, color: '#A0A0A0' }} numberOfLines={1}>
                            {currentlyPlaying.artist} • {currentlyPlaying.bpm} BPM
                        </ThemedText>
                    </View>
                    <IconSymbol name="heart.fill" size={24} color="#1DB954" />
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
        padding: 20,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#2A2A2A',
        justifyContent: 'center',
        alignItems: 'center',
    },
    heroStats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 24,
    },
    statCard: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 8,
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        color: '#A0A0A0',
        marginTop: 4,
    },
    description: {
        color: '#A0A0A0',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    filterContainer: {
        marginBottom: 16,
    },
    filterLabel: {
        fontSize: 12,
        color: '#666',
        marginBottom: 8,
    },
    filterBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#2A2A2A',
        marginRight: 8,
    },
    filterBtnActive: {
        backgroundColor: '#1DB954',
    },
    filterText: {
        color: '#A0A0A0',
        fontSize: 13,
    },
    filterTextActive: {
        color: '#000',
        fontWeight: '600',
    },
    playButton: {
        backgroundColor: '#1DB954',
        borderRadius: 30,
        paddingVertical: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        gap: 8,
    },
    playButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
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
        fontSize: 16,
        marginTop: 12,
    },
    emptySubtext: {
        color: '#444',
        fontSize: 13,
        marginTop: 4,
        textAlign: 'center',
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
        backgroundColor: '#0D3320',
        borderWidth: 1,
        borderColor: '#1DB954',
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
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignItems: 'center',
    },
    bpmText: {
        fontSize: 14,
        fontWeight: 'bold',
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
        backgroundColor: '#1A1A1A',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderTopWidth: 1,
        borderTopColor: '#333',
    },
    miniArt: {
        width: 40,
        height: 40,
        borderRadius: 4,
        backgroundColor: '#333',
    },
});
