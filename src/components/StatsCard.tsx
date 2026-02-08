// Stats Card Component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, typography } from '../theme';

interface StatItemProps {
    value: string | number;
    label: string;
    emoji: string;
}

export const StatItem: React.FC<StatItemProps> = ({ value, label, emoji }) => (
    <View style={styles.statItem}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

interface StatsCardProps {
    totalWorkouts: number;
    totalSets: number;
    totalExercises: number;
    currentStreak: number;
}

export const StatsCard: React.FC<StatsCardProps> = ({
    totalWorkouts,
    totalSets,
    totalExercises,
    currentStreak,
}) => {
    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['rgba(139, 92, 246, 0.15)', 'rgba(6, 182, 212, 0.15)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
            >
                <Text style={styles.title}>Your Progress</Text>
                <View style={styles.statsRow}>
                    <StatItem value={currentStreak} label="Day Streak" emoji="🔥" />
                    <StatItem value={totalWorkouts} label="Workouts" emoji="📅" />
                    <StatItem value={totalExercises} label="Exercises" emoji="💪" />
                    <StatItem value={totalSets} label="Total Sets" emoji="🎯" />
                </View>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: spacing.md,
        marginVertical: spacing.sm,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.3)',
    },
    gradient: {
        padding: spacing.lg,
    },
    title: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    emoji: {
        fontSize: 24,
        marginBottom: spacing.xs,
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
});
