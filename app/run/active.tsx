import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, TouchableOpacity, Image, Platform, ScrollView, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useRun } from '@/context/RunContext';
import { usePlayer, IntensityLevel } from '@/context/PlayerContext';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { WORKOUT_PRESETS, WorkoutEngine } from '@/services/WorkoutEngine';
import { WorkoutPhase } from '@/types/workout';
import * as Location from 'expo-location';
import { Card } from '@/components/Card';
import { HeartRateDisplay } from '@/components/HeartRateDisplay';
import { WorkoutPlaylistCompact } from '@/components/WorkoutPlaylist';
import { HeartRateService, HeartRateData, HeartRateDevice } from '@/services/HeartRateService';
import { PlaylistGenerator, PlaylistTrack, GeneratedPlaylist } from '@/services/PlaylistGenerator';

interface LocationPoint {
    latitude: number;
    longitude: number;
}

// Safely import MapView - will fail gracefully if not available
let MapView: any = null;
let Marker: any = null;
let Polyline: any = null;
let PROVIDER_GOOGLE: any = null;

try {
    const Maps = require('react-native-maps');
    MapView = Maps.default;
    Marker = Maps.Marker;
    Polyline = Maps.Polyline;
    PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
} catch (e) {
    console.log('react-native-maps not available - needs new build');
}

