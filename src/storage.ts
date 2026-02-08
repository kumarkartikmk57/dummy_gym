// Storage utilities using AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutLog, DailyWorkout, AppStats } from './types';

const WORKOUTS_KEY = '@gymtracker_workouts';
const STATS_KEY = '@gymtracker_stats';

// Generate unique ID
export const generateId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Get today's date as ISO string (date only)
export const getTodayDate = (): string => {
    return new Date().toISOString().split('T')[0];
};

// Save a workout log
export const saveWorkout = async (workout: WorkoutLog): Promise<void> => {
    try {
        const existingWorkouts = await getAllWorkouts();
        const updatedWorkouts = [...existingWorkouts, workout];
        await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(updatedWorkouts));
    } catch (error) {
        console.error('Error saving workout:', error);
        throw error;
    }
};

// Get all workouts
export const getAllWorkouts = async (): Promise<WorkoutLog[]> => {
    try {
        const workoutsJson = await AsyncStorage.getItem(WORKOUTS_KEY);
        return workoutsJson ? JSON.parse(workoutsJson) : [];
    } catch (error) {
        console.error('Error getting workouts:', error);
        return [];
    }
};

export const replaceAllWorkouts = async (workouts: WorkoutLog[]): Promise<void> => {
    try {
        await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts));
    } catch (error) {
        console.error('Error replacing workouts:', error);
        throw error;
    }
};

export const mergeWorkouts = async (incoming: WorkoutLog[]): Promise<number> => {
    try {
        const existingWorkouts = await getAllWorkouts();
        const mergedMap = new Map<string, WorkoutLog>();
        existingWorkouts.forEach(workout => mergedMap.set(workout.id, workout));
        incoming.forEach(workout => mergedMap.set(workout.id, workout));
        const mergedWorkouts = Array.from(mergedMap.values());
        await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(mergedWorkouts));
        return mergedWorkouts.length;
    } catch (error) {
        console.error('Error merging workouts:', error);
        throw error;
    }
};

// Get workouts by date
export const getWorkoutsByDate = async (date: string): Promise<WorkoutLog[]> => {
    try {
        const allWorkouts = await getAllWorkouts();
        return allWorkouts.filter(workout => workout.date === date);
    } catch (error) {
        console.error('Error getting workouts by date:', error);
        return [];
    }
};

// Get today's workouts
export const getTodayWorkouts = async (): Promise<WorkoutLog[]> => {
    return getWorkoutsByDate(getTodayDate());
};

// Delete a workout
export const deleteWorkout = async (workoutId: string): Promise<void> => {
    try {
        const existingWorkouts = await getAllWorkouts();
        const filteredWorkouts = existingWorkouts.filter(w => w.id !== workoutId);
        await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(filteredWorkouts));
    } catch (error) {
        console.error('Error deleting workout:', error);
        throw error;
    }
};

// Update a workout
export const updateWorkout = async (workout: WorkoutLog): Promise<void> => {
    try {
        const existingWorkouts = await getAllWorkouts();
        const updatedWorkouts = existingWorkouts.map(w =>
            w.id === workout.id ? workout : w
        );
        await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(updatedWorkouts));
    } catch (error) {
        console.error('Error updating workout:', error);
        throw error;
    }
};

// Get workouts grouped by date
export const getWorkoutsGroupedByDate = async (): Promise<DailyWorkout[]> => {
    try {
        const allWorkouts = await getAllWorkouts();
        const grouped: Record<string, WorkoutLog[]> = {};

        allWorkouts.forEach(workout => {
            if (!grouped[workout.date]) {
                grouped[workout.date] = [];
            }
            grouped[workout.date].push(workout);
        });

        return Object.entries(grouped)
            .map(([date, workouts]) => ({ date, workouts }))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (error) {
        console.error('Error grouping workouts:', error);
        return [];
    }
};

// Get app statistics
export const getAppStats = async (): Promise<AppStats> => {
    try {
        const allWorkouts = await getAllWorkouts();
        const uniqueDates = new Set(allWorkouts.map(w => w.date));
        const totalSets = allWorkouts.reduce((acc, w) => acc + w.sets.length, 0);

        // Calculate streak
        let streak = 0;
        const today = new Date();
        let currentDate = new Date(today);

        while (true) {
            const dateStr = currentDate.toISOString().split('T')[0];
            if (uniqueDates.has(dateStr)) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (dateStr === getTodayDate()) {
                // Today might not have workouts yet
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }

        return {
            totalWorkouts: uniqueDates.size,
            totalSets,
            totalExercises: allWorkouts.length,
            currentStreak: streak,
        };
    } catch (error) {
        console.error('Error getting stats:', error);
        return {
            totalWorkouts: 0,
            totalSets: 0,
            totalExercises: 0,
            currentStreak: 0,
        };
    }
};

// Clear all data (for testing)
export const clearAllData = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(WORKOUTS_KEY);
        await AsyncStorage.removeItem(STATS_KEY);
    } catch (error) {
        console.error('Error clearing data:', error);
        throw error;
    }
};
