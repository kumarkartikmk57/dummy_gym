// Add Exercise Modal Component
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Pressable,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, typography, categoryColors, categoryEmojis } from '../theme';
import { ExerciseCategory, WorkoutLog, WorkoutSet } from '../types';
import { categories, exercisePresets, getExercisesByCategory } from '../data/exercises';
import { generateId, getTodayDate } from '../storage';

interface AddExerciseModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (workout: WorkoutLog) => void;
}

export const AddExerciseModal: React.FC<AddExerciseModalProps> = ({
    visible,
    onClose,
    onSave,
}) => {
    const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory>('Chest');
    const [exerciseName, setExerciseName] = useState('');
    const [customExercise, setCustomExercise] = useState('');
    const [sets, setSets] = useState<{ weight: string; reps: string }[]>([
        { weight: '', reps: '' },
    ]);
    const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
    const [step, setStep] = useState<1 | 2>(1);

    const resetForm = () => {
        setSelectedCategory('Chest');
        setExerciseName('');
        setCustomExercise('');
        setSets([{ weight: '', reps: '' }]);
        setStep(1);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const addSet = () => {
        const lastSet = sets[sets.length - 1];
        setSets([...sets, { weight: lastSet.weight, reps: lastSet.reps }]);
    };

    const removeSet = (index: number) => {
        if (sets.length > 1) {
            setSets(sets.filter((_, i) => i !== index));
        }
    };

    const updateSet = (index: number, field: 'weight' | 'reps', value: string) => {
        const newSets = [...sets];
        newSets[index][field] = value;
        setSets(newSets);
    };

    const handleSave = () => {
        const finalExerciseName = exerciseName || customExercise;
        if (!finalExerciseName) return;

        const workoutSets: WorkoutSet[] = sets
            .filter(s => s.weight && s.reps)
            .map(s => ({
                id: generateId(),
                weight: parseFloat(s.weight) || 0,
                reps: parseInt(s.reps) || 0,
                unit,
            }));

        if (workoutSets.length === 0) return;

        const workout: WorkoutLog = {
            id: generateId(),
            exerciseName: finalExerciseName,
            category: selectedCategory,
            sets: workoutSets,
            date: getTodayDate(),
        };

        onSave(workout);
        handleClose();
    };

    const categoryExercises = getExercisesByCategory(selectedCategory);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.overlay}
            >
                <View style={styles.modal}>
                    <LinearGradient
                        colors={[colors.backgroundLight, colors.background]}
                        style={styles.gradient}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                                <Text style={styles.closeBtnText}>✕</Text>
                            </TouchableOpacity>
                            <Text style={styles.title}>
                                {step === 1 ? 'Select Exercise' : 'Log Your Sets'}
                            </Text>
                            <View style={styles.placeholder} />
                        </View>

                        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                            {step === 1 ? (
                                <>
                                    {/* Category Selection */}
                                    <Text style={styles.sectionTitle}>Category</Text>
                                    <ScrollView
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        style={styles.categoryScroll}
                                    >
                                        {categories.map(cat => (
                                            <TouchableOpacity
                                                key={cat}
                                                style={[
                                                    styles.categoryChip,
                                                    selectedCategory === cat && styles.categoryChipActive,
                                                    { borderColor: categoryColors[cat] },
                                                ]}
                                                onPress={() => {
                                                    setSelectedCategory(cat);
                                                    setExerciseName('');
                                                }}
                                            >
                                                <Text style={styles.categoryEmoji}>{categoryEmojis[cat]}</Text>
                                                <Text
                                                    style={[
                                                        styles.categoryChipText,
                                                        selectedCategory === cat && { color: categoryColors[cat] },
                                                    ]}
                                                >
                                                    {cat}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>

                                    {/* Exercise Selection */}
                                    <Text style={styles.sectionTitle}>Exercise</Text>
                                    <View style={styles.exerciseGrid}>
                                        {categoryExercises.map(exercise => (
                                            <TouchableOpacity
                                                key={exercise.name}
                                                style={[
                                                    styles.exerciseChip,
                                                    exerciseName === exercise.name && styles.exerciseChipActive,
                                                ]}
                                                onPress={() => {
                                                    setExerciseName(exercise.name);
                                                    setCustomExercise('');
                                                }}
                                            >
                                                <Text
                                                    style={[
                                                        styles.exerciseChipText,
                                                        exerciseName === exercise.name && styles.exerciseChipTextActive,
                                                    ]}
                                                >
                                                    {exercise.name}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>

                                    {/* Custom Exercise */}
                                    <Text style={styles.sectionTitle}>Or Add Custom</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Custom exercise name..."
                                        placeholderTextColor={colors.textMuted}
                                        value={customExercise}
                                        onChangeText={text => {
                                            setCustomExercise(text);
                                            setExerciseName('');
                                        }}
                                    />

                                    {/* Next Button */}
                                    <TouchableOpacity
                                        style={[
                                            styles.nextBtn,
                                            !(exerciseName || customExercise) && styles.nextBtnDisabled,
                                        ]}
                                        onPress={() => setStep(2)}
                                        disabled={!(exerciseName || customExercise)}
                                    >
                                        <LinearGradient
                                            colors={
                                                exerciseName || customExercise
                                                    ? colors.gradientPrimary
                                                    : ['#4B5563', '#374151']
                                            }
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={styles.nextBtnGradient}
                                        >
                                            <Text style={styles.nextBtnText}>Next: Add Sets →</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <>
                                    {/* Selected Exercise */}
                                    <View style={styles.selectedExercise}>
                                        <Text style={styles.selectedEmoji}>
                                            {categoryEmojis[selectedCategory]}
                                        </Text>
                                        <Text style={styles.selectedName}>
                                            {exerciseName || customExercise}
                                        </Text>
                                        <TouchableOpacity onPress={() => setStep(1)}>
                                            <Text style={styles.changeText}>Change</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Unit Toggle */}
                                    <View style={styles.unitToggle}>
                                        <TouchableOpacity
                                            style={[styles.unitBtn, unit === 'kg' && styles.unitBtnActive]}
                                            onPress={() => setUnit('kg')}
                                        >
                                            <Text
                                                style={[
                                                    styles.unitBtnText,
                                                    unit === 'kg' && styles.unitBtnTextActive,
                                                ]}
                                            >
                                                KG
                                            </Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.unitBtn, unit === 'lbs' && styles.unitBtnActive]}
                                            onPress={() => setUnit('lbs')}
                                        >
                                            <Text
                                                style={[
                                                    styles.unitBtnText,
                                                    unit === 'lbs' && styles.unitBtnTextActive,
                                                ]}
                                            >
                                                LBS
                                            </Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Sets */}
                                    <Text style={styles.sectionTitle}>Sets</Text>
                                    {sets.map((set, index) => (
                                        <View key={index} style={styles.setRow}>
                                            <View style={styles.setNumber}>
                                                <Text style={styles.setNumberText}>{index + 1}</Text>
                                            </View>
                                            <TextInput
                                                style={styles.setInput}
                                                placeholder="Weight"
                                                placeholderTextColor={colors.textMuted}
                                                keyboardType="numeric"
                                                value={set.weight}
                                                onChangeText={v => updateSet(index, 'weight', v)}
                                            />
                                            <Text style={styles.setX}>×</Text>
                                            <TextInput
                                                style={styles.setInput}
                                                placeholder="Reps"
                                                placeholderTextColor={colors.textMuted}
                                                keyboardType="numeric"
                                                value={set.reps}
                                                onChangeText={v => updateSet(index, 'reps', v)}
                                            />
                                            {sets.length > 1 && (
                                                <TouchableOpacity
                                                    onPress={() => removeSet(index)}
                                                    style={styles.removeSetBtn}
                                                >
                                                    <Text style={styles.removeSetText}>−</Text>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    ))}

                                    <TouchableOpacity onPress={addSet} style={styles.addSetBtn}>
                                        <Text style={styles.addSetText}>+ Add Set</Text>
                                    </TouchableOpacity>

                                    {/* Save Button */}
                                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                                        <LinearGradient
                                            colors={colors.gradientSuccess}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={styles.saveBtnGradient}
                                        >
                                            <Text style={styles.saveBtnText}>💪 Save Exercise</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </>
                            )}
                        </ScrollView>
                    </LinearGradient>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    modal: {
        height: '90%',
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        overflow: 'hidden',
    },
    gradient: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeBtnText: {
        color: colors.text,
        fontSize: 18,
    },
    title: {
        ...typography.h3,
        color: colors.text,
    },
    placeholder: {
        width: 36,
    },
    content: {
        flex: 1,
        padding: spacing.md,
    },
    sectionTitle: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginBottom: spacing.sm,
        marginTop: spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    categoryScroll: {
        marginHorizontal: -spacing.md,
        paddingHorizontal: spacing.md,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginRight: spacing.sm,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    categoryChipActive: {
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
    },
    categoryEmoji: {
        fontSize: 16,
        marginRight: spacing.xs,
    },
    categoryChipText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    exerciseGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    exerciseChip: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    exerciseChipActive: {
        backgroundColor: colors.primary + '30',
        borderColor: colors.primary,
    },
    exerciseChipText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    exerciseChipTextActive: {
        color: colors.text,
        fontWeight: '600',
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.text,
        ...typography.body,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    nextBtn: {
        marginTop: spacing.xl,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    nextBtnDisabled: {
        opacity: 0.6,
    },
    nextBtnGradient: {
        padding: spacing.md,
        alignItems: 'center',
    },
    nextBtnText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    selectedExercise: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
    },
    selectedEmoji: {
        fontSize: 24,
        marginRight: spacing.sm,
    },
    selectedName: {
        ...typography.h3,
        color: colors.text,
        flex: 1,
    },
    changeText: {
        ...typography.bodySmall,
        color: colors.primary,
    },
    unitToggle: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: borderRadius.md,
        padding: spacing.xs,
        marginBottom: spacing.md,
    },
    unitBtn: {
        flex: 1,
        padding: spacing.sm,
        alignItems: 'center',
        borderRadius: borderRadius.sm,
    },
    unitBtnActive: {
        backgroundColor: colors.primary,
    },
    unitBtnText: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    unitBtnTextActive: {
        color: colors.text,
    },
    setRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.sm,
        gap: spacing.sm,
    },
    setNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.primary + '30',
        alignItems: 'center',
        justifyContent: 'center',
    },
    setNumberText: {
        ...typography.body,
        color: colors.primary,
        fontWeight: '600',
    },
    setInput: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: borderRadius.md,
        padding: spacing.sm,
        color: colors.text,
        ...typography.body,
        textAlign: 'center',
    },
    setX: {
        color: colors.textMuted,
        ...typography.body,
    },
    removeSetBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeSetText: {
        color: colors.error,
        fontSize: 20,
        fontWeight: '600',
    },
    addSetBtn: {
        padding: spacing.md,
        alignItems: 'center',
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.primary + '50',
        borderStyle: 'dashed',
        marginTop: spacing.sm,
    },
    addSetText: {
        ...typography.body,
        color: colors.primary,
    },
    saveBtn: {
        marginTop: spacing.xl,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    saveBtnGradient: {
        padding: spacing.md,
        alignItems: 'center',
    },
    saveBtnText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
});
