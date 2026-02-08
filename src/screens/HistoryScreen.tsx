// History Screen - Past workouts and calendar view
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { colors, spacing, borderRadius, typography, categoryColors, categoryEmojis } from '../theme';
import { ExerciseCard } from '../components';
import { WorkoutLog, DailyWorkout, AppStats } from '../types';
import { getWorkoutsGroupedByDate, deleteWorkout, getAppStats, getAllWorkouts, mergeWorkouts, generateId } from '../storage';

const allowedCategories = new Set([
    'Chest',
    'Back',
    'Shoulders',
    'Arms',
    'Legs',
    'Core',
    'Cardio',
    'Other',
]);

export const HistoryScreen: React.FC = () => {
    const [workoutsByDate, setWorkoutsByDate] = useState<DailyWorkout[]>([]);
    const [stats, setStats] = useState<AppStats | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    const loadData = async () => {
        const [grouped, appStats] = await Promise.all([
            getWorkoutsGroupedByDate(),
            getAppStats(),
        ]);
        setWorkoutsByDate(grouped);
        setStats(appStats);
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const handleDeleteWorkout = async (workoutId: string) => {
        await deleteWorkout(workoutId);
        await loadData();
    };

    const normalizeImportedWorkouts = (input: unknown): WorkoutLog[] => {
        const rawWorkouts = Array.isArray(input)
            ? input
            : input && typeof input === 'object' && Array.isArray((input as { workouts?: unknown }).workouts)
                ? (input as { workouts: unknown[] }).workouts
                : [];

        return rawWorkouts
            .map(raw => {
                if (!raw || typeof raw !== 'object') {
                    return null;
                }
                const workout = raw as Record<string, unknown>;
                const exerciseName = typeof workout.exerciseName === 'string' ? workout.exerciseName : null;
                const date = typeof workout.date === 'string' ? workout.date : null;
                const categoryValue =
                    typeof workout.category === 'string' && allowedCategories.has(workout.category)
                        ? workout.category
                        : 'Other';
                const setsInput = Array.isArray(workout.sets) ? workout.sets : [];
                const sets = setsInput
                    .map(setItem => {
                        if (!setItem || typeof setItem !== 'object') {
                            return null;
                        }
                        const set = setItem as Record<string, unknown>;
                        const weight = Number(set.weight);
                        const reps = Number(set.reps);
                        const unit = set.unit === 'lbs' ? 'lbs' : 'kg';
                        if (!Number.isFinite(weight) || !Number.isFinite(reps)) {
                            return null;
                        }
                        return {
                            id: typeof set.id === 'string' ? set.id : generateId(),
                            weight,
                            reps,
                            unit,
                        };
                    })
                    .filter(Boolean) as WorkoutLog['sets'];

                if (!exerciseName || !date || sets.length === 0) {
                    return null;
                }

                return {
                    id: typeof workout.id === 'string' ? workout.id : generateId(),
                    exerciseName,
                    category: categoryValue,
                    sets,
                    date,
                    notes: typeof workout.notes === 'string' ? workout.notes : undefined,
                } as WorkoutLog;
            })
            .filter(Boolean) as WorkoutLog[];
    };

    const handleExportLogs = async () => {
        try {
            const workouts = await getAllWorkouts();
            const payload = {
                version: 1,
                exportedAt: new Date().toISOString(),
                workouts,
            };
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const fileName = `gymtracker-logs-${timestamp}.json`;
            const fileUri = `${FileSystem.documentDirectory}${fileName}`;
            await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(payload, null, 2), {
                encoding: FileSystem.EncodingType.UTF8,
            });

            const canShare = await Sharing.isAvailableAsync();
            if (canShare) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: 'application/json',
                    dialogTitle: 'Share workout logs',
                    UTI: 'public.json',
                });
            } else {
                Alert.alert('Export complete', `Saved to ${fileName}`);
            }
        } catch (error) {
            Alert.alert('Export failed', 'Unable to export logs.');
        }
    };

    const handleImportLogs = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/json',
                copyToCacheDirectory: true,
            });

            if (result.canceled) {
                return;
            }

            const fileUri = result.assets?.[0]?.uri;
            if (!fileUri) {
                Alert.alert('Import failed', 'No file selected.');
                return;
            }

            const content = await FileSystem.readAsStringAsync(fileUri, {
                encoding: FileSystem.EncodingType.UTF8,
            });
            const parsed = JSON.parse(content) as unknown;
            const importedWorkouts = normalizeImportedWorkouts(parsed);
            if (importedWorkouts.length === 0) {
                Alert.alert('Import failed', 'No valid workouts found in file.');
                return;
            }

            await mergeWorkouts(importedWorkouts);
            await loadData();
            Alert.alert('Import complete', `${importedWorkouts.length} workouts imported`);
        } catch (error) {
            Alert.alert('Import failed', 'Unable to import logs.');
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (dateStr === today.toISOString().split('T')[0]) {
            return 'Today';
        } else if (dateStr === yesterday.toISOString().split('T')[0]) {
            return 'Yesterday';
        }

        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const getDayStats = (workouts: WorkoutLog[]) => {
        const totalSets = workouts.reduce((acc, w) => acc + w.sets.length, 0);
        const totalVolume = workouts.reduce(
            (acc, w) => acc + w.sets.reduce((setAcc, s) => setAcc + s.weight * s.reps, 0),
            0
        );
        const categories = [...new Set(workouts.map(w => w.category))];
        return { totalSets, totalVolume, categories };
    };

    // Generate last 7 days for mini calendar
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split('T')[0];
    });

    const workoutDates = new Set(workoutsByDate.map(d => d.date));

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>History</Text>
                    <Text style={styles.subtitle}>Your workout journey</Text>
                </View>

                <View style={styles.dataActions}>
                    <TouchableOpacity
                        style={styles.dataActionButton}
                        onPress={handleExportLogs}
                        activeOpacity={0.9}
                    >
                        <LinearGradient
                            colors={colors.gradientSecondary}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.dataActionGradient}
                        >
                            <Text style={styles.dataActionText}>Export JSON</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.dataActionButton}
                        onPress={handleImportLogs}
                        activeOpacity={0.9}
                    >
                        <LinearGradient
                            colors={colors.gradientPrimary}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.dataActionGradient}
                        >
                            <Text style={styles.dataActionText}>Import JSON</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Mini Week Calendar */}
                <View style={styles.weekCalendar}>
                    {last7Days.map(dateStr => {
                        const date = new Date(dateStr);
                        const hasWorkout = workoutDates.has(dateStr);
                        const isToday = dateStr === new Date().toISOString().split('T')[0];
                        const isSelected = selectedDate === dateStr;

                        return (
                            <TouchableOpacity
                                key={dateStr}
                                style={[
                                    styles.dayCard,
                                    isToday && styles.dayCardToday,
                                    isSelected && styles.dayCardSelected,
                                ]}
                                onPress={() => setSelectedDate(isSelected ? null : dateStr)}
                            >
                                <Text style={[styles.dayName, isToday && styles.dayNameToday]}>
                                    {date.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2)}
                                </Text>
                                <Text style={[styles.dayNumber, isToday && styles.dayNumberToday]}>
                                    {date.getDate()}
                                </Text>
                                {hasWorkout && (
                                    <View style={[styles.workoutDot, isToday && styles.workoutDotToday]} />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Overall Stats */}
                {stats && (
                    <View style={styles.overallStats}>
                        <LinearGradient
                            colors={colors.gradientCard}
                            style={styles.statsGradient}
                        >
                            <Text style={styles.statsTitle}>All Time Stats</Text>
                            <View style={styles.statsRow}>
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
                                    <Text style={styles.statLabel}>Workout Days</Text>
                                </View>
                                <View style={styles.statDivider} />
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>{stats.totalExercises}</Text>
                                    <Text style={styles.statLabel}>Exercises</Text>
                                </View>
                                <View style={styles.statDivider} />
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>{stats.totalSets}</Text>
                                    <Text style={styles.statLabel}>Sets</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>
                )}

                {/* Workout History */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Workout Log</Text>

                    {workoutsByDate.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyEmoji}>📊</Text>
                            <Text style={styles.emptyTitle}>No workout history yet</Text>
                            <Text style={styles.emptySubtitle}>
                                Start logging your workouts to see them here!
                            </Text>
                        </View>
                    ) : (
                        workoutsByDate
                            .filter(d => !selectedDate || d.date === selectedDate)
                            .map(day => {
                                const dayStats = getDayStats(day.workouts);
                                return (
                                    <View key={day.date} style={styles.daySection}>
                                        <View style={styles.dayHeader}>
                                            <View>
                                                <Text style={styles.dayTitle}>{formatDate(day.date)}</Text>
                                                <Text style={styles.daySubtitle}>
                                                    {day.workouts.length} exercises • {dayStats.totalSets} sets
                                                </Text>
                                            </View>
                                            <View style={styles.dayCategories}>
                                                {dayStats.categories.slice(0, 3).map(cat => (
                                                    <View
                                                        key={cat}
                                                        style={[
                                                            styles.categoryDot,
                                                            { backgroundColor: categoryColors[cat] },
                                                        ]}
                                                    >
                                                        <Text style={styles.categoryDotEmoji}>
                                                            {categoryEmojis[cat]}
                                                        </Text>
                                                    </View>
                                                ))}
                                            </View>
                                        </View>
                                        {day.workouts.map(workout => (
                                            <ExerciseCard
                                                key={workout.id}
                                                workout={workout}
                                                onDelete={() => handleDeleteWorkout(workout.id)}
                                            />
                                        ))}
                                    </View>
                                );
                            })
                    )}
                </View>

                {/* Bottom padding */}
                <View style={styles.bottomPadding} />
            </ScrollView>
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
    dataActions: {
        flexDirection: 'row',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.lg,
    },
    dataActionButton: {
        flex: 1,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginHorizontal: spacing.xs,
    },
    dataActionGradient: {
        paddingVertical: spacing.sm,
        alignItems: 'center',
    },
    dataActionText: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
    },
    weekCalendar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.lg,
    },
    dayCard: {
        alignItems: 'center',
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        backgroundColor: colors.backgroundCard,
        minWidth: 44,
    },
    dayCardToday: {
        backgroundColor: colors.primary + '30',
        borderWidth: 1,
        borderColor: colors.primary,
    },
    dayCardSelected: {
        backgroundColor: colors.primary,
    },
    dayName: {
        ...typography.caption,
        color: colors.textMuted,
        marginBottom: 2,
    },
    dayNameToday: {
        color: colors.primary,
    },
    dayNumber: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    dayNumberToday: {
        color: colors.primary,
    },
    workoutDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.success,
        marginTop: 4,
    },
    workoutDotToday: {
        backgroundColor: colors.primary,
    },
    overallStats: {
        marginHorizontal: spacing.md,
        marginBottom: spacing.lg,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.2)',
    },
    statsGradient: {
        padding: spacing.lg,
    },
    statsTitle: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        ...typography.h2,
        color: colors.text,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255,255,255,0.1)',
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
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
        marginHorizontal: spacing.md,
        backgroundColor: colors.backgroundCard,
        borderRadius: borderRadius.lg,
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
        textAlign: 'center',
    },
    daySection: {
        marginBottom: spacing.lg,
    },
    dayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.sm,
    },
    dayTitle: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    daySubtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        marginTop: 2,
    },
    dayCategories: {
        flexDirection: 'row',
    },
    categoryDot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: -8,
        borderWidth: 2,
        borderColor: colors.background,
    },
    categoryDotEmoji: {
        fontSize: 12,
    },
    bottomPadding: {
        height: spacing.xl,
    },
});
