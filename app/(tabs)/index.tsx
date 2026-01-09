import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, View, Image, TouchableOpacity, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { usePlayer } from '@/context/PlayerContext';
import { useRouter } from 'expo-router';
import { StorageService } from '@/services/StorageService';
import { MarqueeText } from '@/components/MarqueeText';
import { WorkoutCard } from '@/components/WorkoutCard';
import { PremiumRequiredModal } from '@/components/PremiumRequiredModal';
import { WORKOUT_PRESETS, CUSTOM_WORKOUTS, WorkoutEngine } from '@/services/WorkoutEngine';
import { Skeleton, CardSkeleton, WorkoutCardSkeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';

export default function HomeScreen() {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const router = useRouter();

  const {
    token,
    isPlaying,
    currentTrack,
    authenticate,
    togglePlayPause,
    next,
    previous,
    topArtists,
    userAvatar,
    isCurrentTrackLiked,
    toggleLike,
    playArtist,
    runStats,
    userName,
    progressMs,
    durationMs,
    isPremium,
    showPremiumModal,
    setShowPremiumModal,
  } = usePlayer();

  // Helper to handle button presses with logging
  const handleTogglePlayPause = () => {
    console.log('🎵 Home: Play/Pause button pressed');
    togglePlayPause();
  };

  const handleNext = () => {
    console.log('⏭️ Home: Next button pressed');
    next();
  };

  const handlePrevious = () => {
    console.log('⏮️ Home: Previous button pressed');
    previous();
  };

  const handleToggleLike = () => {
    console.log('❤️ Home: Like button pressed');
    toggleLike();
  };

  const [isMounted, setIsMounted] = React.useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (isMounted) {
      checkOnboarding();
    }
  }, [isMounted]);

  const checkOnboarding = async () => {
    const settings = await StorageService.getSettings();
    if (!settings || !settings.seed_genres) {
      // Use a longer delay to ensure navigation is ready
      setTimeout(() => {
        try {
          router.push('/onboarding');
        } catch (e) {
          console.log('Navigation not ready yet');
        }
      }, 500);
    }
  };

  // Workout categories with images and metadata
  const tempoWorkouts = [
    {
      ...WORKOUT_PRESETS['endurance-builder'],
      image: require('@/assets/images/relaxing-jog.png'),
    },
    {
      ...WORKOUT_PRESETS['recovery-run'],
      image: require('@/assets/images/cardio-workout.png'),
    },
    {
      ...WORKOUT_PRESETS['tempo-trainer'],
      image: require('@/assets/images/keeping-pace.png'),
    },
    {
      ...WORKOUT_PRESETS['hiit-intervals'],
      image: require('@/assets/images/upbeat-run.png'),
    },
  ];

  const customWorkouts = [
    {
      id: 'run-exercises',
      name: 'Run + Exercises',
      type: 'custom' as const,
      image: require('@/assets/images/run-exercises.png'),
    },
    {
      id: 'favourite-songs',
      name: 'Favourite Songs',
      type: 'favorite' as const,
      image: require('@/assets/images/favourite-songs.png'),
    },
  ];

  // Format distance for display
  const formatDistance = (meters: number) => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  // Format steps with commas
  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  // Format milliseconds to mm:ss
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage for steps (goal: 10000 steps)
  const stepsGoal = 10000;
  const stepsProgress = Math.min(100, Math.round((runStats.todaySteps / stepsGoal) * 100));

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <ThemedText type="title" style={styles.greeting}>
            {userName ? `Hey, ${userName.split(' ')[0]}!` : 'Have a nice day!'}
          </ThemedText>
        </View>
        <Image
          source={userAvatar ? { uri: userAvatar } : require('@/assets/images/avatar.jpg')}
          style={styles.avatarImage}
        />
      </View>

      {/* Now Playing Card - Modern Spotify-like Design */}
      {token && currentTrack ? (
        <Card style={styles.nowPlayingCard}>
          {/* Album Art and Song Info */}
          <View style={styles.nowPlayingTop}>
            <Image
              source={{ uri: currentTrack.album?.images[0]?.url }}
              style={styles.albumArtLarge}
            />
            <View style={styles.nowPlayingInfo}>
              <MarqueeText
                text={currentTrack.name}
                style={styles.trackNameLarge}
              />
              <ThemedText style={styles.artistNameNowPlaying} numberOfLines={1}>
                {currentTrack.artists?.map((a: any) => a.name).join(', ')}
              </ThemedText>
            </View>
            {/* Like Button */}
            <Pressable
              style={({ pressed }) => [styles.likeButton, pressed && styles.buttonPressed]}
              onPress={handleToggleLike}
            >
              <IconSymbol
                name={isCurrentTrackLiked ? "heart.fill" : "heart"}
                size={26}
                color={isCurrentTrackLiked ? "#1DB954" : "#FFFFFF"}
              />
            </Pressable>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${durationMs > 0 ? (progressMs / durationMs) * 100 : 0}%` }
                ]}
              />
            </View>
            <View style={styles.timeLabels}>
              <ThemedText style={styles.timeText}>
                {formatTime(progressMs)}
              </ThemedText>
              <ThemedText style={styles.timeText}>
                {formatTime(durationMs)}
              </ThemedText>
            </View>
          </View>

          {/* Playback Controls */}
          <View style={styles.controlsRow}>
            <Pressable
              style={({ pressed }) => [styles.controlButton, pressed && styles.buttonPressed]}
              onPress={handlePrevious}
            >
              <IconSymbol name="chevron.left" size={28} color="#FFFFFF" />
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.mainPlayButton, pressed && styles.playButtonPressed]}
              onPress={handleTogglePlayPause}
            >
              <IconSymbol
                name={isPlaying ? "pause.fill" : "play.fill"}
                size={32}
                color="#000000"
              />
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.controlButton, pressed && styles.buttonPressed]}
              onPress={handleNext}
            >
              <IconSymbol name="chevron.right" size={28} color="#FFFFFF" />
            </Pressable>
          </View>
        </Card>
      ) : !token ? (
        <Card style={styles.spotifyCard}>
          <ThemedText type="defaultSemiBold" style={styles.spotifyTitle}>
            Connect to Spotify
          </ThemedText>
          <ThemedText style={styles.spotifySubtitle}>
            Login to play music synced to your run and see personalized recommendations.
          </ThemedText>
          <Button
            title="Login with Spotify"
            onPress={authenticate}
            style={styles.spotifyButton}
            textColor="#000000"
          />
        </Card>
      ) : null}

      {/* Tempo-Based Workouts */}
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Tempo Workouts
      </ThemedText>
      <View style={styles.grid}>
        {tempoWorkouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            title={workout.name}
            image={workout.image}
            type="tempo"
            bpmRange={workout.averageBPM}
            difficulty={workout.difficulty}
            duration={WorkoutEngine.formatDuration(workout.totalDurationSeconds)}
            onPress={() => {
              if (!isPremium) {
                setShowPremiumModal(true);
              } else {
                router.push(`/workout/${workout.id}` as any);
              }
            }}
          />
        ))}
      </View>

      {/* Custom Workouts */}
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        More Workouts
      </ThemedText>
      <View style={styles.grid}>
        {customWorkouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            title={workout.name}
            image={workout.image}
            type={workout.type}
            onPress={() => {
              // Navigate based on workout type
              if (workout.id === 'favourite-songs') {
                router.push('/workout/favourite-songs');
              } else {
                router.push(`/workout/${workout.id}` as any);
              }
            }}
          />
        ))}
      </View>

      {/* Premium Required Modal */}
      <PremiumRequiredModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        onContinueLimited={() => setShowPremiumModal(false)}
      />

      {/* Play by Artist Section - Show loading or content */}
      {token && (
        <>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Your Top Artists
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.artistList}
            contentContainerStyle={styles.artistListContent}
          >
            {topArtists.length > 0 ? (
              topArtists.map((artist, index) => (
                <TouchableOpacity
                  key={artist.id || index}
                  style={styles.artistItem}
                  activeOpacity={0.7}
                  onPress={() => playArtist(artist.id)}
                >
                  <Image
                    source={artist.images && artist.images.length > 0
                      ? { uri: artist.images[0].url }
                      : require('@/assets/images/artist-john.jpg')}
                    style={styles.artistAvatar}
                  />
                  <ThemedText style={styles.artistName} numberOfLines={2}>
                    {artist.name}
                  </ThemedText>
                </TouchableOpacity>
              ))
            ) : (
              // Loading skeletons
              Array.from({ length: 5 }).map((_, index) => (
                <View key={`skeleton-${index}`} style={styles.artistItem}>
                  <Skeleton width={80} height={80} borderRadius={40} />
                  <View style={{ marginTop: 8 }}>
                    <Skeleton width={60} height={12} />
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </>
      )}

      {/* Statistics Section */}
      <View style={styles.sectionHeader}>
        <ThemedText type="subtitle">Statistics</ThemedText>
        <TouchableOpacity style={styles.seeMoreButton} onPress={() => router.push('/(tabs)/analytics')}>
          <IconSymbol name="arrow.right" size={16} color="#A0A0A0" />
          <ThemedText style={styles.seeMoreText}>see more</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Daily Steps Card */}
      <Card style={styles.statsCard}>
        <View style={styles.statsCardHeader}>
          <ThemedText type="defaultSemiBold" style={styles.statsCardTitle}>
            Daily Steps
          </ThemedText>
          <TouchableOpacity>
            <IconSymbol name="ellipsis" size={20} color={textColor} />
          </TouchableOpacity>
        </View>

        <View style={styles.gaugeContainer}>
          <View style={styles.gaugeWrapper}>
            {/* Semi-circular progress gauge */}
            <View style={styles.gaugeOuter}>
              <View style={[styles.gaugeProgress, { transform: [{ rotate: `${-180 + (stepsProgress * 1.8)}deg` }] }]} />
              <View style={styles.gaugeInner}>
                <View style={styles.gaugeCenter}>
                  <ThemedText style={styles.gaugeLabel}>Progress</ThemedText>
                  <ThemedText type="title" style={styles.gaugeValue}>
                    {formatNumber(runStats.todaySteps)}/{formatNumber(stepsGoal)}
                  </ThemedText>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#8B5CF6' }]} />
            <ThemedText style={styles.legendLabel}>Completed</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.legendValue}>{stepsProgress}%</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#E0E0E0' }]} />
            <ThemedText style={styles.legendLabel}>Remaining</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.legendValue}>{100 - stepsProgress}%</ThemedText>
          </View>
        </View>
      </Card>

      {/* Additional Stats Cards */}
      <View style={styles.additionalStatsRow}>
        <Card style={styles.smallStatCard}>
          <ThemedText type="defaultSemiBold" style={styles.smallStatTitle}>
            Total Distance
          </ThemedText>
          <View style={styles.circularProgress}>
            <IconSymbol name="figure.run" size={28} color="#8B5CF6" />
          </View>
          <ThemedText type="defaultSemiBold" style={styles.smallStatValue}>
            {formatDistance(runStats.totalDistance)}
          </ThemedText>
          <ThemedText style={styles.smallStatSubtitle}>
            {runStats.totalRuns} runs
          </ThemedText>
        </Card>

        <Card style={styles.smallStatCard}>
          <ThemedText type="defaultSemiBold" style={styles.smallStatTitle}>
            Calories Burned
          </ThemedText>
          <View style={styles.circularProgress}>
            <IconSymbol name="flame.fill" size={28} color="#FF6B6B" />
          </View>
          <ThemedText type="defaultSemiBold" style={styles.smallStatValue}>
            {formatNumber(runStats.totalCalories)} kcal
          </ThemedText>
          <ThemedText style={styles.smallStatSubtitle}>
            Total burned
          </ThemedText>
        </Card>
      </View>

      {/* Bottom spacing for tab bar */}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '600',
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  nowPlayingCard: {
    backgroundColor: '#8B5CF6',
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
  },
  spotifyCard: {
    backgroundColor: '#1DB954',
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
  },
  spotifyTitle: {
    color: '#FFFFFF',
    marginBottom: 8,
    fontSize: 18,
  },
  spotifySubtitle: {
    color: '#E0E0E0',
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 18,
  },
  spotifyButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  nowPlayingLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
    opacity: 0.8,
  },
  trackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  albumArt: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  trackDetails: {
    flex: 1,
    marginLeft: 12,
  },
  trackName: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 4,
  },
  artistNameSmall: {
    color: '#E0E0E0',
    fontSize: 13,
  },
  playControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    padding: 6,
  },
  playButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 8,
  },
  // Modern Now Playing Card Styles
  nowPlayingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  albumArtLarge: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  nowPlayingInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  trackNameLarge: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  artistNameNowPlaying: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    marginTop: 4,
  },
  likeButton: {
    padding: 8,
  },
  buttonPressed: {
    opacity: 0.6,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  timeText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  controlButton: {
    padding: 12,
  },
  mainPlayButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 14,
  },
  playButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  categoryCardWrapper: {
    width: '48%',
    marginBottom: 16,
  },
  categoryCard: {
    height: 100,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 12,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sectionTitle: {
    marginBottom: 16,
    fontSize: 20,
    fontWeight: '600',
  },
  artistList: {
    marginBottom: 32,
  },
  artistListContent: {
    paddingRight: 20,
  },
  artistItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  artistAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  artistName: {
    color: '#E0E0E0',
    fontSize: 12,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeMoreText: {
    color: '#A0A0A0',
    fontSize: 13,
  },
  statsCard: {
    padding: 20,
    marginBottom: 16,
    borderRadius: 16,
  },
  statsCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  statsCardTitle: {
    fontSize: 16,
  },
  gaugeContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  gaugeWrapper: {
    width: 200,
    height: 100,
    position: 'relative',
  },
  gaugeOuter: {
    width: 200,
    height: 100,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    backgroundColor: '#E0E0E0',
    overflow: 'hidden',
    position: 'relative',
  },
  gaugeProgress: {
    position: 'absolute',
    width: 200,
    height: 100,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    backgroundColor: '#8B5CF6',
    transformOrigin: 'center bottom',
  },
  gaugeInner: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    width: 160,
    height: 80,
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
    backgroundColor: '#2A2A2A',
  },
  gaugeCenter: {
    alignItems: 'center',
    paddingTop: 20,
  },
  gaugeLabel: {
    fontSize: 11,
    color: '#A0A0A0',
    marginBottom: 4,
  },
  gaugeValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  statsLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  legendValue: {
    fontSize: 14,
  },
  additionalStatsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  smallStatCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  smallStatTitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  circularProgress: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  smallStatValue: {
    fontSize: 16,
    marginBottom: 4,
  },
  smallStatSubtitle: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  bottomSpacer: {
    height: 100,
  },
});