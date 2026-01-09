/**
 * GroovX Workout Engine
 * 
 * Core engine for managing tempo-based workouts.
 * Defines workout presets with BPM phases and HR zones.
 */

import { WorkoutPreset, WorkoutPhase, WorkoutSession, TrackTempo } from '@/types/workout';
import { SpotifyService } from './SpotifyService';

// ============================================
// WORKOUT PRESETS
// Based on 60-min plan structure:
// - Warm-up: 15% (9 min)
// - Main Work: 70% (42 min)
// - Cooldown: 15% (9 min)
// ============================================

export const WORKOUT_PRESETS: Record<string, WorkoutPreset> = {
    'endurance-builder': {
        id: 'endurance-builder',
        name: 'Endurance Builder',
        description: 'Steady, easy-paced run to build aerobic capacity and stamina. Great for beginners aiming to strengthen their cardio base.',
        type: 'tempo',
        icon: 'figure.run',
        averageBPM: { min: 110, max: 140 },
        levelTag: 'Beginner → Intermediate',
        difficulty: 'easy',
        caloriesPerMinute: 9,
        totalDurationSeconds: 60 * 60, // 60 min
        phases: [
            {
                id: 'warmup',
                name: 'Warm-up Jog',
                durationSeconds: 10 * 60,
                targetBPM: { min: 110, max: 125 },
                hrZone: 'Z1',
                targetEnergy: 0.4,
                instruction: "Let's start easy to wake up your muscles and gradually increase your heart rate. Focus on smooth, relaxed strides and steady breathing.",
                color: '#4ADE80',
            },
            {
                id: 'main',
                name: 'Easy Run',
                durationSeconds: 35 * 60,
                targetBPM: { min: 130, max: 140 },
                hrZone: 'Z2',
                targetEnergy: 0.55,
                instruction: "Maintain a steady pace that you could hold a conversation with. Keep your shoulders relaxed and your arms swinging naturally.",
                color: '#60A5FA',
            },
            {
                id: 'gentle-jog',
                name: 'Gentle Jog',
                durationSeconds: 10 * 60,
                targetBPM: { min: 115, max: 125 },
                hrZone: 'Z1',
                targetEnergy: 0.4,
                instruction: "Begin to slow down slightly and let your body recover. Keep your posture upright and your steps light.",
                color: '#A78BFA',
            },
            {
                id: 'cooldown',
                name: 'Walk / Cooldown',
                durationSeconds: 5 * 60,
                targetBPM: { min: 105, max: 115 },
                hrZone: 'Z1',
                targetEnergy: 0.3,
                instruction: "Walk slowly to help your heart rate return to normal. Take deep, controlled breaths and reflect on the effort you just completed.",
                color: '#C4B5FD',
            },
        ],
    },

    'recovery-run': {
        id: 'recovery-run',
        name: 'Recovery Run',
        description: 'Gentle, mindful jogging to relax your mind, loosen your muscles, and promote active recovery.',
        type: 'tempo',
        icon: 'heart.circle',
        averageBPM: { min: 100, max: 135 },
        levelTag: 'Beginner',
        difficulty: 'easy',
        caloriesPerMinute: 7,
        totalDurationSeconds: 60 * 60, // 60 min
        phases: [
            {
                id: 'warmup',
                name: 'Walk → Jog',
                durationSeconds: 8 * 60,
                targetBPM: { min: 105, max: 120 },
                hrZone: 'Z1',
                targetEnergy: 0.35,
                instruction: "Start at a very gentle pace and allow your body to ease into the movement. Focus on breathing deeply and feeling your legs loosen up.",
                color: '#4ADE80',
            },
            {
                id: 'main',
                name: 'Comfortable Jog',
                durationSeconds: 40 * 60,
                targetBPM: { min: 120, max: 135 },
                hrZone: 'Z1-Z2',
                targetEnergy: 0.45,
                instruction: "This is your recovery phase, so keep the pace light and steady. Enjoy the rhythm of your movement and stay relaxed.",
                color: '#60A5FA',
            },
            {
                id: 'slow-jog',
                name: 'Slow Jog',
                durationSeconds: 7 * 60,
                targetBPM: { min: 115, max: 125 },
                hrZone: 'Z1',
                targetEnergy: 0.35,
                instruction: "Gradually slow down your pace as your body begins to wind down. Keep your form upright and movements smooth.",
                color: '#A78BFA',
            },
            {
                id: 'cooldown',
                name: 'Walk',
                durationSeconds: 5 * 60,
                targetBPM: { min: 100, max: 110 },
                hrZone: 'Z1',
                targetEnergy: 0.25,
                instruction: "Finish with a slow walk to allow your heart rate to normalize. Focus on calm, deep breaths and feel your muscles release tension.",
                color: '#C4B5FD',
            },
        ],
    },

    'tempo-trainer': {
        id: 'tempo-trainer',
        name: 'Tempo Trainer',
        description: 'Medium-intensity run with sustained effort blocks to improve speed and lactate threshold.',
        type: 'tempo',
        icon: 'speedometer',
        averageBPM: { min: 120, max: 160 },
        levelTag: 'Intermediate',
        difficulty: 'medium',
        caloriesPerMinute: 12,
        totalDurationSeconds: 60 * 60, // 60 min
        phases: [
            {
                id: 'warmup',
                name: 'Warm-up Jog',
                durationSeconds: 10 * 60,
                targetBPM: { min: 120, max: 130 },
                hrZone: 'Z1',
                targetEnergy: 0.45,
                instruction: "Begin with an easy jog to warm up your muscles and prepare your body for the upcoming tempo segments. Keep your strides relaxed and controlled.",
                color: '#4ADE80',
            },
            {
                id: 'tempo1',
                name: 'Tempo Block 1',
                durationSeconds: 10 * 60,
                targetBPM: { min: 150, max: 160 },
                hrZone: 'Z3',
                targetEnergy: 0.75,
                instruction: "Now pick up to a comfortably hard pace. You should feel challenged but still able to maintain proper form. Focus on steady breathing and efficient movement.",
                color: '#F59E0B',
            },
            {
                id: 'recovery1',
                name: 'Easy Jog',
                durationSeconds: 5 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z1',
                targetEnergy: 0.45,
                instruction: "Recover at a light pace and let your body reset. Keep your movements relaxed and prepare for the next tempo block.",
                color: '#60A5FA',
            },
            {
                id: 'tempo2',
                name: 'Tempo Block 2',
                durationSeconds: 10 * 60,
                targetBPM: { min: 150, max: 160 },
                hrZone: 'Z3',
                targetEnergy: 0.75,
                instruction: "Increase intensity again. Focus on strong, efficient strides, controlled breathing, and maintaining a steady rhythm throughout the block.",
                color: '#F59E0B',
            },
            {
                id: 'recovery2',
                name: 'Easy Jog',
                durationSeconds: 5 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z1',
                targetEnergy: 0.45,
                instruction: "Take this recovery period to catch your breath and relax your legs. Keep posture upright and let your heart rate settle.",
                color: '#60A5FA',
            },
            {
                id: 'tempo3',
                name: 'Tempo Block 3',
                durationSeconds: 10 * 60,
                targetBPM: { min: 150, max: 160 },
                hrZone: 'Z3',
                targetEnergy: 0.75,
                instruction: "Final tempo push. Maintain your form and focus on smooth, powerful strides. Keep a consistent pace and challenge yourself safely.",
                color: '#F59E0B',
            },
            {
                id: 'cooldown',
                name: 'Cooldown',
                durationSeconds: 10 * 60,
                targetBPM: { min: 110, max: 120 },
                hrZone: 'Z1',
                targetEnergy: 0.35,
                instruction: "Ease into a slow jog or walk to gradually bring your heart rate down. Reflect on your effort and enjoy the cool-down.",
                color: '#A78BFA',
            },
        ],
    },

    'hiit-intervals': {
        id: 'hiit-intervals',
        name: 'HIIT Intervals',
        description: 'High-intensity bursts with recovery periods to boost VO₂ max, calorie burn, and cardiovascular power.',
        type: 'tempo',
        icon: 'bolt.heart',
        averageBPM: { min: 120, max: 185 },
        levelTag: 'Advanced',
        difficulty: 'hard',
        caloriesPerMinute: 15,
        totalDurationSeconds: 60 * 60, // 60 min
        phases: [
            {
                id: 'warmup',
                name: 'Warm-up',
                durationSeconds: 12 * 60,
                targetBPM: { min: 120, max: 130 },
                hrZone: 'Z1-Z2',
                targetEnergy: 0.5,
                instruction: "Start with an easy jog to warm up your muscles and prepare your cardiovascular system for high-intensity intervals. Focus on form and controlled breathing.",
                color: '#4ADE80',
            },
            // HIIT Block 1
            {
                id: 'hard1',
                name: 'Hard',
                durationSeconds: 2 * 60,
                targetBPM: { min: 170, max: 185 },
                hrZone: 'Z5',
                targetEnergy: 0.95,
                instruction: "Push hard for this interval. Run at your maximum sustainable effort while maintaining good posture and strong arm drive.",
                color: '#EF4444',
            },
            {
                id: 'easy1',
                name: 'Easy',
                durationSeconds: 3 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z2',
                targetEnergy: 0.45,
                instruction: "Recover at a comfortable pace. Focus on deep breaths and let your heart rate settle before the next hard interval.",
                color: '#60A5FA',
            },
            // HIIT Block 2
            {
                id: 'hard2',
                name: 'Hard',
                durationSeconds: 2 * 60,
                targetBPM: { min: 170, max: 185 },
                hrZone: 'Z5',
                targetEnergy: 0.95,
                instruction: "Give maximum effort again. Keep your strides powerful and controlled, focusing on speed and efficiency.",
                color: '#EF4444',
            },
            {
                id: 'easy2',
                name: 'Easy',
                durationSeconds: 3 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z2',
                targetEnergy: 0.45,
                instruction: "Recover fully. Use this time to reset mentally and physically before the next interval.",
                color: '#60A5FA',
            },
            // HIIT Block 3
            {
                id: 'hard3',
                name: 'Hard',
                durationSeconds: 2 * 60,
                targetBPM: { min: 170, max: 185 },
                hrZone: 'Z5',
                targetEnergy: 0.95,
                instruction: "Push hard! Maintain your form and drive through with strong legs.",
                color: '#EF4444',
            },
            {
                id: 'easy3',
                name: 'Easy',
                durationSeconds: 3 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z2',
                targetEnergy: 0.45,
                instruction: "Active recovery. Keep moving and let your body prepare for the next push.",
                color: '#60A5FA',
            },
            // HIIT Block 4
            {
                id: 'hard4',
                name: 'Hard',
                durationSeconds: 2 * 60,
                targetBPM: { min: 170, max: 185 },
                hrZone: 'Z5',
                targetEnergy: 0.95,
                instruction: "Four down! Stay focused and maintain your intensity.",
                color: '#EF4444',
            },
            {
                id: 'easy4',
                name: 'Easy',
                durationSeconds: 3 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z2',
                targetEnergy: 0.45,
                instruction: "Good work! Recover and prepare for the next push.",
                color: '#60A5FA',
            },
            // HIIT Block 5
            {
                id: 'hard5',
                name: 'Hard',
                durationSeconds: 2 * 60,
                targetBPM: { min: 170, max: 185 },
                hrZone: 'Z5',
                targetEnergy: 0.95,
                instruction: "Two more to go! Give it everything you've got.",
                color: '#EF4444',
            },
            {
                id: 'easy5',
                name: 'Easy',
                durationSeconds: 3 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z2',
                targetEnergy: 0.45,
                instruction: "Almost there. Recover well for the final push.",
                color: '#60A5FA',
            },
            // HIIT Block 6
            {
                id: 'hard6',
                name: 'Hard',
                durationSeconds: 2 * 60,
                targetBPM: { min: 170, max: 185 },
                hrZone: 'Z5',
                targetEnergy: 0.95,
                instruction: "Final interval! Leave nothing behind — give it your all!",
                color: '#EF4444',
            },
            // Cooldown
            {
                id: 'steady',
                name: 'Steady Jog',
                durationSeconds: 8 * 60,
                targetBPM: { min: 130, max: 140 },
                hrZone: 'Z2',
                targetEnergy: 0.5,
                instruction: "Begin a steady jog to gradually reduce intensity. Let your heart rate decrease and maintain smooth movements.",
                color: '#60A5FA',
            },
            {
                id: 'cooldown',
                name: 'Cooldown Walk',
                durationSeconds: 10 * 60,
                targetBPM: { min: 110, max: 120 },
                hrZone: 'Z1',
                targetEnergy: 0.35,
                instruction: "Finish with a slow walk to aid recovery. Take deep, calm breaths and reflect on your effort.",
                color: '#A78BFA',
            },
        ],
    },

    'hill-strength-run': {
        id: 'hill-strength-run',
        name: 'Hill & Strength Run',
        description: 'Incline and resistance-focused segments to strengthen legs, improve running economy, and build power.',
        type: 'tempo',
        icon: 'arrow.up.right',
        averageBPM: { min: 120, max: 175 },
        levelTag: 'Intermediate → Advanced',
        difficulty: 'hard',
        caloriesPerMinute: 14,
        totalDurationSeconds: 60 * 60, // 60 min
        phases: [
            {
                id: 'warmup',
                name: 'Warm-up',
                durationSeconds: 10 * 60,
                targetBPM: { min: 120, max: 130 },
                hrZone: 'Z1-Z2',
                targetEnergy: 0.45,
                instruction: "Start with an easy jog to prepare your legs and joints for the upcoming strength-focused blocks. Focus on steady form.",
                color: '#4ADE80',
            },
            // Hill Block 1
            {
                id: 'incline1',
                name: 'Hard Incline 1',
                durationSeconds: 4 * 60,
                targetBPM: { min: 165, max: 175 },
                hrZone: 'Z4',
                targetEnergy: 0.85,
                instruction: "Drive your knees and push through your heels to engage your glutes and calves. Maintain controlled breathing and posture.",
                color: '#EF4444',
            },
            {
                id: 'recovery1',
                name: 'Steady Jog',
                durationSeconds: 3 * 60,
                targetBPM: { min: 140, max: 150 },
                hrZone: 'Z2',
                targetEnergy: 0.55,
                instruction: "Recover at a moderate pace. Keep your arms relaxed and take deep breaths to prepare for the next hill segment.",
                color: '#60A5FA',
            },
            // Hill Block 2
            {
                id: 'incline2',
                name: 'Hard Incline 2',
                durationSeconds: 4 * 60,
                targetBPM: { min: 165, max: 175 },
                hrZone: 'Z4',
                targetEnergy: 0.85,
                instruction: "Focus on power and endurance. Keep your strides strong and smooth, engaging core and legs fully.",
                color: '#EF4444',
            },
            {
                id: 'recovery2',
                name: 'Steady Jog',
                durationSeconds: 3 * 60,
                targetBPM: { min: 140, max: 150 },
                hrZone: 'Z2',
                targetEnergy: 0.55,
                instruction: "Recover and reset. Keep moving at an easy pace.",
                color: '#60A5FA',
            },
            // Hill Block 3
            {
                id: 'incline3',
                name: 'Hard Incline 3',
                durationSeconds: 4 * 60,
                targetBPM: { min: 165, max: 175 },
                hrZone: 'Z4',
                targetEnergy: 0.85,
                instruction: "Keep pushing! Your legs are getting stronger with every step.",
                color: '#EF4444',
            },
            {
                id: 'recovery3',
                name: 'Steady Jog',
                durationSeconds: 3 * 60,
                targetBPM: { min: 140, max: 150 },
                hrZone: 'Z2',
                targetEnergy: 0.55,
                instruction: "Great work! Recover and breathe deeply.",
                color: '#60A5FA',
            },
            // Hill Block 4
            {
                id: 'incline4',
                name: 'Hard Incline 4',
                durationSeconds: 4 * 60,
                targetBPM: { min: 165, max: 175 },
                hrZone: 'Z4',
                targetEnergy: 0.85,
                instruction: "One more hill after this. Maintain your powerful form.",
                color: '#EF4444',
            },
            {
                id: 'recovery4',
                name: 'Steady Jog',
                durationSeconds: 3 * 60,
                targetBPM: { min: 140, max: 150 },
                hrZone: 'Z2',
                targetEnergy: 0.55,
                instruction: "Almost done with the hard work. Recover well.",
                color: '#60A5FA',
            },
            // Hill Block 5
            {
                id: 'incline5',
                name: 'Hard Incline 5',
                durationSeconds: 4 * 60,
                targetBPM: { min: 165, max: 175 },
                hrZone: 'Z4',
                targetEnergy: 0.85,
                instruction: "Final hill! Give it everything and finish strong!",
                color: '#EF4444',
            },
            // Cooldown
            {
                id: 'easy-jog',
                name: 'Easy Jog',
                durationSeconds: 10 * 60,
                targetBPM: { min: 130, max: 140 },
                hrZone: 'Z2',
                targetEnergy: 0.5,
                instruction: "Recover comfortably, maintaining upright posture. Let your muscles loosen gradually.",
                color: '#60A5FA',
            },
            {
                id: 'cooldown',
                name: 'Walk / Cooldown',
                durationSeconds: 5 * 60,
                targetBPM: { min: 110, max: 120 },
                hrZone: 'Z1',
                targetEnergy: 0.35,
                instruction: "Finish with a slow walk to aid recovery. Breathe deeply and feel your strength improve.",
                color: '#A78BFA',
            },
        ],
    },

    'race-simulation': {
        id: 'race-simulation',
        name: 'Race Simulation',
        description: 'Structured pacing run that mimics race conditions to sharpen pacing strategy and race readiness.',
        type: 'tempo',
        icon: 'flag.checkered',
        averageBPM: { min: 110, max: 170 },
        levelTag: 'Advanced → Professional',
        difficulty: 'intense',
        caloriesPerMinute: 14,
        totalDurationSeconds: 60 * 60, // 60 min
        phases: [
            {
                id: 'warmup',
                name: 'Easy Jog',
                durationSeconds: 10 * 60,
                targetBPM: { min: 125, max: 135 },
                hrZone: 'Z2',
                targetEnergy: 0.5,
                instruction: "Start at a relaxed pace to warm up and find your rhythm. Focus on smooth, steady strides.",
                color: '#4ADE80',
            },
            {
                id: 'steady-pace',
                name: 'Steady Pace',
                durationSeconds: 15 * 60,
                targetBPM: { min: 140, max: 150 },
                hrZone: 'Z3',
                targetEnergy: 0.65,
                instruction: "Move into your race pace. Maintain consistent breathing and efficient stride mechanics, keeping your focus on pacing strategy.",
                color: '#F59E0B',
            },
            {
                id: 'tempo',
                name: 'Tempo / Near-Race',
                durationSeconds: 15 * 60,
                targetBPM: { min: 155, max: 165 },
                hrZone: 'Z4',
                targetEnergy: 0.8,
                instruction: "Increase intensity slightly. Push your pace while staying controlled and maintaining proper form.",
                color: '#F97316',
            },
            {
                id: 'race-effort',
                name: 'Near-Race Effort',
                durationSeconds: 10 * 60,
                targetBPM: { min: 165, max: 175 },
                hrZone: 'Z4-Z5',
                targetEnergy: 0.9,
                instruction: "Final push towards maximum effort. Focus on strong, efficient strides and controlled breathing.",
                color: '#EF4444',
            },
            {
                id: 'cooldown',
                name: 'Cooldown Jog / Walk',
                durationSeconds: 10 * 60,
                targetBPM: { min: 105, max: 115 },
                hrZone: 'Z1',
                targetEnergy: 0.35,
                instruction: "Ease into a slow jog or walk to gradually lower your heart rate. Reflect on the session and enjoy the cool-down.",
                color: '#A78BFA',
            },
        ],
    },
};

