/**
 * GetSongBPM Service
 * 
 * Fetches BPM/tempo data from GetSongBPM API as an alternative
 * to Spotify's restricted audio-features endpoint.
 * 
 * API: https://getsongbpm.com/api
 * Database: 6+ million songs
 * Rate limit: 3000 requests/hour
 */

// ⚠️ YOU NEED TO GET AN API KEY:
// 1. Go to https://getsongbpm.com/api
// 2. Register with email
// 3. Add your app/website as backlink
// 4. Replace the key below

const GETSONGBPM_API_KEY = 'YOUR_API_KEY_HERE';  // Replace with your key
const GETSONGBPM_BASE_URL = 'https://api.getsong.co';

export interface BPMResult {
    trackId: string;           // Spotify track ID (for reference)
    bpm: number | null;        // BPM if found
    found: boolean;            // Whether we found a match
    songTitle?: string;        // Title from database
    artist?: string;           // Artist from database
    key?: string;              // Musical key (if available)
}

// Cache to avoid repeated API calls
const bpmCache = new Map<string, BPMResult>();

/**
 * Clean track/artist name for better matching
 */
const cleanName = (name: string): string => {
    return name
        .toLowerCase()
        .replace(/\(feat\..*?\)/gi, '')      // Remove feat sections
        .replace(/\[.*?\]/g, '')              // Remove brackets
        .replace(/\(.*?remix.*?\)/gi, '')     // Remove remix tags
        .replace(/\(.*?version.*?\)/gi, '')   // Remove version tags
        .replace(/[^\w\s]/g, '')              // Remove special chars
        .trim();
};

export const GetSongBPMService = {
    /**
     * Check if API key is configured
     */
    isConfigured: (): boolean => {
        // Type assertion to avoid TS narrowing issue
        return (GETSONGBPM_API_KEY as string) !== 'YOUR_API_KEY_HERE' &&
            (GETSONGBPM_API_KEY as string).length > 0;
    },

    /**
     * Look up BPM for a single track
     */
    lookupBPM: async (
        trackName: string,
        artistName: string,
        spotifyTrackId?: string
    ): Promise<BPMResult> => {
        // Check cache first
        const cacheKey = `${artistName}-${trackName}`.toLowerCase();
        if (bpmCache.has(cacheKey)) {
            return bpmCache.get(cacheKey)!;
        }

        if (!GetSongBPMService.isConfigured()) {
            console.log('⚠️ GetSongBPM API key not configured');
            return {
                trackId: spotifyTrackId || '',
                bpm: null,
                found: false,
            };
        }

        try {
            // Clean names for better matching
            const cleanedTrack = cleanName(trackName);
            const cleanedArtist = cleanName(artistName);

            // Search by both artist and song
            const url = `${GETSONGBPM_BASE_URL}/search/?api_key=${GETSONGBPM_API_KEY}&type=both&lookup=song:${encodeURIComponent(cleanedTrack)}%20artist:${encodeURIComponent(cleanedArtist)}`;

            const response = await fetch(url);

            if (!response.ok) {
                console.log(`GetSongBPM error: ${response.status}`);
                return {
                    trackId: spotifyTrackId || '',
                    bpm: null,
                    found: false,
                };
            }

            const data = await response.json();

            if (data.search && data.search.length > 0) {
                const song = data.search[0];
                const result: BPMResult = {
                    trackId: spotifyTrackId || '',
                    bpm: song.tempo ? parseInt(song.tempo) : null,
                    found: true,
                    songTitle: song.title,
                    artist: song.artist?.name,
                    key: song.key_of,
                };
                bpmCache.set(cacheKey, result);
                return result;
            }

            // Not found
            const notFound: BPMResult = {
                trackId: spotifyTrackId || '',
                bpm: null,
                found: false,
            };
            bpmCache.set(cacheKey, notFound);
            return notFound;

        } catch (e) {
            console.log('Error looking up BPM:', e);
            return {
                trackId: spotifyTrackId || '',
                bpm: null,
                found: false,
            };
        }
    },

    /**
     * Look up BPM for multiple tracks (with rate limiting)
     */
    lookupBPMBatch: async (
        tracks: Array<{ id: string; name: string; artist: string }>
    ): Promise<Map<string, BPMResult>> => {
        const results = new Map<string, BPMResult>();

        console.log(`🎵 Looking up BPM for ${tracks.length} tracks...`);

        for (const track of tracks) {
            const result = await GetSongBPMService.lookupBPM(
                track.name,
                track.artist,
                track.id
            );
            results.set(track.id, result);

            // Small delay to respect rate limits
            await new Promise(resolve => setTimeout(resolve, 50));
        }

        const found = [...results.values()].filter(r => r.found).length;
        console.log(`✓ Found BPM for ${found}/${tracks.length} tracks`);

        return results;
    },

    /**
     * Estimate BPM based on genre if lookup fails
     * (Fallback when API doesn't have the song)
     */
    estimateBPMByGenre: (genre: string): number => {
        const genreBPM: Record<string, number> = {
            'pop': 120,
            'dance': 128,
            'edm': 128,
            'electronic': 130,
            'house': 125,
            'techno': 135,
            'hip-hop': 95,
            'rap': 90,
            'r&b': 100,
            'rock': 120,
            'indie': 115,
            'metal': 140,
            'punk': 150,
            'jazz': 100,
            'classical': 80,
            'ambient': 70,
            'chill': 90,
        };

        const lowerGenre = genre.toLowerCase();
        for (const [key, bpm] of Object.entries(genreBPM)) {
            if (lowerGenre.includes(key)) {
                return bpm;
            }
        }
        return 120; // Default fallback
    },

    /**
     * Clear the BPM cache
     */
    clearCache: () => {
        bpmCache.clear();
    },

    /**
     * Get cache stats
     */
    getCacheStats: () => {
        return {
            size: bpmCache.size,
            hits: [...bpmCache.values()].filter(r => r.found).length,
        };
    },
};
