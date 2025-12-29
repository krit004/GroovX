import React from 'react';
import { StyleSheet, ScrollView, View, Switch } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';

export default function EqualiserScreen() {
    const backgroundColor = useThemeColor({}, 'background');
    const [bassBoost, setBassBoost] = React.useState(true);

    const presets = [
        { title: 'Beast Mode', desc: 'Punchy kick, clear vocals, bright energy.', type: 'Heavy lifting' },
        { title: 'Tunnel Vision', desc: 'Removes muddiness, sharp focus on detail.', type: 'Focused sets' },
        { title: 'Pulse Reactor', desc: 'Warm body + rhythmic drive.', type: 'HIIT, cardio' },
        { title: 'Flow State', desc: 'Smooth, non-fatiguing.', type: 'Long sessions' },
    ];

    return (
        <ScrollView style={[styles.container, { backgroundColor }]}>
            <View style={styles.header}>
                <ThemedText type="title">Equaliser</ThemedText>
            </View>

            <Card style={styles.bassCard}>
                <ThemedText type="defaultSemiBold">Bass Boost</ThemedText>
                <Switch
                    value={bassBoost}
                    onValueChange={setBassBoost}
                    trackColor={{ false: '#767577', true: '#8B5CF6' }}
                    thumbColor={'#f4f3f4'}
                />
            </Card>

            <View style={styles.grid}>
                {presets.map((preset, index) => (
                    <Card key={index} style={[styles.presetCard, index === 0 && { borderColor: '#8B5CF6', borderWidth: 1 }]}>
                        <ThemedText type="defaultSemiBold" style={{ marginBottom: 8 }}>{preset.title}</ThemedText>
                        {/* Mock Equaliser Bars Visual */}
                        <View style={{ flexDirection: 'row', height: 20, alignItems: 'flex-end', gap: 4, marginBottom: 8 }}>
                            <View style={{ width: 4, height: '40%', backgroundColor: index === 0 ? '#22C55E' : '#666' }} />
                            <View style={{ width: 4, height: '60%', backgroundColor: index === 0 ? '#22C55E' : '#666' }} />
                            <View style={{ width: 4, height: '80%', backgroundColor: index === 0 ? '#22C55E' : '#666' }} />
                            <View style={{ width: 4, height: '50%', backgroundColor: index === 0 ? '#22C55E' : '#666' }} />
                        </View>
                        <ThemedText style={{ fontSize: 12, color: '#A0A0A0', marginBottom: 8 }}>{preset.desc}</ThemedText>
                        <ThemedText style={{ fontSize: 10, color: '#687076' }}>Best for: {preset.type}</ThemedText>
                    </Card>
                ))}
            </View>

            <Button title="Edit EQ" variant="outline" style={{ marginBottom: 16 }} />
            <Button title="Apply" />

            <View style={{ height: 100 }} />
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
        alignItems: 'center',
        marginBottom: 20,
    },
    bassCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingVertical: 20,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    presetCard: {
        width: '48%',
        marginBottom: 16,
        padding: 12,
    }
});