// Custom workout categories (not tempo-based)
export const CUSTOM_WORKOUTS = {
    'run-exercises': {
        id: 'run-exercises',
        name: 'Run + Exercises',
        description: 'Combine running with bodyweight exercises',
        type: 'custom' as const,
        icon: 'figure.run',
    },
    'favourite-songs': {
        id: 'favourite-songs',
        name: 'Favourite Songs',
        description: 'Run to your liked tracks from Spotify',
        type: 'favorite' as const,
        icon: 'heart.fill',
    },
};

// ============================================
// DURATION SCALING UTILITY
// Scales preset phases linearly for different durations
// ============================================

export const AVAILABLE_DURATIONS = [10, 15, 30, 45, 60] as const;
export type WorkoutDuration = typeof AVAILABLE_DURATIONS[number];

/**
 * Scale a workout preset to a different total duration.
 * Phases are scaled proportionally to maintain the same structure.
 * 
 * For the standard 60-min plan:
 * - Warm-up: 15% (9 min)
 * - Main Work: 70% (42 min)
 * - Cooldown: 15% (9 min)
 * 
 * @param preset - The original preset to scale
 * @param targetMinutes - The target duration in minutes
 * @returns A new preset with scaled phase durations
 */
export const scalePresetDuration = (preset: WorkoutPreset, targetMinutes: WorkoutDuration): WorkoutPreset => {
    const originalTotalSeconds = preset.totalDurationSeconds;
    const targetTotalSeconds = targetMinutes * 60;
    const scaleFactor = targetTotalSeconds / originalTotalSeconds;

    const scaledPhases: WorkoutPhase[] = preset.phases.map(phase => ({
        ...phase,
        durationSeconds: Math.round(phase.durationSeconds * scaleFactor),
    }));

    // Adjust last phase to ensure total matches exactly
    const scaledTotal = scaledPhases.reduce((sum, p) => sum + p.durationSeconds, 0);
    if (scaledTotal !== targetTotalSeconds && scaledPhases.length > 0) {
        scaledPhases[scaledPhases.length - 1].durationSeconds += (targetTotalSeconds - scaledTotal);
    }

    return {
        ...preset,
        id: `${preset.id}-${targetMinutes}min`,
        totalDurationSeconds: targetTotalSeconds,
        phases: scaledPhases,
    };
};

