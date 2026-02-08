// Quote Card Component - Displays motivational quote
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, typography } from '../theme';
import { MotivationQuote } from '../types';

interface QuoteCardProps {
    quote: MotivationQuote;
}

export const QuoteCard: React.FC<QuoteCardProps> = ({ quote }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();
    }, [quote]);

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                },
            ]}
        >
            <LinearGradient
                colors={colors.gradientPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
            >
                <View style={styles.quoteIconContainer}>
                    <Text style={styles.quoteIcon}>"</Text>
                </View>
                <Text style={styles.quoteText}>{quote.text}</Text>
                <Text style={styles.authorText}>— {quote.author}</Text>
            </LinearGradient>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: spacing.md,
        marginVertical: spacing.md,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    gradient: {
        padding: spacing.xl,
        paddingTop: spacing.lg,
    },
    quoteIconContainer: {
        marginBottom: -spacing.sm,
    },
    quoteIcon: {
        fontSize: 60,
        color: 'rgba(255,255,255,0.3)',
        fontWeight: '700',
        lineHeight: 60,
    },
    quoteText: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
        lineHeight: 28,
    },
    authorText: {
        ...typography.bodySmall,
        color: 'rgba(255,255,255,0.8)',
        fontStyle: 'italic',
        textAlign: 'right',
    },
});
