import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useSpotifyAuth } from '@/hooks/useSpotifyAuth';
import { SpotifyService } from '@/services/SpotifyService';
import { StorageService, RunRecord } from '@/services/StorageService';
import { PremiumService, PremiumStatus } from '@/services/PremiumService';
import { MusicEngine, INTENSITY_CONFIGS } from '@/services/MusicEngine';
import { Haptic } from '@/hooks/useHaptics';

export type IntensityLevel = 'low' | 'medium' | 'high';

interface PlayerContextType {
    // Auth
    token: string | null;
    authenticate: () => void;
    logout: () => Promise<void>;

    // Playback
    isPlaying: boolean;
    currentTrack: any | null;
    progressMs: number;
    durationMs: number;

    // Controls
    play: () => Promise<void>;
    pause: () => Promise<void>;
    togglePlayPause: () => Promise<void>;
    next: () => Promise<void>;
    previous: () => Promise<void>;
    seek: (positionMs: number) => Promise<void>;

    // Likes
    isCurrentTrackLiked: boolean;
    toggleLike: () => Promise<void>;

    // Intensity & Queue
    intensity: IntensityLevel;
    setIntensity: (level: IntensityLevel) => Promise<void>;

    // User Data
    topArtists: any[];
    topTracks: any[];
    recentTracks: any[];
    userAvatar: string | null;
    userName: string | null;

    // Run Statistics
    runStats: {
        totalRuns: number;
        totalDistance: number; // meters
        totalDuration: number; // seconds
        totalCalories: number;
        todaySteps: number;
    };

    // Actions
    playArtist: (artistId: string) => Promise<void>;
    refreshData: () => Promise<void>;

    // Premium
    isPremium: boolean;
    premiumChecked: boolean;
    showPremiumModal: boolean;
    setShowPremiumModal: (show: boolean) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const { token, promptAsync, logout } = useSpotifyAuth();