// ============================================
// COACH CUES FOR DYNAMIC FEEDBACK
// ============================================

export interface CoachCue {
    scenario: string;
    trigger: string;
    cue: string;
}

export const COACH_CUES = {
    // Pace-Related Feedback
    pace: {
        tooFast: {
            scenario: 'User is running too fast for current block',
            trigger: 'Speed > target ±10%',
            cue: "You're going a bit too fast for this segment. Ease into the pace to maintain form and endurance.",
        },
        tooSlow: {
            scenario: 'User is running too slow',
            trigger: 'Speed < target ±10%',
            cue: "You're slightly under the target pace. Let's pick it up a little to get the full benefit.",
        },
        oscillating: {
            scenario: 'User is struggling to maintain pace',
            trigger: 'Speed oscillates rapidly',
            cue: "Your pace is varying too much. Focus on steady, controlled strides and even breathing.",
        },
    },

    // Form / Movement Feedback
    form: {
        irregularStride: {
            scenario: 'Irregular stride pattern',
            trigger: 'Detected via wearable/foot sensor',
            cue: "Your stride is uneven. Try to maintain consistent steps and rhythm.",
        },
        poorArmSwing: {
            scenario: 'Poor arm swing / posture',
            trigger: 'Wrist/accelerometer data',
            cue: "Keep your arms relaxed and close to your body, elbows at ~90°. Stand tall, don't slouch.",
        },
        excessiveBounce: {
            scenario: 'Excessive vertical bounce',
            trigger: 'Accelerometer detects high vertical oscillation',
            cue: "Try to reduce bounce in your steps. Focus on forward movement and smooth landings.",
        },
    },

    // Breathing / Fatigue Feedback
    fatigue: {
        rapidBreathing: {
            scenario: 'Breathing too rapid',
            trigger: 'Heart rate spike or respiration sensor',
            cue: "Take slower, deeper breaths to recover efficiently. Keep shoulders relaxed.",
        },
        highHeartRate: {
            scenario: 'Heart rate too high for block',
            trigger: 'HR > target zone',
            cue: "Your heart rate is high. Slow down slightly and focus on smooth, controlled strides.",
        },
        fatigueDetected: {
            scenario: 'User seems fatigued (drop in speed + HR high)',
            trigger: 'Combo of HR & speed',
            cue: "You're showing signs of fatigue. Reduce intensity for a few steps, then resume.",
        },
    },

    // Interval / Recovery Feedback
    interval: {
        recoveryTooFast: {
            scenario: 'User finishes recovery too fast',
            trigger: 'Speed > Z1',
            cue: "You're rushing through recovery. Slow down to properly prepare for the next effort.",
        },
        intervalTooSlow: {
            scenario: 'User not finishing hard interval',
            trigger: 'Speed < target for interval',
            cue: "Push a bit more for this interval. Remember your target effort.",
        },
        longBreaks: {
            scenario: 'User takes long breaks',
            trigger: 'No movement detected',
            cue: "Keep moving lightly. Even during rest, stay active to maximize recovery.",
        },
    },

    // Motivation / Mid-Session Guidance
    motivation: {
        halfway: {
            scenario: 'Halfway point',
            trigger: 'Time = 50%',
            cue: "You're halfway through. Keep your pace steady and focus on form — strong finish ahead.",
        },
        nearEnd: {
            scenario: 'Near end',
            trigger: 'Last 5 minutes',
            cue: "Almost there! Maintain effort and finish strong. You've got this.",
        },
        consistent: {
            scenario: 'Consistent performance',
            trigger: 'Maintaining target pace and form',
            cue: "Great rhythm! Keep your steady pace and smooth form — excellent work.",
        },
    },
};

