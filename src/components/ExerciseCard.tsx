// Exercise Card Component - Displays a workout log entry
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, typography, categoryColors, categoryEmojis } from '../theme';
import { WorkoutLog } from '../types';

interface ExerciseCardProps {
    workout: WorkoutLog;
    onPress?: () => void;
    onDelete?: () => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
    workout,
    onPress,
    onDelete,
}) => {
    const categoryColor = categoryColors[workout.category] || colors.primary;
    const emoji = categoryEmojis[workout.category] || '🏋️';

    const totalWeight = workout.sets.reduce((acc, set) => acc + set.weight * set.reps, 0);
    const totalReps = workout.sets.reduce((acc, set) => acc + set.reps, 0);

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && styles.pressed,
            ]}
            onPress={onPress}
        >
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.titleRow}>
                        <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20' }]}>
                            <Text style={styles.emoji}>{emoji}</Text>
                            <Text style={[styles.categoryText, { color: categoryColor }]}>
                                {workout.category}
                            </Text>
                        </View>
                        {onDelete && (
                            <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
                                <Text style={styles.deleteBtnText}>✕</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <Text style={styles.exerciseName}>{workout.exerciseName}</Text>
                </View>

                <View style={styles.setsContainer}>
                    {workout.sets.map((set, index) => (
                        <View key={set.id} style={styles.setRow}>
                            <View style={styles.setNumber}>
                                <Text style={styles.setNumberText}>{index + 1}</Text>
                            </View>
                            <Text style={styles.setText}>
                                {set.weight} {set.unit} × {set.reps} reps
                            </Text>
                        </View>
                    ))}
                </View>

                <View style={styles.footer}>
                    <View style={styles.statBadge}>
                        <Text style={styles.statLabel}>Volume</Text>
                        <Text style={styles.statValue}>{totalWeight.toLocaleString()} {workout.sets[0]?.unit || 'kg'}</Text>
                    </View>
                    <View style={styles.statBadge}>
                        <Text style={styles.statLabel}>Total Reps</Text>
                        <Text style={styles.statValue}>{totalReps}</Text>
                    </View>
                    <View style={styles.statBadge}>
                        <Text style={styles.statLabel}>Sets</Text>
                        <Text style={styles.statValue}>{workout.sets.length}</Text>
                    </View>
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: spacing.md,
        marginVertical: spacing.sm,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.backgroundCard,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        overflow: 'hidden',
    },
    pressed: {
        opacity: 0.9,
        transform: [{ scale: 0.98 }],
    },
    content: {
        padding: spacing.md,
    },
    header: {
        marginBottom: spacing.md,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    emoji: {
        fontSize: 14,
        marginRight: spacing.xs,
    },
    categoryText: {
        ...typography.caption,
        fontWeight: '600',
    },
    deleteBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteBtnText: {
        color: colors.error,
        fontSize: 14,
        fontWeight: '600',
    },
    exerciseName: {
        ...typography.h3,
        color: colors.text,
    },
    setsContainer: {
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: borderRadius.md,
        padding: spacing.sm,
        marginBottom: spacing.md,
    },
    setRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.xs,
    },
    setNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.primary + '30',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    setNumberText: {
        ...typography.caption,
        color: colors.primary,
        fontWeight: '600',
    },
    setText: {
        ...typography.body,
        color: colors.textSecondary,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statBadge: {
        alignItems: 'center',
        flex: 1,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textMuted,
        marginBottom: 2,
    },
    statValue: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
    },
});
