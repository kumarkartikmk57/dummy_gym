// Type definitions for GymTracker

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  notes?: string;
}

export type ExerciseCategory = 
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Core'
  | 'Cardio'
  | 'Other';

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  unit: 'kg' | 'lbs';
}

export interface WorkoutLog {
  id: string;
  exerciseName: string;
  category: ExerciseCategory;
  sets: WorkoutSet[];
  date: string; // ISO date string
  notes?: string;
}

export interface DailyWorkout {
  date: string;
  workouts: WorkoutLog[];
}

export interface MotivationQuote {
  text: string;
  author: string;
}

export interface AppStats {
  totalWorkouts: number;
  totalSets: number;
  totalExercises: number;
  currentStreak: number;
}