/**
 * Get dynamic coach cue based on current workout state
 */
export const getCoachCue = (
    category: keyof typeof COACH_CUES,
    type: string
): CoachCue | undefined => {
    const categoryData = COACH_CUES[category] as Record<string, CoachCue>;
    return categoryData?.[type];
};

// ============================================
// WORKOUT ENGINE
// ============================================

export const WorkoutEngine = {
    /**
     * Get all tempo-based workout presets
     */
    getTempoPresets: (): WorkoutPreset[] => {
        return Object.values(WORKOUT_PRESETS);
    },

    /**
     * Get a specific preset by ID
     */
    getPreset: (id: string): WorkoutPreset | undefined => {
        return WORKOUT_PRESETS[id];
    },

    /**
     * Get preset scaled to a specific duration
     */
    getScaledPreset: (id: string, durationMinutes: WorkoutDuration): WorkoutPreset | undefined => {
        const preset = WORKOUT_PRESETS[id];
        if (!preset) return undefined;

        // If requesting the base duration, return as-is
        if (durationMinutes === 60) return preset;

        return scalePresetDuration(preset, durationMinutes);
    },

    /**
     * Calculate the current phase based on elapsed time
     */
    getCurrentPhase: (preset: WorkoutPreset, elapsedSeconds: number): { phase: WorkoutPhase; phaseTimeRemaining: number } | null => {
        let accumulated = 0;

        for (const phase of preset.phases) {
            if (elapsedSeconds < accumulated + phase.durationSeconds) {
                return {
                    phase,
                    phaseTimeRemaining: (accumulated + phase.durationSeconds) - elapsedSeconds,
                };
            }
            accumulated += phase.durationSeconds;
        }

        return null; // Workout complete
    },

    /**
     * Get BPM range for current phase
     */
    getCurrentTargetBPM: (preset: WorkoutPreset, elapsedSeconds: number): { min: number; max: number } | null => {
        const result = WorkoutEngine.getCurrentPhase(preset, elapsedSeconds);
        return result?.phase.targetBPM || null;
    },

    /**
     * Calculate workout progress percentage
     */
    getProgress: (preset: WorkoutPreset, elapsedSeconds: number): number => {
        return Math.min(100, (elapsedSeconds / preset.totalDurationSeconds) * 100);
    },

    /**
     * Get motivation cue based on progress
     */
    getMotivationCue: (preset: WorkoutPreset, elapsedSeconds: number): string | null => {
        const progress = WorkoutEngine.getProgress(preset, elapsedSeconds);
        const timeRemaining = preset.totalDurationSeconds - elapsedSeconds;

        if (progress >= 48 && progress <= 52) {
            return COACH_CUES.motivation.halfway.cue;
        }
        if (timeRemaining <= 5 * 60 && timeRemaining > 0) {
            return COACH_CUES.motivation.nearEnd.cue;
        }
        return null;
    },

    /**
     * Get recommended tracks for a phase using Spotify recommendations
     * This is the hook point for future AI integration
     */
    getTracksForPhase: async (phase: WorkoutPhase, limit: number = 5): Promise<TrackTempo[]> => {
        try {
            const recommendations = await SpotifyService.getRecommendations({
                seed_genres: ['dance', 'electronic', 'pop'],
                min_tempo: phase.targetBPM.min,
                max_tempo: phase.targetBPM.max,
                target_tempo: Math.round((phase.targetBPM.min + phase.targetBPM.max) / 2),
                min_energy: phase.targetEnergy - 0.15,
                target_energy: phase.targetEnergy,
            });

            return recommendations.tracks.slice(0, limit).map(track => ({
                trackId: track.id,
                trackUri: track.uri,
                name: track.name,
                artist: track.artists[0]?.name || 'Unknown',
                albumArt: (track as SpotifyApi.TrackObjectFull).album?.images[0]?.url,
                bpm: 0, // Would need audio features API call
                energy: phase.targetEnergy,
                danceability: 0.7,
                valence: 0.6,
                durationMs: track.duration_ms,
            }));
        } catch (e) {
            console.log('Error getting tracks for phase:', e);
            return [];
        }
    },

    /**
     * Start a workout session
     */
    createSession: (preset: WorkoutPreset): WorkoutSession => {
        const now = new Date();
        return {
            id: `session-${now.getTime()}`,
            preset,
            startTime: now,
            currentPhaseIndex: 0,
            currentPhase: preset.phases[0],
            phaseStartTime: now,
            isActive: true,
            isPaused: false,
            totalDistance: 0,
            queuedTracks: [],
            playedTracks: [],
        };
    },

    /**
     * Format duration for display
     */
    formatDuration: (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins > 0 ? `${mins}min` : `${secs}s`;
    },

    /**
     * Get difficulty color
     */
    getDifficultyColor: (difficulty: WorkoutPreset['difficulty']): string => {
        switch (difficulty) {
            case 'easy': return '#4ADE80';
            case 'medium': return '#F59E0B';
            case 'hard': return '#EF4444';
            case 'intense': return '#DC2626';
            case 'professional': return '#8B5CF6';
            default: return '#8B5CF6';
        }
    },

    /**
     * Get available durations for scaling
     */
    getAvailableDurations: (): readonly number[] => {
        return AVAILABLE_DURATIONS;
    },

    /**
     * Get color for BPM value based on intensity ranges
     * Used for color-coding songs in playlists
     */
    getBPMColor: (bpm: number): string => {
        if (bpm < 100) return '#4ADE80';      // Green - Recovery/Easy
        if (bpm < 120) return '#60A5FA';      // Blue - Light
        if (bpm < 140) return '#FBBF24';      // Yellow - Moderate
        if (bpm < 160) return '#F97316';      // Orange - Tempo
        if (bpm < 180) return '#EF4444';      // Red - Hard
        return '#DC2626';                      // Dark Red - Max
    },

    /**
     * Get intensity label for BPM value
     */
    getBPMIntensityLabel: (bpm: number): string => {
        if (bpm < 100) return 'Recovery';
        if (bpm < 120) return 'Easy';
        if (bpm < 140) return 'Moderate';
        if (bpm < 160) return 'Tempo';
        if (bpm < 180) return 'Hard';
        return 'Max';
    },
};
