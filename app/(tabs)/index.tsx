import React, { useEffect } from 'react';
import { StyleSheet, ScrollView, View, Image, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { usePlayer } from '@/context/PlayerContext';
import { useRouter } from 'expo-router';
import { StorageService } from '@/services/StorageService';

export default function HomeScreen() {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const cardColor = useThemeColor({ light: '#F5F5F5', dark: '#2A2A2A' }, 'card');
  const router = useRouter();
  const { token, isPlaying, currentTrack, authenticate, play, pause, topArtists, userAvatar } = usePlayer();

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    const settings = await StorageService.getSettings();
    if (!settings || !settings.seed_genres) {
      setTimeout(() => router.push('/onboarding'), 100);
    }
  };

  const categories = [
    { title: 'Relaxing Jog', image: require('@/assets/images/relaxing-jog.jpg') },
    { title: 'Cardio Workout', image: require('@/assets/images/cardio-workout.jpg') },
    { title: 'Keeping Pace', image: require('@/assets/images/keeping-pace.jpg') },
    { title: 'Upbeat Run', image: require('@/assets/images/upbeat-run.jpg') },
    { title: 'Run + exercises', image: require('@/assets/images/run-exercises.jpg') },
    { title: 'Favourite Songs', image: require('@/assets/images/favourite-songs.jpg') },
  ];

  const fallbackArtists = [
    { name: 'John Edwards', image: require('@/assets/images/artist-john.jpg') },
    { name: 'Jennifer Scott', image: require('@/assets/images/artist-jennifer.jpg') },
    { name: 'Ashley Adams', image: require('@/assets/images/artist-ashley.jpg') },
    { name: 'Olivia Martin', image: require('@/assets/images/artist-olivia.jpg') },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <ThemedText type="title" style={styles.greeting}>
            Have a nice day!
          </ThemedText>
        </View>
        <Image
          source={userAvatar ? { uri: userAvatar } : require('@/assets/images/avatar.jpg')}
          style={styles.avatarImage}
        />
      </View>

      {/* Now Playing Card */}
      {token && currentTrack ? (
        <Card style={styles.nowPlayingCard}>
          <ThemedText style={styles.nowPlayingLabel}>
            Now Playing:
          </ThemedText>
          <View style={styles.trackInfo}>
            <Image
              source={{ uri: currentTrack.album.images[0]?.url }}
              style={styles.albumArt}
            />
            <View style={styles.trackDetails}>
              <ThemedText type="defaultSemiBold" style={styles.trackName} numberOfLines={1}>
                {currentTrack.name}
              </ThemedText>
              <ThemedText style={styles.artistName} numberOfLines={1}>
                {currentTrack.artists[0].name}
              </ThemedText>
            </View>
            <View style={styles.playControls}>
              <TouchableOpacity style={styles.iconButton}>
                <IconSymbol name="heart" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={isPlaying ? pause : play} style={styles.iconButton}>
                <IconSymbol
                  name={isPlaying ? "pause.fill" : "play.fill"}
                  size={24}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      ) : !token ? (
        <Card style={styles.spotifyCard}>
          <ThemedText type="defaultSemiBold" style={styles.spotifyTitle}>
            Connect to Spotify
          </ThemedText>
          <ThemedText style={styles.spotifySubtitle}>
            Login to play music synced to your run.
          </ThemedText>
          <Button
            title="Login with Spotify"
            onPress={authenticate}
            style={styles.spotifyButton}
            textColor="#000000"
          />
        </Card>
      ) : null}

      {/* Categories Grid */}
      <View style={styles.grid}>
        {categories.map((cat, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            style={styles.categoryCardWrapper}
            onPress={() => router.push(`/workout/${cat.title.toLowerCase().replace(' ', '-')}` as any)}
          >
            <View style={styles.categoryCard}>
              <Image source={cat.image} style={styles.categoryImage} />
              <View style={styles.categoryOverlay}>
                <ThemedText style={styles.categoryTitle}>
                  {cat.title}
                </ThemedText>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Play by Artist Section */}
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Play by Artist
      </ThemedText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.artistList}
        contentContainerStyle={styles.artistListContent}
      >
        {(topArtists.length > 0 ? topArtists : fallbackArtists).map((artist, index) => (
          <TouchableOpacity
            key={index}
            style={styles.artistItem}
            activeOpacity={0.7}
          >
            <Image
              source={artist.images && artist.images.length > 0
                ? { uri: artist.images[0].url }
                : (artist.image || require('@/assets/images/artist-john.jpg'))}
              style={styles.artistAvatar}
            />
            <ThemedText style={styles.artistName} numberOfLines={2}>
              {artist.name}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Statistics Section */}
      <View style={styles.sectionHeader}>
        <ThemedText type="subtitle">Statistics</ThemedText>
        <TouchableOpacity style={styles.seeMoreButton}>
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
              <View style={styles.gaugeProgress} />
              <View style={styles.gaugeInner}>
                <View style={styles.gaugeCenter}>
                  <ThemedText style={styles.gaugeLabel}>Progress</ThemedText>
                  <ThemedText type="title" style={styles.gaugeValue}>
                    12,596/20,000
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
            <ThemedText type="defaultSemiBold" style={styles.legendValue}>72%</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#E0E0E0' }]} />
            <ThemedText style={styles.legendLabel}>In Progress</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.legendValue}>28%</ThemedText>
          </View>
        </View>
      </Card>

      {/* Additional Stats Cards */}
      <View style={styles.additionalStatsRow}>
        <Card style={styles.smallStatCard}>
          <ThemedText type="defaultSemiBold" style={styles.smallStatTitle}>
            Kilometers
          </ThemedText>
          <View style={styles.circularProgress}>
            <ThemedText style={styles.circularProgressLabel}>75%</ThemedText>
          </View>
          <ThemedText type="defaultSemiBold" style={styles.smallStatValue}>
            75.3 km
          </ThemedText>
        </Card>

        <Card style={styles.smallStatCard}>
          <ThemedText type="defaultSemiBold" style={styles.smallStatTitle}>
            Calories
          </ThemedText>
          <ThemedText type="title" style={styles.caloriesValue}>
            2450 kcal
          </ThemedText>
          <View style={styles.caloriesBarContainer}>
            {[1, 2, 3, 4, 5].map((bar) => (
              <View key={bar} style={[styles.caloriesBar, bar <= 4 && styles.caloriesBarActive]} />
            ))}
          </View>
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
    backgroundColor: '#8B5CF6',
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
  },
  spotifyTitle: {
    color: '#FFFFFF',
    marginBottom: 8,
    fontSize: 16,
  },
  spotifySubtitle: {
    color: '#E0E0E0',
    fontSize: 12,
    marginBottom: 16,
    lineHeight: 16,
  },
  spotifyButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  nowPlayingLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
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
  artistName: {
    color: '#E0E0E0',
    fontSize: 13,
  },
  playControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 4,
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
    transform: [{ rotate: '-36deg' }], // 72% progress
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
    fontSize: 16,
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
    marginBottom: 16,
  },
  circularProgress: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 8,
    borderColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  circularProgressLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  smallStatValue: {
    fontSize: 16,
  },
  caloriesValue: {
    fontSize: 24,
    fontWeight: '700',
    marginVertical: 16,
  },
  caloriesBarContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
  },
  caloriesBar: {
    width: 12,
    height: 40,
    backgroundColor: '#3A3A3A',
    borderRadius: 6,
  },
  caloriesBarActive: {
    backgroundColor: '#8B5CF6',
  },
  bottomSpacer: {
    height: 100,
  },
});