    // Playback state
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrack, setCurrentTrack] = useState<any | null>(null);
    const [progressMs, setProgressMs] = useState(0);
    const [durationMs, setDurationMs] = useState(0);
    const [isCurrentTrackLiked, setIsCurrentTrackLiked] = useState(false);

    // User data
    const [intensity, setIntensityState] = useState<IntensityLevel>('medium');
    const [topArtists, setTopArtists] = useState<any[]>([]);
    const [topTracks, setTopTracks] = useState<any[]>([]);
    const [recentTracks, setRecentTracks] = useState<any[]>([]);
    const [userAvatar, setUserAvatar] = useState<string | null>(null);
    const [userName, setUserName] = useState<string | null>(null);

    // Run statistics
    const [runStats, setRunStats] = useState({
        totalRuns: 0,
        totalDistance: 0,
        totalDuration: 0,
        totalCalories: 0,
        todaySteps: 0,
    });

    // Premium status
    const [isPremium, setIsPremium] = useState(true); // Default to true, check on login
    const [premiumChecked, setPremiumChecked] = useState(false);
    const [showPremiumModal, setShowPremiumModal] = useState(false);

    // Initialize when token changes
    useEffect(() => {
        if (token) {
            SpotifyService.setAccessToken(token);
            fetchPlaybackState();
            fetchUserData();
            fetchRunStats();
            checkPremiumStatus();

            // Poll playback state every 3 seconds
            const interval = setInterval(fetchPlaybackState, 3000);
            return () => clearInterval(interval);
        } else {
            // Clear data on logout
            setCurrentTrack(null);
            setIsPlaying(false);
            setTopArtists([]);
            setTopTracks([]);
            setRecentTracks([]);
            setUserAvatar(null);
            setUserName(null);
        }
    }, [token]);

    // Check if current track is liked when it changes
    useEffect(() => {
        if (currentTrack?.id && token) {
            checkTrackLiked(currentTrack.id);
        } else {
            setIsCurrentTrackLiked(false);
        }
    }, [currentTrack?.id, token]);

    const checkTrackLiked = async (trackId: string) => {
        try {
            const isLiked = await SpotifyService.checkIfTrackSaved(trackId);
            setIsCurrentTrackLiked(isLiked);
        } catch (e) {
            console.log('Error checking liked status:', e);
        }
    };

    const fetchPlaybackState = async () => {
        try {
            const state = await SpotifyService.getNowPlaying();
            if (state && state.item) {
                setCurrentTrack(state.item);
                setIsPlaying(state.is_playing ?? false);
                setProgressMs(state.progress_ms ?? 0);
                setDurationMs(state.item.duration_ms ?? 0);
            }
        } catch (e) {
            console.log('Error fetching playback:', e);
        }
    };

    const fetchUserData = async () => {
        try {
            console.log('📡 Fetching user data...');

            // User profile
            const me = await SpotifyService.getMe();
            console.log('👤 User:', me?.display_name, 'Images:', me?.images?.length || 0);
            if (me) {
                // Use Spotify profile pic if available, otherwise keep default
                if (me.images && me.images.length > 0) {
                    setUserAvatar(me.images[0].url);
                } else {
                    // Clear to use stock image from assets
                    setUserAvatar(null);
                }
                setUserName(me.display_name || null);
            }

            // Top artists for "Play by Artist" section
            const artists = await SpotifyService.getMyTopArtists(10);
            console.log('🎤 Top artists:', artists?.items?.length || 0, 'found');
            if (artists?.items && artists.items.length > 0) {
                setTopArtists(artists.items);
            } else {
                // Fallback: Get suggested artists from recommendations
                console.log('📡 No top artists, trying recommendations...');
                try {
                    const recs = await SpotifyService.getRecommendations({
                        seed_genres: ['pop', 'dance', 'electronic'],
                    });
                    if (recs?.tracks && recs.tracks.length > 0) {
                        // Extract unique artists from recommendations
                        const artistMap = new Map();
                        recs.tracks.forEach(track => {
                            if (track.artists?.[0] && !artistMap.has(track.artists[0].id)) {
                                artistMap.set(track.artists[0].id, track.artists[0]);
                            }
                        });
                        const suggestedArtists = Array.from(artistMap.values()).slice(0, 10);
                        console.log('🎤 Suggested artists:', suggestedArtists.length, 'found');
                        setTopArtists(suggestedArtists);
                    }
                } catch (recError) {
                    console.log('Could not get recommended artists:', recError);
                }
            }

            // Top tracks for recommendations
            const tracks = await SpotifyService.getMyTopTracks(20);
            console.log('🎵 Top tracks:', tracks?.items?.length || 0, 'found');
            if (tracks?.items) {
                setTopTracks(tracks.items);
            }

            // Recently played
            const recent = await SpotifyService.getRecentlyPlayed(20);
            console.log('⏱️ Recent tracks:', recent?.items?.length || 0, 'found');
            if (recent?.items) {
                setRecentTracks(recent.items.map(item => item.track));
            }
        } catch (e) {
            console.log('❌ Error fetching user data:', e);
        }
    };

    const fetchRunStats = async () => {
        try {
            const runs = await StorageService.getRuns();

            const totalRuns = runs.length;
            const totalDistance = runs.reduce((sum, run) => sum + run.distance, 0);
            const totalDuration = runs.reduce((sum, run) => sum + run.duration, 0);
            const totalCalories = runs.reduce((sum, run) => sum + run.calories, 0);

            // Calculate today's steps (approximate: 1 step ≈ 0.75m)
            const today = new Date().toISOString().split('T')[0];
            const todayRuns = runs.filter(run => run.date.split('T')[0] === today);
            const todayDistance = todayRuns.reduce((sum, run) => sum + run.distance, 0);
            const todaySteps = Math.round(todayDistance / 0.75);

            setRunStats({
                totalRuns,
                totalDistance,
                totalDuration,
                totalCalories,
                todaySteps,
            });
        } catch (e) {
            console.log('Error fetching run stats:', e);
        }
    };

    // Check Premium status
    const checkPremiumStatus = async () => {
        try {
            // First check cached status
            const cached = await PremiumService.getCachedPremiumStatus();
            if (cached) {
                setIsPremium(cached.isPremium);
                setPremiumChecked(true);
                if (!cached.isPremium) {
                    setShowPremiumModal(true);
                }
                return;
            }

            // Check fresh
            const status = await PremiumService.checkPremiumStatus();
            setIsPremium(status.isPremium);
            setPremiumChecked(true);

            if (!status.isPremium) {
                console.log('⚠️ Free account detected, showing Premium modal');
                setShowPremiumModal(true);
            }
        } catch (e) {
            console.log('Error checking Premium status:', e);
            setPremiumChecked(true);
        }
    };

    // Playback controls
    const play = async () => {
        console.log('▶️ Play pressed');
        await Haptic.light();
        try {
            await SpotifyService.play();
            setIsPlaying(true);
            console.log('▶️ Play successful');
        } catch (e: any) {
            console.log('❌ Error playing:', e?.message || e);
        }
    };

    const pause = async () => {
        console.log('⏸️ Pause pressed');
        await Haptic.light();
        try {
            await SpotifyService.pause();
            setIsPlaying(false);
            console.log('⏸️ Pause successful');
        } catch (e: any) {
            console.log('❌ Error pausing:', e?.message || e);
        }
    };

    const togglePlayPause = async () => {
        console.log('🔄 Toggle play/pause, currently:', isPlaying ? 'playing' : 'paused');
        await Haptic.medium();
        if (isPlaying) {
            await pause();
        } else {
            await play();
        }
    };

    const next = async () => {
        await Haptic.light();
        try {
            await SpotifyService.skipToNext();
            setTimeout(fetchPlaybackState, 500);
        } catch (e) {
            console.log('Error skipping:', e);
        }
    };

    const previous = async () => {
        await Haptic.light();
        try {
            await SpotifyService.skipToPrevious();
            setTimeout(fetchPlaybackState, 500);
        } catch (e) {
            console.log('Error skipping back:', e);
        }
    };

    const seek = async (positionMs: number) => {
        await Haptic.selection();
        try {
            await SpotifyService.seek(positionMs);
            setProgressMs(positionMs);
        } catch (e) {
            console.log('Error seeking:', e);
        }
    };

    // Like/unlike current track
    const toggleLike = async () => {
        await Haptic.medium();
        if (!currentTrack?.id) return;

        try {
            if (isCurrentTrackLiked) {
                await SpotifyService.removeTrack(currentTrack.id);
                setIsCurrentTrackLiked(false);
                console.log('💔 Removed from liked songs');
            } else {
                await SpotifyService.saveTrack(currentTrack.id);
                setIsCurrentTrackLiked(true);
                console.log('❤️ Added to liked songs');
            }
        } catch (e) {
            console.log('Error toggling like:', e);
        }
    };

    // Play an artist's music
    const playArtist = async (artistId: string) => {
        try {
            await SpotifyService.playArtist(`spotify:artist:${artistId}`);
            setTimeout(fetchPlaybackState, 500);
        } catch (e) {
            console.log('Error playing artist:', e);
        }
    };

    // Set intensity and queue appropriate tracks using MusicEngine
    const setIntensity = async (level: IntensityLevel) => {
        setIntensityState(level);

        // Haptic feedback on intensity change
        await Haptic.medium();

        if (!token) return;

        try {
            // Use MusicEngine's configuration
            const config = INTENSITY_CONFIGS[level];

            // Get user's top artist IDs for personalized recommendations
            const seedArtists = topArtists.slice(0, 2).map(a => a.id);
            const seedTracks = topTracks.slice(0, 2).map(t => t.id);

            const recommendations = await SpotifyService.getRecommendations({
                seed_artists: seedArtists.length > 0 ? seedArtists : undefined,
                seed_tracks: seedTracks.length > 0 ? seedTracks : undefined,
                seed_genres: seedArtists.length === 0 && seedTracks.length === 0
                    ? ['dance', 'electronic', 'pop']
                    : undefined,
                min_tempo: config.bpmRange.min,
                max_tempo: config.bpmRange.max,
                target_tempo: (config.bpmRange.min + config.bpmRange.max) / 2,
                target_energy: (config.energy.min + config.energy.max) / 2,
                min_energy: config.energy.min,
            });

            if (recommendations.tracks.length > 0) {
                // Queue up to 5 tracks
                for (const track of recommendations.tracks.slice(0, 5)) {
                    await SpotifyService.queueTrack(track.uri);
                }
                console.log(`🎵 Queued ${Math.min(5, recommendations.tracks.length)} ${level} intensity tracks (${config.bpmRange.min}-${config.bpmRange.max} BPM)`);

                // Success haptic
                await Haptic.success();
            }
        } catch (e) {
            console.log('Error updating intensity:', e);
        }
    };

    const refreshData = useCallback(async () => {
        if (token) {
            await Promise.all([
                fetchPlaybackState(),
                fetchUserData(),
                fetchRunStats(),
            ]);
        }
    }, [token]);

    return (
        <PlayerContext.Provider
            value={{
                token,
                authenticate: () => promptAsync(),
                logout,
                isPlaying,
                currentTrack,
                progressMs,
                durationMs,
                play,
                pause,
                togglePlayPause,
                next,
                previous,
                seek,
                isCurrentTrackLiked,
                toggleLike,
                intensity,
                setIntensity,
                topArtists,
                topTracks,
                recentTracks,
                userAvatar,
                userName,
                runStats,
                playArtist,
                refreshData,
                isPremium,
                premiumChecked,
                showPremiumModal,
                setShowPremiumModal,
            }}
        >
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const context = useContext(PlayerContext);
    if (context === undefined) {
        throw new Error('usePlayer must be used within a PlayerProvider');
    }
    return context;
}