export default function ActiveRunScreen() {
    const backgroundColor = '#0A0A0A';
    const router = useRouter();
    const params = useLocalSearchParams();
    const { isRunning, isPaused, elapsedTime, distance, startRun, pauseRun, resumeRun, stopRun } = useRun();
    const { setIntensity, intensity, currentTrack, isPlaying, togglePlayPause, next } = usePlayer();
    const mapRef = useRef<any>(null);

    // Get workout preset if provided
    const workoutId = typeof params.workout === 'string' ? params.workout : null;
    const preset = workoutId ? WORKOUT_PRESETS[workoutId] : null;

    // Phase tracking
    const [currentPhase, setCurrentPhase] = useState<WorkoutPhase | null>(null);
    const [phaseTimeRemaining, setPhaseTimeRemaining] = useState(0);
    const [previousPhaseId, setPreviousPhaseId] = useState<string | null>(null);

    // GPS tracking
    const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(null);
    const [routeCoordinates, setRouteCoordinates] = useState<LocationPoint[]>([]);
    const [locationPermission, setLocationPermission] = useState<boolean>(false);
    const [mapError, setMapError] = useState<boolean>(false);

    // Heart Rate tracking
    const [currentHR, setCurrentHR] = useState<number | null>(null);
    const [hrDevice, setHRDevice] = useState<HeartRateDevice | null>(null);
    const [isHRConnected, setIsHRConnected] = useState(false);
    const hrReadings = useRef<HeartRateData[]>([]);

    // Playlist
    const [workoutPlaylist, setWorkoutPlaylist] = useState<GeneratedPlaylist | null>(null);
    const [isLoadingPlaylist, setIsLoadingPlaylist] = useState(false);

    // Generate playlist when workout starts
    useEffect(() => {
        if (preset && !workoutPlaylist && !isLoadingPlaylist) {
            setIsLoadingPlaylist(true);
            PlaylistGenerator.generateForWorkout(preset, 2)
                .then(playlist => {
                    setWorkoutPlaylist(playlist);
                    console.log(`🎵 Playlist ready: ${playlist.tracks.length} tracks`);
                })
                .catch(e => console.log('Playlist generation error:', e))
                .finally(() => setIsLoadingPlaylist(false));
        }
    }, [preset]);

    // Handle HR device connection
    const handleConnectHR = async () => {
        const devices: HeartRateDevice[] = [];

        Alert.alert(
            'Connect Heart Rate Monitor',
            'Searching for nearby heart rate devices...',
            [{ text: 'Cancel', style: 'cancel' }]
        );

        await HeartRateService.scanForDevices((device) => {
            devices.push(device);
        }, 5000);

        if (devices.length === 0) {
            Alert.alert('No Devices Found', 'Make sure your heart rate monitor is on and nearby.');
            return;
        }

        // Show device picker
        Alert.alert(
            'Select Device',
            'Choose a heart rate monitor to connect:',
            devices.map(device => ({
                text: device.name,
                onPress: async () => {
                    const connected = await HeartRateService.connectToDevice(device.id);
                    if (connected) {
                        setHRDevice(device);
                        setIsHRConnected(true);

                        // Start monitoring
                        await HeartRateService.startMonitoring((data) => {
                            setCurrentHR(data.heartRate);
                            hrReadings.current.push(data);
                        });
                    } else {
                        Alert.alert('Connection Failed', 'Could not connect to the device.');
                    }
                },
            }))
        );
    };

    // Cleanup HR connection on unmount
    useEffect(() => {
        return () => {
            HeartRateService.stopMonitoring();
        };
    }, []);

    // Request location permission
    useEffect(() => {
        (async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                    setLocationPermission(true);
                    const location = await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.High,
                    });
                    const initialPoint = {
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                    };
                    setCurrentLocation(initialPoint);
                    setRouteCoordinates([initialPoint]);
                }
            } catch (e) {
                console.log('Location error:', e);
            }
        })();
    }, []);

    // Watch position while running
    useEffect(() => {
        let subscription: Location.LocationSubscription | null = null;

        if (locationPermission && isRunning && !isPaused) {
            (async () => {
                try {
                    subscription = await Location.watchPositionAsync(
                        {
                            accuracy: Location.Accuracy.High,
                            timeInterval: 2000,
                            distanceInterval: 5,
                        },
                        (location) => {
                            const newPoint = {
                                latitude: location.coords.latitude,
                                longitude: location.coords.longitude,
                            };
                            setCurrentLocation(newPoint);
                            setRouteCoordinates(prev => [...prev, newPoint]);
                        }
                    );
                } catch (e) {
                    console.log('Watch position error:', e);
                }
            })();
        }

        return () => {
            subscription?.remove();
        };
    }, [locationPermission, isRunning, isPaused]);

    // Update current phase based on elapsed time
    useEffect(() => {
        if (preset && isRunning && !isPaused) {
            const result = WorkoutEngine.getCurrentPhase(preset, elapsedTime);
            if (result) {
                setCurrentPhase(result.phase);
                setPhaseTimeRemaining(result.phaseTimeRemaining);
                if (previousPhaseId && result.phase.id !== previousPhaseId) {
                    console.log(`🎯 Phase changed: ${previousPhaseId} → ${result.phase.id}`);
                }
                setPreviousPhaseId(result.phase.id);
            } else {
                setCurrentPhase(null);
            }
        }
    }, [elapsedTime, preset, isRunning, isPaused]);

    const formatTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) {
            return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
        }
        return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const pace = distance > 0 ? (elapsedTime / 60) / (distance / 1000) : 0;
    const formatPace = (p: number) => {
        if (!isFinite(p) || isNaN(p)) return "--'--\"";
        const mins = Math.floor(p);
        const secs = Math.round((p - mins) * 60);
        return `${mins}'${secs < 10 ? '0' : ''}${secs}"`;
    };

    const handleStop = () => {
        stopRun();
        router.replace('/run/summary');
    };

    useEffect(() => {
        if (!isRunning && elapsedTime === 0) {
            startRun();
        }
    }, []);

    const workoutProgress = preset ? WorkoutEngine.getProgress(preset, elapsedTime) : 0;

    // Render map or placeholder
    const renderMap = () => {
        // If MapView isn't available or errored, show placeholder
        if (!MapView || mapError) {
            return (
                <View style={styles.mapPlaceholder}>
                    <IconSymbol name="map" size={40} color="#8B5CF6" />
                    <ThemedText style={styles.mapPlaceholderTitle}>GPS Tracking Active</ThemedText>
                    <ThemedText style={styles.mapPlaceholderText}>
                        {!MapView
                            ? 'Map requires new development build'
                            : locationPermission
                                ? `Tracking: ${routeCoordinates.length} points`
                                : 'Location permission required'}
                    </ThemedText>
                    {currentLocation && (
                        <ThemedText style={styles.coordsText}>
                            {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}
                        </ThemedText>
                    )}
                </View>
            );
        }

        // Try to render map, catch errors
        try {
            return (
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                    initialRegion={currentLocation ? {
                        latitude: currentLocation.latitude,
                        longitude: currentLocation.longitude,
                        latitudeDelta: 0.005,
                        longitudeDelta: 0.005,
                    } : undefined}
                    showsUserLocation={true}
                    showsMyLocationButton={false}
                    customMapStyle={darkMapStyle}
                    onError={() => setMapError(true)}
                >
                    {routeCoordinates.length > 1 && Polyline && (
                        <Polyline
                            coordinates={routeCoordinates}
                            strokeColor="#8B5CF6"
                            strokeWidth={4}
                        />
                    )}
                    {routeCoordinates.length > 0 && Marker && (
                        <Marker coordinate={routeCoordinates[0]} title="Start">
                            <View style={styles.startMarker}>
                                <IconSymbol name="play.fill" size={12} color="#fff" />
                            </View>
                        </Marker>
                    )}
                </MapView>
            );
        } catch (e) {
            setMapError(true);
            return null;
        }
    };

    return (
        <View style={[styles.container, { backgroundColor }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.minimizeBtn}>
                    <IconSymbol name="chevron.down" size={24} color="#fff" />
                </TouchableOpacity>
                <ThemedText type="subtitle" style={styles.headerTitle}>
                    {preset ? preset.name.toUpperCase() : 'FREE RUN'}
                </ThemedText>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView
                style={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                {/* Timer Card - Made bigger */}
                <Card style={styles.timerCard}>
                    <ThemedText style={styles.timerText}>{formatTime(elapsedTime)}</ThemedText>
                    <ThemedText style={styles.timerLabel}>DURATION</ThemedText>

                    {/* Stats Row inside timer card */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <ThemedText style={styles.statValue}>{(distance / 1000).toFixed(2)}</ThemedText>
                            <ThemedText style={styles.statLabel}>KM</ThemedText>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <ThemedText style={styles.statValue}>{formatPace(pace)}</ThemedText>
                            <ThemedText style={styles.statLabel}>PACE</ThemedText>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <ThemedText style={styles.statValue}>{Math.round(distance * 0.06)}</ThemedText>
                            <ThemedText style={styles.statLabel}>KCAL</ThemedText>
                        </View>
                    </View>
                </Card>

                {/* Heart Rate Display */}
                <HeartRateDisplay
                    currentHR={currentHR}
                    targetBPM={currentPhase?.targetBPM || null}
                    isConnected={isHRConnected}
                    deviceName={hrDevice?.name}
                    onPressConnect={handleConnectHR}
                />

                {/* Workout Playlist */}
                {workoutPlaylist && workoutPlaylist.tracks.length > 0 && (
                    <WorkoutPlaylistCompact
                        tracks={workoutPlaylist.tracks}
                        currentTrackId={currentTrack?.id}
                    />
                )}

                {/* Phase Banner (if workout preset) */}
                {currentPhase && (
                    <View style={[styles.phaseBanner, { backgroundColor: currentPhase.color + '22', borderColor: currentPhase.color }]}>
                        <View style={styles.phaseInfo}>
                            <ThemedText style={[styles.phaseName, { color: currentPhase.color }]}>
                                {currentPhase.name}
                            </ThemedText>
                            <ThemedText style={styles.phaseInstruction}>
                                {currentPhase.instruction}
                            </ThemedText>
                        </View>
                        <View style={styles.phaseTarget}>
                            <ThemedText style={styles.targetBPM}>
                                {currentPhase.targetBPM.min}-{currentPhase.targetBPM.max}
                            </ThemedText>
                            <ThemedText style={styles.targetLabel}>BPM</ThemedText>
                        </View>
                    </View>
                )}

                {/* Progress Bar (if workout preset) */}
                {preset && (
                    <View style={styles.progressContainer}>
                        <View style={styles.progressHeader}>
                            <ThemedText style={styles.progressLabel}>WORKOUT PROGRESS</ThemedText>
                            <ThemedText style={styles.progressPercent}>{Math.round(workoutProgress)}%</ThemedText>
                        </View>
                        <View style={styles.progressBackground}>
                            <View style={[styles.progressFill, { width: `${workoutProgress}%` }]} />
                        </View>
                        <ThemedText style={styles.progressText}>
                            {formatTime(Math.max(0, preset.totalDurationSeconds - elapsedTime))} remaining
                        </ThemedText>
                    </View>
                )}

                {/* Now Playing Card */}
                {currentTrack && (
                    <Card style={[
                        styles.nowPlayingCard,
                        currentPhase && { borderLeftWidth: 4, borderLeftColor: currentPhase.color }
                    ]}>
                        {/* BPM Indicator Badge */}
                        {currentPhase && (
                            <View style={[styles.bpmIndicator, { backgroundColor: currentPhase.color }]}>
                                <ThemedText style={styles.bpmIndicatorText}>
                                    {currentPhase.targetBPM.min}-{currentPhase.targetBPM.max}
                                </ThemedText>
                            </View>
                        )}
                        <Image
                            source={{ uri: currentTrack.album?.images[0]?.url }}
                            style={styles.trackArt}
                        />
                        <View style={styles.trackInfoContainer}>
                            <ThemedText style={styles.trackName} numberOfLines={1}>
                                {currentTrack.name}
                            </ThemedText>
                            <ThemedText style={styles.trackArtist} numberOfLines={1}>
                                {currentTrack.artists[0]?.name}
                            </ThemedText>
                        </View>
                        <TouchableOpacity onPress={togglePlayPause} style={styles.musicBtn}>
                            <IconSymbol
                                name={isPlaying ? "pause.fill" : "play.fill"}
                                size={20}
                                color="#fff"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={next} style={styles.musicBtn}>
                            <IconSymbol name="forward.fill" size={18} color="#fff" />
                        </TouchableOpacity>
                    </Card>
                )}

                {/* GPS Map */}
                <View style={styles.mapContainer}>
                    {renderMap()}
                </View>
            </ScrollView>

            {/* Fixed Run Controls at bottom */}
            <View style={styles.controlsContainer}>
                <View style={styles.controls}>
                    {isPaused ? (
                        <TouchableOpacity
                            style={[styles.controlBtn, styles.resumeBtn]}
                            onPress={resumeRun}
                        >
                            <IconSymbol name="play.fill" size={28} color="#fff" />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            style={[styles.controlBtn, styles.pauseBtn]}
                            onPress={pauseRun}
                        >
                            <IconSymbol name="pause.fill" size={28} color="#000" />
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={[styles.controlBtn, styles.stopBtn]}
                        onPress={handleStop}
                    >
                        <View style={styles.stopIcon} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

// Dark mode map style
const darkMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 12,
    },
    minimizeBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1A1A1A',
        borderRadius: 22,
    },
    headerTitle: {
        fontSize: 14,
        letterSpacing: 2,
        color: '#A0A0A0',
    },
    scrollContent: {
        flex: 1,
        paddingHorizontal: 16,
    },
    timerCard: {
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center', // This centers children vertically
        marginBottom: 16,
        paddingVertical: 32,   // <- extra vertical padding so text isn't clipped
        minHeight: 220,        // <- ensure card is tall enough for large text
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
    },
    timerText: {
        fontSize: 64,
        fontWeight: '200',
        fontVariant: ['tabular-nums'],
        color: '#fff',
        letterSpacing: 2,
        textAlign: 'center', // Centers text horizontally within the text element
        // remove external margins so vertical centering works reliably
        marginTop: 0,
        marginBottom: 0,
        lineHeight: 80, // <- larger lineHeight prevents clipping of ascenders/descenders



    },
    timerLabel: {
        fontSize: 11,
        color: '#666',
        letterSpacing: 3,
        marginTop: 20,
        marginBottom: 10,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        borderTopWidth: 1,
        borderTopColor: '#333',
        paddingTop: 20,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 24,
        fontWeight: '600',
        color: '#fff',
    },
    statLabel: {
        fontSize: 10,
        color: '#666',
        letterSpacing: 1,
        marginTop: 4,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#333',
    },
    phaseBanner: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
    },
    phaseInfo: {
        flex: 1,
    },
    phaseName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    phaseInstruction: {
        fontSize: 13,
        color: '#A0A0A0',
    },
    phaseTarget: {
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.4)',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
    },
    targetBPM: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#8B5CF6',
    },
    targetLabel: {
        fontSize: 10,
        color: '#666',
        marginTop: 2,
    },
    progressContainer: {
        marginBottom: 16,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    progressLabel: {
        fontSize: 10,
        color: '#666',
        letterSpacing: 1,
    },
    progressPercent: {
        fontSize: 12,
        color: '#8B5CF6',
        fontWeight: '600',
    },
    progressBackground: {
        height: 6,
        backgroundColor: '#2A2A2A',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#8B5CF6',
        borderRadius: 3,
    },
    progressText: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        marginTop: 8,
    },
    nowPlayingCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        marginBottom: 16,
        backgroundColor: '#1A1A1A',
        position: 'relative',
        overflow: 'hidden',
    },
    bpmIndicator: {
        position: 'absolute',
        top: 0,
        right: 0,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderBottomLeftRadius: 8,
    },
    bpmIndicatorText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#000',
    },
    trackArt: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: '#333',
    },
    trackInfoContainer: {
        flex: 1,
        marginLeft: 12,
    },
    trackName: {
        fontWeight: '600',
        fontSize: 14,
    },
    trackArtist: {
        fontSize: 12,
        color: '#A0A0A0',
        marginTop: 2,
    },
    musicBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapContainer: {
        height: 180,
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
    },
    map: {
        flex: 1,
    },
    mapPlaceholder: {
        flex: 1,
        backgroundColor: '#1A1A1A',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    mapPlaceholderTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 12,
    },
    mapPlaceholderText: {
        color: '#666',
        marginTop: 4,
        fontSize: 13,
        textAlign: 'center',
    },
    coordsText: {
        color: '#8B5CF6',
        fontSize: 12,
        marginTop: 8,
        fontVariant: ['tabular-nums'],
    },
    startMarker: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#22C55E',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },
    controlsContainer: {
        backgroundColor: '#0A0A0A',
        paddingTop: 12,
        paddingBottom: 32,
        paddingHorizontal: 16,
        borderTopWidth: 1,
        borderTopColor: '#1A1A1A',
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
    },
    controlBtn: {
        width: 72,
        height: 72,
        borderRadius: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pauseBtn: {
        backgroundColor: '#EAB308',
    },
    resumeBtn: {
        backgroundColor: '#22C55E',
    },
    stopBtn: {
        backgroundColor: '#EF4444',
    },
    stopIcon: {
        width: 22,
        height: 22,
        backgroundColor: '#fff',
        borderRadius: 4,
    },
});
