/**
 * GroovX Heart Rate Service
 * 
 * Uses BLE to connect to heart rate monitors and stream live HR data.
 * Supports standard Bluetooth Heart Rate Profile (UUID: 0x180D)
 */

import { Platform, PermissionsAndroid } from 'react-native';

// Standard Bluetooth GATT UUIDs for Heart Rate
const HEART_RATE_SERVICE_UUID = '180D';
const HEART_RATE_MEASUREMENT_UUID = '2A37';
const BODY_SENSOR_LOCATION_UUID = '2A38';

export interface HeartRateDevice {
    id: string;
    name: string;
    rssi?: number;
    isConnected: boolean;
}

export interface HeartRateData {
    heartRate: number;           // BPM
    timestamp: number;           // Unix timestamp
    contactDetected?: boolean;   // Sensor contact status
    energyExpended?: number;     // kJ (if supported)
    rrIntervals?: number[];      // R-R intervals in ms
}

// Known heart rate monitor patterns
const HR_DEVICE_PATTERNS = [
    'polar', 'garmin', 'wahoo', 'tickr', 'heart', 'hr', 'cadence',
    'coospo', 'magene', 'suunto', 'coros', 'whoop', 'fitbit', 'mio'
];

// Lazy load BleManager
let bleManagerInstance: any = null;
let connectedDevice: any = null;
let hrSubscription: any = null;

const initBleManager = async () => {
    if (bleManagerInstance) return bleManagerInstance;

    try {
        const blePlx = require('react-native-ble-plx');
        bleManagerInstance = new blePlx.BleManager();
        return bleManagerInstance;
    } catch (e) {
        console.log('react-native-ble-plx not available - needs new build');
        return null;
    }
};

/**
 * Parse heart rate measurement characteristic value
 */
const parseHeartRateData = (base64Value: string): HeartRateData => {
    // Decode base64 to bytes
    const bytes = Uint8Array.from(atob(base64Value), c => c.charCodeAt(0));

    const flags = bytes[0];
    const is16Bit = (flags & 0x01) === 1;
    const hasContact = (flags & 0x02) !== 0;
    const contactDetected = (flags & 0x04) !== 0;
    const hasEnergy = (flags & 0x08) !== 0;
    const hasRR = (flags & 0x10) !== 0;

    let offset = 1;
    let heartRate: number;

    if (is16Bit) {
        heartRate = bytes[offset] | (bytes[offset + 1] << 8);
        offset += 2;
    } else {
        heartRate = bytes[offset];
        offset += 1;
    }

    let energyExpended: number | undefined;
    if (hasEnergy) {
        energyExpended = bytes[offset] | (bytes[offset + 1] << 8);
        offset += 2;
    }

    const rrIntervals: number[] = [];
    if (hasRR) {
        while (offset < bytes.length - 1) {
            const rr = bytes[offset] | (bytes[offset + 1] << 8);
            rrIntervals.push(rr * 1000 / 1024); // Convert to ms
            offset += 2;
        }
    }

    return {
        heartRate,
        timestamp: Date.now(),
        contactDetected: hasContact ? contactDetected : undefined,
        energyExpended,
        rrIntervals: rrIntervals.length > 0 ? rrIntervals : undefined,
    };
};

