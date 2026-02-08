// Home Screen - Main dashboard with quote and today's workouts
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, borderRadius, typography } from '../theme';
import { QuoteCard, StatsCard, ExerciseCard, AddExerciseModal } from '../components';
import { MotivationQuote, WorkoutLog, AppStats } from '../types';
import { getRandomQuote } from '../data/quotes';
import {
    getTodayWorkouts,
    saveWorkout,
    deleteWorkout,
    getAppStats,
    getTodayDate,
} from '../storage';

export const HomeScreen: React.FC = () => {
    const [quote, setQuote] = useState<MotivationQuote>(getRandomQuote());
    const [todayWorkouts, setTodayWorkouts] = useState<WorkoutLog[]>([]);
    const [stats, setStats] = useState<AppStats>({
        totalWorkouts: 0,
        totalSets: 0,
        totalExercises: 0,
        currentStreak: 0,
    });
    const [showAddModal, setShowAddModal] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        const [workouts, appStats] = await Promise.all([
            getTodayWorkouts(),
            getAppStats(),
        ]);
        setTodayWorkouts(workouts);
        setStats(appStats);
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        setQuote(getRandomQuote());
        await loadData();
        setRefreshing(false);
    };

    const handleSaveWorkout = async (workout: WorkoutLog) => {
        await saveWorkout(workout);
        await loadData();
    };

    const handleDeleteWorkout = async (workoutId: string) => {
        await deleteWorkout(workoutId);
        await loadData();
    };

    const todayDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Welcome back! 💪</Text>
                        <Text style={styles.date}>{todayDate}</Text>
                    </View>
                    <View style={styles.logo}>
                        <Text style={styles.logoText}>🏋️</Text>
                    </View>
                </View>

                {/* Motivation Quote */}
                <QuoteCard quote={quote} />

                {/* Stats */}
                <StatsCard {...stats} />

                {/* Today's Workouts */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Today's Workout</Text>
                        <Text style={styles.sectionSubtitle}>
                            {todayWorkouts.length} exercises
                        </Text>
                    </View>

                    {todayWorkouts.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyEmoji}>🎯</Text>
                            <Text style={styles.emptyTitle}>No workouts yet today</Text>
                            <Text style={styles.emptySubtitle}>
                                Start your training session!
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

                {/* Spacer for FAB */}
                <View style={styles.fabSpacer} />
            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowAddModal(true)}
                activeOpacity={0.8}
            >
                <LinearGradient
                    colors={colors.gradientPrimary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.fabGradient}
                >
                    <Text style={styles.fabText}>+</Text>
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.lg,
    },
    greeting: {
        ...typography.h2,
        color: colors.text,
    },
    date: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginTop: spacing.xs,
    },
    logo: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.primary + '20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoText: {
        fontSize: 24,
    },
    section: {
        marginTop: spacing.lg,
        marginBottom: spacing.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.sm,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
    },
    sectionSubtitle: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
        marginHorizontal: spacing.md,
        backgroundColor: colors.backgroundCard,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    emptyEmoji: {
        fontSize: 48,
        marginBottom: spacing.md,
    },
    emptyTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    emptySubtitle: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    fabSpacer: {
        height: 100,
    },
    fab: {
        position: 'absolute',
        bottom: spacing.xl,
        right: spacing.md,
        borderRadius: borderRadius.full,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 8,
    },
    fabGradient: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fabText: {
        color: colors.text,
        fontSize: 32,
        fontWeight: '300',
        marginTop: -2,
    },
});
