// Common exercise presets
import { ExerciseCategory } from '../types';

export interface ExercisePreset {
    name: string;
    category: ExerciseCategory;
}

export const exercisePresets: ExercisePreset[] = [
    // Chest
    { name: 'Bench Press', category: 'Chest' },
    { name: 'Incline Bench Press', category: 'Chest' },
    { name: 'Decline Bench Press', category: 'Chest' },
    { name: 'Dumbbell Flyes', category: 'Chest' },
    { name: 'Cable Crossover', category: 'Chest' },
    { name: 'Push Ups', category: 'Chest' },
    { name: 'Chest Dips', category: 'Chest' },

    // Back
    { name: 'Deadlift', category: 'Back' },
    { name: 'Pull Ups', category: 'Back' },
    { name: 'Lat Pulldown', category: 'Back' },
    { name: 'Barbell Row', category: 'Back' },
    { name: 'Dumbbell Row', category: 'Back' },
    { name: 'Seated Cable Row', category: 'Back' },
    { name: 'T-Bar Row', category: 'Back' },

    // Shoulders
    { name: 'Overhead Press', category: 'Shoulders' },
    { name: 'Dumbbell Shoulder Press', category: 'Shoulders' },
    { name: 'Lateral Raises', category: 'Shoulders' },
    { name: 'Front Raises', category: 'Shoulders' },
    { name: 'Rear Delt Flyes', category: 'Shoulders' },
    { name: 'Face Pulls', category: 'Shoulders' },

    // Arms
    { name: 'Bicep Curls', category: 'Arms' },
    { name: 'Hammer Curls', category: 'Arms' },
    { name: 'Preacher Curls', category: 'Arms' },
    { name: 'Tricep Pushdown', category: 'Arms' },
    { name: 'Skull Crushers', category: 'Arms' },
    { name: 'Tricep Dips', category: 'Arms' },
    { name: 'Close Grip Bench Press', category: 'Arms' },

    // Legs
    { name: 'Squats', category: 'Legs' },
    { name: 'Leg Press', category: 'Legs' },
    { name: 'Lunges', category: 'Legs' },
    { name: 'Leg Extensions', category: 'Legs' },
    { name: 'Leg Curls', category: 'Legs' },
    { name: 'Calf Raises', category: 'Legs' },
    { name: 'Romanian Deadlift', category: 'Legs' },
    { name: 'Hip Thrusts', category: 'Legs' },

    // Core
    { name: 'Plank', category: 'Core' },
    { name: 'Crunches', category: 'Core' },
    { name: 'Russian Twists', category: 'Core' },
    { name: 'Leg Raises', category: 'Core' },
    { name: 'Ab Wheel Rollout', category: 'Core' },
    { name: 'Cable Woodchops', category: 'Core' },

    // Cardio
    { name: 'Treadmill', category: 'Cardio' },
    { name: 'Cycling', category: 'Cardio' },
    { name: 'Rowing Machine', category: 'Cardio' },
    { name: 'Elliptical', category: 'Cardio' },
    { name: 'Jump Rope', category: 'Cardio' },
    { name: 'Stair Climber', category: 'Cardio' },
];

export const getExercisesByCategory = (category: ExerciseCategory): ExercisePreset[] => {
    return exercisePresets.filter(e => e.category === category);
};

export const categories: ExerciseCategory[] = [
    'Chest',
    'Back',
    'Shoulders',
    'Arms',
    'Legs',
    'Core',
    'Cardio',
    'Other',
];
