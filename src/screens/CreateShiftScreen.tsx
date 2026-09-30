import React, { useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../api/client';
import { errorMessage } from '../api/errors';
import type { NewShift } from '../api/types';
import { Button } from '../components/Button';
import { PickerField } from '../components/PickerField';
import type { RootStackParamList } from '../navigation';
import { colors, radius, spacing } from '../theme';
import { addDays, combineDateAndTime, parseDateKey, startOfWeekKey, toDateKey } from '../utils/time';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateShift'>;

const atTime = (h: number, m = 0) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};

export default function CreateShiftScreen({ navigation }: Props) {
  const [date, setDate] = useState(new Date());
  const [start, setStart] = useState(() => atTime(9));
  const [end, setEnd] = useState(() => atTime(17));
  const [breakText, setBreakText] = useState('30');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  // The list only shows the current week, so only allow dates inside it.
  const { min, max } = useMemo(() => {
    const weekStart = startOfWeekKey();
    const last = parseDateKey(addDays(weekStart, 6));
    last.setHours(23, 59, 59, 999);
    return { min: parseDateKey(weekStart), max: last };
  }, []);

  const validate = (): { shift: NewShift } | { error: string } => {
    if (!/^\d{1,3}$/.test(breakText.trim())) return { error: 'Break must be a whole number of minutes.' };
    const breakMinutes = Number(breakText.trim());
    const dateKey = toDateKey(date);
    const s = combineDateAndTime(dateKey, start);
    const e = combineDateAndTime(dateKey, end);
    if (e <= s) return { error: 'End time must be after start time.' };
    if (breakMinutes >= (e.getTime() - s.getTime()) / 60000) return { error: 'Break must be shorter than the shift.' };
    return { shift: { date: dateKey, startTime: s.toISOString(), endTime: e.toISOString(), breakMinutes } };
  };

  const submit = async () => {
    if (submittingRef.current) return; // blocks double submission synchronously
    const result = validate();
    if ('error' in result) {
      setError(result.error);
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await api.createShift(result.shift);
      navigation.goBack(); // Shifts screen refreshes on focus
    } catch (e) {
      setError(errorMessage(e, 'Couldn’t save the shift. Please try again.'));
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.card}>
          <PickerField label="Date" mode="date" value={date} onChange={setDate} minimumDate={min} maximumDate={max} />
          <PickerField label="Start" mode="time" value={start} onChange={setStart} />
          <PickerField label="End" mode="time" value={end} onChange={setEnd} />
          <View style={styles.row}>
            <Text style={styles.label}>Break (min)</Text>
            <TextInput
              style={styles.breakInput}
              value={breakText}
              onChangeText={setBreakText}
              keyboardType="number-pad"
              maxLength={3}
              returnKeyType="done"
              onSubmitEditing={submit}
              accessibilityLabel="Break in minutes"
            />
          </View>
        </View>
        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
        <Button title="Save shift" onPress={submit} loading={submitting} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.md },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 },
  label: { fontSize: 16, color: colors.ink },
  breakInput: {
    minWidth: 72,
    textAlign: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  error: { color: colors.danger, backgroundColor: colors.dangerBg, padding: spacing.sm, borderRadius: radius.sm, fontSize: 14 },
});
