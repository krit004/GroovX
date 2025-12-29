import { Stack } from 'expo-router';
import { PlayerProvider } from '@/context/PlayerContext';
import { RunProvider } from '@/context/RunContext';
import { setAudioModeAsync } from 'expo-audio';
import { useEffect } from 'react';
import { ActiveRunBar } from '@/components/ActiveRunBar';

export default function RootLayout() {
  useEffect(() => {
    // Enable background audio (for mixed playback support)
    setAudioModeAsync({
      allowsRecording: false,
      shouldPlayInBackground: true,
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      shouldRouteThroughEarpiece: false,
    });
  }, []);

  return (
    <RunProvider>
      <PlayerProvider>
        <Stack screenOptions={{ headerShown: false }} />
        <ActiveRunBar />
      </PlayerProvider>
    </RunProvider>
  );
}
