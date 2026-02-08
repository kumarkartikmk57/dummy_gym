// Log Workout Screen - Quick access to add exercises
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, borderRadius, typography, categoryColors, categoryEmojis } from '../theme';
import { ExerciseCard, AddExerciseModal } from '../components';
import { WorkoutLog } from '../types';
import { categories } from '../data/exercises';
import { getTodayWorkouts, saveWorkout, deleteWorkout, getTodayDate } from '../storage';

export const LogWorkoutScreen: React.FC = () => {
    const [todayWorkouts, setTodayWorkouts] = useState<WorkoutLog[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);

    const loadData = async () => {
        const workouts = await getTodayWorkouts();
        setTodayWorkouts(workouts);
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const handleSaveWorkout = async (workout: WorkoutLog) => {
        await saveWorkout(workout);
        await loadData();
    };

    const handleDeleteWorkout = async (workoutId: string) => {
        await deleteWorkout(workoutId);
        await loadData();
    };

    // Group workouts by category
    const workoutsByCategory = todayWorkouts.reduce((acc, workout) => {
        if (!acc[workout.category]) {
            acc[workout.category] = [];
        }
        acc[workout.category].push(workout);
        return acc;
    }, {} as Record<string, WorkoutLog[]>);

    const totalSets = todayWorkouts.reduce((acc, w) => acc + w.sets.length, 0);
    const totalVolume = todayWorkouts.reduce(
        (acc, w) => acc + w.sets.reduce((setAcc, s) => setAcc + s.weight * s.reps, 0),
        0
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Log Workout</Text>
                    <Text style={styles.subtitle}>
                        {getTodayDate().split('-').reverse().join('/')}
                    </Text>
                </View>

                {/* Quick Stats */}
                <View style={styles.quickStats}>
                    <View style={styles.quickStatItem}>
                        <LinearGradient
                            colors={colors.gradientPrimary}
                            style={styles.quickStatIcon}
                        >
                            <Text style={styles.quickStatEmoji}>💪</Text>
                        </LinearGradient>
                        <View>
                            <Text style={styles.quickStatValue}>{todayWorkouts.length}</Text>
                            <Text style={styles.quickStatLabel}>Exercises</Text>
                        </View>
                    </View>
                    <View style={styles.quickStatItem}>
                        <LinearGradient
                            colors={colors.gradientSecondary}
                            style={styles.quickStatIcon}
                        >
                            <Text style={styles.quickStatEmoji}>🎯</Text>
                        </LinearGradient>
                        <View>
                            <Text style={styles.quickStatValue}>{totalSets}</Text>
                            <Text style={styles.quickStatLabel}>Sets</Text>
                        </View>
                    </View>
                    <View style={styles.quickStatItem}>
                        <LinearGradient
                            colors={colors.gradientSuccess}
                            style={styles.quickStatIcon}
                        >
                            <Text style={styles.quickStatEmoji}>⚖️</Text>
                        </LinearGradient>
                        <View>
                            <Text style={styles.quickStatValue}>
                                {totalVolume >= 1000
                                    ? (totalVolume / 1000).toFixed(1) + 'k'
                                    : totalVolume}
                            </Text>
                            <Text style={styles.quickStatLabel}>Volume</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Add Categories */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Add by Category</Text>
                    <View style={styles.categoryGrid}>
                        {categories.slice(0, 6).map(cat => (
                            <TouchableOpacity
                                key={cat}
                                style={styles.categoryCard}
                                onPress={() => setShowAddModal(true)}
                            >
                                <LinearGradient
                                    colors={[categoryColors[cat] + '30', categoryColors[cat] + '10']}
                                    style={styles.categoryGradient}
                                >
                                    <Text style={styles.categoryEmoji}>{categoryEmojis[cat]}</Text>
                                    <Text style={styles.categoryName}>{cat}</Text>
                                    <Text style={styles.categoryCount}>
                                        {workoutsByCategory[cat]?.length || 0} today
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Today's Exercises */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Today's Exercises</Text>
                    {todayWorkouts.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyEmoji}>📝</Text>
                            <Text style={styles.emptyText}>
                                Tap a category above or use the button below to start logging!
                            </Text>
                        </View>
                    ) : (
                        todayWorkouts.map(workout => (
                            <ExerciseCard
                                key={workout.id}
                                workout={workout}
                                onDelete={() => handleDeleteWorkout(workout.id)}
                            />
                        ))
                    )}
                </View>

                {/* Spacer */}
                <View style={styles.fabSpacer} />
            </ScrollView>

            {/* Add Button */}
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowAddModal(true)}
                activeOpacity={0.9}
            >
                <LinearGradient
                    colors={colors.gradientPrimary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.addButtonGradient}
                >
                    <Text style={styles.addButtonText}>+ Add Exercise</Text>
                </LinearGradient>
            </TouchableOpacity>

            {/* Add Exercise Modal */}
            <AddExerciseModal
                visible={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSave={handleSaveWorkout}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollView: {
        flex: 1,
    },
    header: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.lg,
    },
    title: {
        ...typography.h1,
        color: colors.text,
    },
    subtitle: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginTop: spacing.xs,
    },
    quickStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.lg,
    },
    quickStatItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.backgroundCard,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
        flex: 1,
        marginHorizontal: spacing.xs,
    },
    quickStatIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    quickStatEmoji: {
        fontSize: 18,
    },
    quickStatValue: {
        ...typography.h3,
        color: colors.text,
    },
    quickStatLabel: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    section: {
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        paddingHorizontal: spacing.md,
        marginBottom: spacing.md,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: spacing.sm,
    },
    categoryCard: {
        width: '33.33%',
        padding: spacing.xs,
    },
    categoryGradient: {
        alignItems: 'center',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    categoryEmoji: {
        fontSize: 28,
        marginBottom: spacing.xs,
    },
    categoryName: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
    },
    categoryCount: {
        ...typography.caption,
        color: colors.textMuted,
        marginTop: 2,
    },
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
        marginHorizontal: spacing.md,
        backgroundColor: colors.backgroundCard,
        borderRadius: borderRadius.lg,
    },
    emptyEmoji: {
        fontSize: 40,
        marginBottom: spacing.md,
    },
    emptyText: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    fabSpacer: {
        height: 100,
    },
    addButton: {
        position: 'absolute',
        bottom: spacing.xl,
        left: spacing.md,
        right: spacing.md,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    addButtonGradient: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    addButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
});