export const HeartRateService = {
    /**
     * Request Bluetooth permissions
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
                console.log('Error requesting permissions:', e);
                return false;
            }
        }
        return true;
    },

    /**
     * Check if a device name looks like a heart rate monitor
     */
    isHeartRateDevice: (name: string): boolean => {
        const lowerName = name?.toLowerCase() || '';
        return HR_DEVICE_PATTERNS.some(pattern => lowerName.includes(pattern));
    },

    /**
     * Scan for heart rate monitors
     */
    scanForDevices: async (
        onDeviceFound: (device: HeartRateDevice) => void,
        scanDuration: number = 10000
    ): Promise<void> => {
        const manager = await initBleManager();
        if (!manager) {
            console.log('BLE Manager not available');
            return;
        }

        const hasPermission = await HeartRateService.requestPermissions();
        if (!hasPermission) {
            console.log('Bluetooth permissions not granted');
            return;
        }

        const discoveredDevices = new Set<string>();

        return new Promise((resolve) => {
            // Scan specifically for Heart Rate Service
            manager.startDeviceScan(
                [HEART_RATE_SERVICE_UUID],
                { allowDuplicates: false },
                (error: any, device: any) => {
                    if (error) {
                        console.log('Scan error:', error);
                        return;
                    }

                    if (device && device.name && !discoveredDevices.has(device.id)) {
                        discoveredDevices.add(device.id);

                        onDeviceFound({
                            id: device.id,
                            name: device.name,
                            rssi: device.rssi,
                            isConnected: false,
                        });
                    }
                }
            );

            // Also scan without filter to catch more devices
            setTimeout(() => {
                manager.startDeviceScan(
                    null,
                    { allowDuplicates: false },
                    (error: any, device: any) => {
                        if (error) return;

                        if (device && device.name && !discoveredDevices.has(device.id)) {
                            // Check if it looks like an HR device
                            if (HeartRateService.isHeartRateDevice(device.name)) {
                                discoveredDevices.add(device.id);
                                onDeviceFound({
                                    id: device.id,
                                    name: device.name,
                                    rssi: device.rssi,
                                    isConnected: false,
                                });
                            }
                        }
                    }
                );
            }, 2000);

            // Stop scanning after duration
            setTimeout(() => {
                manager.stopDeviceScan();
                resolve();
            }, scanDuration);
        });
    },

    /**
     * Connect to a heart rate monitor
     */
    connectToDevice: async (deviceId: string): Promise<boolean> => {
        const manager = await initBleManager();
        if (!manager) return false;

        try {
            // Stop any ongoing scan
            manager.stopDeviceScan();

            // Connect to device
            const device = await manager.connectToDevice(deviceId);
            await device.discoverAllServicesAndCharacteristics();

            connectedDevice = device;
            console.log(`Connected to HR device: ${device.name}`);
            return true;
        } catch (e) {
            console.log('Error connecting to device:', e);
            return false;
        }
    },

    /**
     * Start monitoring heart rate
     */
    startMonitoring: async (
        onHeartRateUpdate: (data: HeartRateData) => void
    ): Promise<boolean> => {
        if (!connectedDevice) {
            console.log('No device connected');
            return false;
        }

        try {
            // Subscribe to heart rate measurement characteristic
            hrSubscription = connectedDevice.monitorCharacteristicForService(
                HEART_RATE_SERVICE_UUID,
                HEART_RATE_MEASUREMENT_UUID,
                (error: any, characteristic: any) => {
                    if (error) {
                        console.log('HR monitoring error:', error);
                        return;
                    }

                    if (characteristic?.value) {
                        const data = parseHeartRateData(characteristic.value);
                        onHeartRateUpdate(data);
                    }
                }
            );

            console.log('Heart rate monitoring started');
            return true;
        } catch (e) {
            console.log('Error starting HR monitoring:', e);
            return false;
        }
    },

    /**
     * Stop monitoring and disconnect
     */
    stopMonitoring: async (): Promise<void> => {
        if (hrSubscription) {
            hrSubscription.remove();
            hrSubscription = null;
        }

        if (connectedDevice) {
            try {
                await connectedDevice.cancelConnection();
            } catch (e) {
                console.log('Error disconnecting:', e);
            }
            connectedDevice = null;
        }
    },

    /**
     * Check if currently connected to a device
     */
    isConnected: (): boolean => {
        return connectedDevice !== null;
    },

    /**
     * Get connected device info
     */
    getConnectedDevice: (): HeartRateDevice | null => {
        if (!connectedDevice) return null;
        return {
            id: connectedDevice.id,
            name: connectedDevice.name || 'Unknown Device',
            isConnected: true,
        };
    },

    /**
     * Calculate average heart rate from array of readings
     */
    calculateAverageHR: (readings: HeartRateData[]): number => {
        if (readings.length === 0) return 0;
        const sum = readings.reduce((acc, r) => acc + r.heartRate, 0);
        return Math.round(sum / readings.length);
    },

    /**
     * Get heart rate zone based on BPM and max HR
     * Default max HR calculation: 220 - age
     */
    getHeartRateZone: (heartRate: number, maxHR: number = 190): string => {
        const percentage = (heartRate / maxHR) * 100;

        if (percentage < 60) return 'Z1'; // Recovery
        if (percentage < 70) return 'Z2'; // Fat Burn
        if (percentage < 80) return 'Z3'; // Cardio
        if (percentage < 90) return 'Z4'; // Hard
        return 'Z5'; // Maximum
    },

    /**
     * Compare heart rate to target music BPM
     */
    compareToMusicBPM: (heartRate: number, targetBPM: { min: number; max: number }): {
        status: 'below' | 'in-sync' | 'above';
        difference: number;
        message: string;
    } => {
        const targetMid = (targetBPM.min + targetBPM.max) / 2;
        const difference = heartRate - targetMid;

        if (heartRate < targetBPM.min - 10) {
            return {
                status: 'below',
                difference,
                message: `Heart rate low. Pick up the pace!`,
            };
        } else if (heartRate > targetBPM.max + 10) {
            return {
                status: 'above',
                difference,
                message: `Heart rate high. Ease up a bit.`,
            };
        } else {
            return {
                status: 'in-sync',
                difference,
                message: `Great rhythm! You're in sync.`,
            };
        }
    },
};
