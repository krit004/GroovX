/**
 * GroovX Bluetooth/Audio Device Service
 * 
 * Detects connected Bluetooth audio devices (headphones, earbuds, speakers)
 * using react-native-ble-plx for BLE scanning.
 */

import { Platform, PermissionsAndroid } from 'react-native';
import * as Device from 'expo-device';

export interface ConnectedAudioDevice {
    id: string;
    name: string;
    type: 'headphones' | 'earbuds' | 'speaker' | 'unknown';
    isConnected: boolean;
    rssi?: number;
    batteryLevel?: number;
}

// Common known device patterns
const DEVICE_PATTERNS = {
    headphones: ['airpods', 'beats', 'bose', 'sony', 'jabra', 'sennheiser', 'marshall', 'jbl', 'skullcandy', 'audio-technica', 'akg'],
    earbuds: ['buds', 'earbuds', 'galaxy buds', 'airpods pro', 'liberty', 'freebuds', 'pixel buds', 'wf-'],
    speaker: ['speaker', 'soundbar', 'homepod', 'echo', 'alexa', 'boom', 'flip', 'charge', 'xtreme'],
};

// Lazy load BleManager to avoid errors when native module isn't available
let BleManager: any = null;
let bleManagerInstance: any = null;

const initBleManager = async () => {
    if (bleManagerInstance) return bleManagerInstance;

    try {
        const blePlx = require('react-native-ble-plx');
        BleManager = blePlx.BleManager;
        bleManagerInstance = new BleManager();
        return bleManagerInstance;
    } catch (e) {
        console.log('react-native-ble-plx not available - needs new build');
        return null;
    }
};

export const BluetoothService = {
    /**
     * Request Bluetooth permissions (Android)
     */
    requestPermissions: async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.requestMultiple([
                    PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
                    PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                ]);

                return (
                    granted['android.permission.BLUETOOTH_SCAN'] === PermissionsAndroid.RESULTS.GRANTED &&
                    granted['android.permission.BLUETOOTH_CONNECT'] === PermissionsAndroid.RESULTS.GRANTED
                );
            } catch (e) {
                console.log('Error requesting Bluetooth permissions:', e);
                return false;
            }
        }
        return true; // iOS handles permissions differently
    },

    /**
     * Check if Bluetooth is powered on
     */
    isBluetoothEnabled: async (): Promise<boolean> => {
        const manager = await initBleManager();
        if (!manager) return false;

        return new Promise((resolve) => {
            manager.onStateChange((state: string) => {
                if (state === 'PoweredOn') {
                    resolve(true);
                } else if (state === 'PoweredOff') {
                    resolve(false);
                }
            }, true);

            // Timeout after 3 seconds
            setTimeout(() => resolve(false), 3000);
        });
    },

    /**
     * Get device information
     */
    getDeviceInfo: async (): Promise<{
        deviceName: string;
        deviceBrand: string;
        isDevice: boolean;
    }> => {
        return {
            deviceName: Device.deviceName || 'Unknown Device',
            deviceBrand: Device.brand || 'Unknown',
            isDevice: Device.isDevice,
        };
    },

    /**
     * Check if device supports Bluetooth
     */
    isBluetoothSupported: (): boolean => {
        return Platform.OS === 'android' || Platform.OS === 'ios';
    },

    /**
     * Classify device type based on name
     */
    classifyDevice: (name: string): ConnectedAudioDevice['type'] => {
        const lowerName = name.toLowerCase();

        for (const keyword of DEVICE_PATTERNS.earbuds) {
            if (lowerName.includes(keyword)) return 'earbuds';
        }
        for (const keyword of DEVICE_PATTERNS.headphones) {
            if (lowerName.includes(keyword)) return 'headphones';
        }
        for (const keyword of DEVICE_PATTERNS.speaker) {
            if (lowerName.includes(keyword)) return 'speaker';
        }

        return 'unknown';
    },

    /**
     * Scan for nearby Bluetooth devices
     */
    scanForDevices: async (
        onDeviceFound: (device: ConnectedAudioDevice) => void,
        scanDuration: number = 10000
    ): Promise<void> => {
        const manager = await initBleManager();
        if (!manager) {
            console.log('BLE Manager not available');
            return;
        }

        const hasPermission = await BluetoothService.requestPermissions();
        if (!hasPermission) {
            console.log('Bluetooth permissions not granted');
            return;
        }

        const discoveredDevices = new Set<string>();

        return new Promise((resolve) => {
            manager.startDeviceScan(
                null, // scan for all services
                { allowDuplicates: false },
                (error: any, device: any) => {
                    if (error) {
                        console.log('Scan error:', error);
                        return;
                    }

                    if (device && device.name && !discoveredDevices.has(device.id)) {
                        discoveredDevices.add(device.id);

                        const audioDevice: ConnectedAudioDevice = {
                            id: device.id,
                            name: device.name,
                            type: BluetoothService.classifyDevice(device.name),
                            isConnected: false,
                            rssi: device.rssi,
                        };

                        onDeviceFound(audioDevice);
                    }
                }
            );

            // Stop scanning after duration
            setTimeout(() => {
                manager.stopDeviceScan();
                resolve();
            }, scanDuration);
        });
    },

    /**
     * Get connected devices (simplified - BLE doesn't maintain "connected" state the same way)
     */
    getConnectedDevices: async (): Promise<ConnectedAudioDevice[]> => {
        const manager = await initBleManager();
        if (!manager) return [];

        try {
            const connectedDevices = await manager.connectedDevices([]);
            return connectedDevices.map((device: any) => ({
                id: device.id,
                name: device.name || 'Unknown Device',
                type: BluetoothService.classifyDevice(device.name || ''),
                isConnected: true,
            }));
        } catch (e) {
            console.log('Error getting connected devices:', e);
            return [];
        }
    },

    /**
     * Stop any active scans
     */
    stopScan: async (): Promise<void> => {
        const manager = await initBleManager();
        if (manager) {
            manager.stopDeviceScan();
        }
    },

    /**
     * Clean up BLE manager
     */
    destroy: (): void => {
        if (bleManagerInstance) {
            bleManagerInstance.destroy();
            bleManagerInstance = null;
        }
    },

    /**
     * Get icon name for device type
     */
    getDeviceIcon: (type: ConnectedAudioDevice['type']): string => {
        switch (type) {
            case 'headphones': return 'headphones';
            case 'earbuds': return 'airpods';
            case 'speaker': return 'speaker';
            default: return 'bluetooth';
        }
    },

    /**
     * Format RSSI signal strength
     */
    getSignalStrength: (rssi?: number): 'strong' | 'medium' | 'weak' | 'unknown' => {
        if (rssi === undefined) return 'unknown';
        if (rssi >= -50) return 'strong';
        if (rssi >= -70) return 'medium';
        return 'weak';
    },

    /**
     * Format battery level for display
     */
    formatBatteryLevel: (level?: number): string | null => {
        if (level === undefined) return null;
        return `${Math.round(level)}%`;
    },
};
