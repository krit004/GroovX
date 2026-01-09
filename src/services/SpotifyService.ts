import SpotifyWebApi from 'spotify-web-api-js';

const spotifyApi = new SpotifyWebApi();

export interface RecommendationOptions {
    seed_genres?: string[];
    seed_artists?: string[];
    seed_tracks?: string[];
    target_tempo?: number;
    min_tempo?: number;
    max_tempo?: number;
    target_energy?: number;
    min_energy?: number;
    max_energy?: number;
}

export const SpotifyService = {
    setAccessToken: (token: string) => {
        spotifyApi.setAccessToken(token);
    },

    // === User Profile ===
    getMe: async () => {
        return await spotifyApi.getMe();
    },

    // === Playback State ===
    getNowPlaying: async () => {
        return await spotifyApi.getMyCurrentPlaybackState();
    },

    getCurrentTrack: async () => {
        return await spotifyApi.getMyCurrentPlayingTrack();
    },

    // === Playback Controls ===
    play: async (options?: SpotifyApi.PlayParameterObject) => {
        return await spotifyApi.play(options);
    },

    pause: async () => {
        return await spotifyApi.pause();
    },

    skipToNext: async () => {
        return await spotifyApi.skipToNext();
    },

    skipToPrevious: async () => {
        return await spotifyApi.skipToPrevious();
    },

    seek: async (positionMs: number) => {
        return await spotifyApi.seek(positionMs);
    },

    setVolume: async (volumePercent: number) => {
        return await spotifyApi.setVolume(volumePercent);
    },

    setShuffle: async (state: boolean) => {
        return await spotifyApi.setShuffle(state);
    },

    setRepeat: async (state: 'track' | 'context' | 'off') => {
        return await spotifyApi.setRepeat(state);
    },

    // === Track Likes (Library) ===
    checkIfTrackSaved: async (trackId: string): Promise<boolean> => {
        try {
            const result = await spotifyApi.containsMySavedTracks([trackId]);
            return result[0] ?? false;
        } catch (e) {
            console.log('Error checking saved track:', e);
            return false;
        }
    },

    saveTrack: async (trackId: string) => {
        return await spotifyApi.addToMySavedTracks([trackId]);
    },

    removeTrack: async (trackId: string) => {
        return await spotifyApi.removeFromMySavedTracks([trackId]);
    },

    /**
     * Get user's liked/saved tracks
     * Key for "Favourite Songs" workout feature
     */
    getMySavedTracks: async (limit: number = 50, offset: number = 0) => {
        return await spotifyApi.getMySavedTracks({ limit, offset });
    },

    /**
     * Get audio features (BPM, energy, etc.) for a single track
     */
    getAudioFeatures: async (trackId: string) => {
        return await spotifyApi.getAudioFeaturesForTrack(trackId);
    },

    /**
     * Get audio features for multiple tracks at once (more efficient)
     * Returns tempo (BPM), energy, danceability, valence for each track
     */
    getSeveralAudioFeatures: async (trackIds: string[]) => {
        return await spotifyApi.getAudioFeaturesForTracks(trackIds);
    },

    // === Queue ===
    queueTrack: async (uri: string) => {
        return await spotifyApi.queue(uri);
    },

    // === Search ===
    searchTracks: async (query: string, limit: number = 20) => {
        return await spotifyApi.searchTracks(query, { limit });
    },

    // === Top Items & Recommendations ===
    getMyTopArtists: async (limit: number = 10, timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term') => {
        return await spotifyApi.getMyTopArtists({ limit, time_range: timeRange });
    },

    getMyTopTracks: async (limit: number = 20, timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term') => {
        return await spotifyApi.getMyTopTracks({ limit, time_range: timeRange });
    },

    getRecentlyPlayed: async (limit: number = 20) => {
        return await spotifyApi.getMyRecentlyPlayedTracks({ limit });
    },

    getRecommendations: async (options: RecommendationOptions) => {
        const params: SpotifyApi.RecommendationsOptionsObject = {
            seed_genres: options.seed_genres,
            seed_artists: options.seed_artists,
            seed_tracks: options.seed_tracks,
            target_tempo: options.target_tempo,
            min_tempo: options.min_tempo,
            max_tempo: options.max_tempo,
            target_energy: options.target_energy,
            min_energy: options.min_energy,
            max_energy: options.max_energy,
        };

        // Remove undefined values
        Object.keys(params).forEach(key => {
            if ((params as any)[key] === undefined) {
                delete (params as any)[key];
            }
        });

        return await spotifyApi.getRecommendations(params);
    },

    // === Playlists ===
    getUserPlaylists: async (limit: number = 20) => {
        return await spotifyApi.getUserPlaylists(undefined, { limit });
    },

    getPlaylistTracks: async (playlistId: string, limit: number = 50) => {
        return await spotifyApi.getPlaylistTracks(playlistId, { limit });
    },

    // === Artists ===
    getArtist: async (artistId: string) => {
        return await spotifyApi.getArtist(artistId);
    },

    getArtistTopTracks: async (artistId: string, country: string = 'US') => {
        return await spotifyApi.getArtistTopTracks(artistId, country);
    },

    // === Featured/Browse ===
    getFeaturedPlaylists: async (limit: number = 10) => {
        return await spotifyApi.getFeaturedPlaylists({ limit });
    },

    getNewReleases: async (limit: number = 10) => {
        return await spotifyApi.getNewReleases({ limit });
    },

    // === Play from context ===
    playArtist: async (artistUri: string) => {
        return await spotifyApi.play({ context_uri: artistUri });
    },

    playPlaylist: async (playlistUri: string) => {
        return await spotifyApi.play({ context_uri: playlistUri });
    },

    playTracks: async (trackUris: string[]) => {
        return await spotifyApi.play({ uris: trackUris });
    },

    // === Device Management ===
    getDevices: async () => {
        return await spotifyApi.getMyDevices();
    },

    transferPlayback: async (deviceId: string, play: boolean = true) => {
        return await spotifyApi.transferMyPlayback([deviceId], { play });
    },
};
