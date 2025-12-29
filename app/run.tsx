import { View, Text, Pressable } from 'react-native';
import { INTENSITY_BPM } from '@/constants/intensity';
import { getTracksForIntensity } from '@/services/spotifyMusic';

const selected = INTENSITY_BPM.moderate;



export default function Run() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 22 }}>Running</Text>
      <Text style={{ marginVertical: 10 }}>BPM: 140</Text>

      <Pressable style={{ padding: 16, backgroundColor: '#000' }}>
        <Text style={{ color: '#fff' }}>Pause</Text>
      </Pressable>
    </View>
  );
}
