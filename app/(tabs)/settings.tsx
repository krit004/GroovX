import React from 'react';
import { StyleSheet, ScrollView, View, Switch, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useThemeColor } from '@/hooks/use-theme-color';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
    const backgroundColor = useThemeColor({}, 'background');
    const router = useRouter();

    // Toggles state setup
    const [bluetooth, setBluetooth] = React.useState(true);
    const [spotify, setSpotify] = React.useState(true);
    const [deviceData, setDeviceData] = React.useState(true);
    const [heartRate, setHeartRate] = React.useState(true);
    const [steps, setSteps] = React.useState(true);
    const [distance, setDistance] = React.useState(false);
    const [calories, setCalories] = React.useState(true);
    const [workoutHistory, setWorkoutHistory] = React.useState(false);

    const renderToggleRow = (label: string, value: boolean, onValueChange: (val: boolean) => void) => (
        <View style={styles.toggleRow}>
            <ThemedText type="defaultSemiBold">{label}</ThemedText>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#767577', true: '#8B5CF6' }}
                thumbColor={'#f4f3f4'}
            />
        </View>
    );

    return (
        <ScrollView style={[styles.container, { backgroundColor }]}>
            <View style={styles.header}>
                <ThemedText type="title">Settings</ThemedText>
            </View>

            <ThemedText type="subtitle" style={styles.sectionTitle}>Connected Services</ThemedText>

            <Card>
                {renderToggleRow('Bluetooth', bluetooth, setBluetooth)}
                {renderToggleRow('Spotify', spotify, setSpotify)}

                <View style={styles.serviceRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconSymbol name="house.fill" size={20} color="#A0A0A0" />
                        <ThemedText style={{ marginLeft: 8 }}>Smart Watch</ThemedText>
                    </View>
                    <ThemedText style={{ color: '#A0A0A0' }}>Connected</ThemedText>
                </View>

                <View style={styles.serviceRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconSymbol name="slider.vertical.3" size={20} color="#A0A0A0" />
                        <ThemedText style={{ marginLeft: 8 }}>Bluetooth Headset</ThemedText>
                    </View>
                    <View style={styles.badge}>
                        <ThemedText style={{ fontSize: 10, color: '#fff' }}>Not Connected</ThemedText>
                    </View>
                </View>
            </Card>

            <Button title="+ Add Device" style={{ marginTop: 16, marginBottom: 32 }} />

            <ThemedText type="subtitle" style={styles.sectionTitle}>Data Sharing</ThemedText>

            <Card>
                {renderToggleRow('Share device data', deviceData, setDeviceData)}
                {renderToggleRow('Heart Rate', heartRate, setHeartRate)}
                {renderToggleRow('Steps', steps, setSteps)}
                {renderToggleRow('Distance', distance, setDistance)}
                {renderToggleRow('Calories', calories, setCalories)}
                {renderToggleRow('Workout History', workoutHistory, setWorkoutHistory)}
            </Card>

            <Card style={styles.syncCard}>
                <ThemedText type="defaultSemiBold">Sync frequency</ThemedText>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ThemedText style={{ color: '#A0A0A0', marginRight: 8 }}>Real-time</ThemedText>
                    <IconSymbol name="chevron.right" size={16} color="#A0A0A0" />
                </View>
            </Card>

            <ThemedText style={styles.disclaimer}>By sharing data, you agree to our Privacy Policy.</ThemedText>

            <Button title="Authorize Permissions" style={{ marginBottom: 16 }} />
            <Button title="Save Changes" variant="secondary" />

            <Button title="Log Out" style={{ marginTop: 32 }} onPress={() => router.replace('/auth/login')} />

            {/* Dev Access to Auth */}
            <View style={{ marginTop: 40, marginBottom: 40 }}>
                <ThemedText style={{ color: '#666', textAlign: 'center', marginBottom: 10 }}>DEV: Auth Preview</ThemedText>
                <Button title="Open Auth Flow" variant="secondary" onPress={() => router.push('/auth/login')} />
            </View>

            <ThemedText style={styles.disclaimer}>
                GroovX v1.0.0
            </ThemedText>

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
    sectionTitle: {
        marginBottom: 16,
        marginTop: 8,
    },
    toggleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingVertical: 4,
    },
    serviceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A2A',
    },
    badge: {
        backgroundColor: '#5A3E85', // Dark purple mock
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    syncCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#2A2A2A',
    },
    disclaimer: {
        fontSize: 12,
        color: '#A0A0A0',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 24,
    }
});
