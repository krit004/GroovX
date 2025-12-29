import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSpotifyAuth } from '@/hooks/useSpotifyAuth';
import { SpotifyService } from '@/services/SpotifyService';
import { StorageService } from '@/services/StorageService';

export type IntensityLevel = 'low' | 'medium' | 'high';

interface PlayerContextType {
    token: string | null;
    isPlaying: boolean;
    currentTrack: any | null;
    intensity: IntensityLevel;
    authenticate: () => void;
    play: () => void;
    pause: () => void;
    next: () => void;
    previous: () => void;
    setIntensity: (level: IntensityLevel) => Promise<void>;
    topArtists: any[];
    userAvatar: string | null;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const { token, promptAsync } = useSpotifyAuth();
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrack, setCurrentTrack] = useState<any | null>(null);
    const [intensity, setIntensityState] = useState<IntensityLevel>('medium');
    const [topArtists, setTopArtists] = useState<any[]>([]);
    const [userAvatar, setUserAvatar] = useState<string | null>(null);

    useEffect(() => {
        if (token) {
            SpotifyService.setAccessToken(token);
            fetchPlaybackState();
            fetchUserData();
            const interval = setInterval(fetchPlaybackState, 5000);
            return () => clearInterval(interval);
        }
    }, [token]);

    const fetchPlaybackState = async () => {
        try {
            const state = await SpotifyService.getNowPlaying();
            if (state && state.item) {
                setCurrentTrack(state.item);
                setIsPlaying(state.is_playing);
            }
        } catch (e) {
            console.log('Error fetching playback:', e);
        }
    };

    const fetchUserData = async () => {
        try {
            const me = await SpotifyService.getMe();
            if (me && me.images && me.images.length > 0) {
                setUserAvatar(me.images[0].url);
            }

            const artists = await SpotifyService.getMyTopArtists(5);
            if (artists && artists.items) {
                setTopArtists(artists.items);
            }
        } catch (e) {
            console.log('Error fetching user data:', e);
        }
    };

    const play = async () => {
        try {
            await SpotifyService.play();
            setIsPlaying(true);
        } catch (e) {
            console.log('Error playing:', e);
        }
    };

    const pause = async () => {
        try {
            await SpotifyService.pause();
            setIsPlaying(false);
        } catch (e) {
            console.log('Error pausing:', e);
        }
    };

    const next = async () => {
        try {
            await SpotifyService.skipToNext();
            setTimeout(fetchPlaybackState, 500);
        } catch (e) {
            console.log('Error skipping:', e);
        }
    };

    const previous = async () => {
        try {
            await SpotifyService.skipToPrevious();
            setTimeout(fetchPlaybackState, 500);
        } catch (e) {
            console.log('Error skipping back:', e);
        }
    };

    const setIntensity = async (level: IntensityLevel) => {
        setIntensityState(level);
        if (!token) return;

        let min_tempo, max_tempo, target_tempo;

        switch (level) {
            case 'low':
                min_tempo = 110; max_tempo = 130; target_tempo = 120;
                break;
            case 'medium':
                min_tempo = 130; max_tempo = 150; target_tempo = 140;
                break;
            case 'high':
                min_tempo = 150; max_tempo = 180; target_tempo = 165;
                break;
        }

        try {
            // Fetch user preferences
            const settings = await StorageService.getSettings();
            const seeds = settings?.seed_genres?.length > 0
                ? settings.seed_genres
                : ['work-out', 'edm', 'pop', 'rock'];

            const recommendations = await SpotifyService.getRecommendations({
                seed_genres: seeds,
                min_tempo,
                max_tempo,
                target_tempo
            });

            if (recommendations.tracks.length > 0) {
                // Queue the top 3 tracks
                // Note: Spotify API doesn't support "Clear Queue", so we just add to it.
                // A more advanced implementation would try to replace the context, but Queue is safer for "Remote" control.
                for (const track of recommendations.tracks.slice(0, 3)) {
                    await SpotifyService.queueTrack(track.uri);
                }
                console.log(`Queued ${recommendations.tracks.length} tracks for ${level} intensity`);
            }
        } catch (e) {
            console.log('Error updating intensity:', e);
        }
    };

    return (
        <PlayerContext.Provider
            value={{
                token,
                isPlaying,
                currentTrack,
                intensity,
                authenticate: () => promptAsync(),
                play,
                pause,
                next,
                previous,
                setIntensity,
                topArtists,
                userAvatar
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
