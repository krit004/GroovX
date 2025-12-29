import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { RunTrackingService, LocationData } from '@/services/RunTrackingService';
import { LocationSubscription } from 'expo-location';

interface RunContextType {
    isRunning: boolean;
    isPaused: boolean;
    elapsedTime: number; // in seconds
    distance: number; // in meters
    currentLocation: LocationData | null;
    startRun: () => Promise<void>;
    pauseRun: () => void;
    resumeRun: () => void;
    stopRun: () => void;
    calories: number; // mocked for now based on distance
}

const RunContext = createContext<RunContextType | undefined>(undefined);

export function RunProvider({ children }: { children: React.ReactNode }) {
    const [isRunning, setIsRunning] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [distance, setDistance] = useState(0);
    const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const locationSub = useRef<LocationSubscription | null>(null);
    const lastLocation = useRef<LocationData | null>(null);

    useEffect(() => {
        return () => {
            stopRun();
        };
    }, []);

    const startRun = async () => {
        const granted = await RunTrackingService.requestPermissions();
        if (!granted) {
            alert('Location permission is required to track run.');
            return;
        }

        setIsRunning(true);
        setIsPaused(false);
        setElapsedTime(0);
        setDistance(0);
        lastLocation.current = null;

        // Start Timer
        timerRef.current = setInterval(() => {
            setElapsedTime((prev) => prev + 1);
        }, 1000) as any;

        // Start Location Tracking
        try {
            locationSub.current = await RunTrackingService.startTracking((loc) => {
                setCurrentLocation(loc);
                if (lastLocation.current) {
                    const delta = RunTrackingService.calculateDistance(lastLocation.current, loc);
                    setDistance((prev) => prev + delta);
                }
                lastLocation.current = loc;
            });
        } catch (e) {
            console.log('Error starting tracking:', e);
        }
    };

    const pauseRun = () => {
        setIsPaused(true);
        if (timerRef.current) clearInterval(timerRef.current);
        if (locationSub.current) locationSub.current.remove();
    };

    const resumeRun = async () => {
        setIsPaused(false);
        timerRef.current = setInterval(() => {
            setElapsedTime((prev) => prev + 1);
        }, 1000) as any;
        try {
            locationSub.current = await RunTrackingService.startTracking((loc) => {
                setCurrentLocation(loc);
                if (lastLocation.current) {
                    const delta = RunTrackingService.calculateDistance(lastLocation.current, loc);
                    setDistance((prev) => prev + delta);
                }
                lastLocation.current = loc;
            });
        } catch (e) {
            console.log('Error resuming tracking:', e);
        }
    };

    const stopRun = () => {
        setIsRunning(false);
        setIsPaused(false);
        if (timerRef.current) clearInterval(timerRef.current);
        if (locationSub.current) locationSub.current.remove();
        // Here we would typically save the run to a database
    };

    // Mock calories: 60 calories per km approx
    const calories = Math.round((distance / 1000) * 60);

    return (
        <RunContext.Provider
            value={{
                isRunning,
                isPaused,
                elapsedTime,
                distance,
                currentLocation,
                startRun,
                pauseRun,
                resumeRun,
                stopRun,
                calories
            }}
        >
            {children}
        </RunContext.Provider>
    );
}

export function useRun() {
    const context = useContext(RunContext);
    if (context === undefined) {
        throw new Error('useRun must be used within a RunProvider');
    }
    return context;
}
