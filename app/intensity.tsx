import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

const levels = [
  { label: 'Easy', bpm: '110–130' },
  { label: 'Moderate', bpm: '130–150' },
  { label: 'Intense', bpm: '150–170' },
];

export default function Intensity() {
  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>
        Choose Intensity
      </Text>

      {levels.map(level => (
        <Pressable
          key={level.label}
          style={{ padding: 20, marginBottom: 12, backgroundColor: '#eee' }}
          onPress={() => router.push('/run')}
        >
          <Text style={{ fontSize: 18 }}>
            {level.label} ({level.bpm} BPM)
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
