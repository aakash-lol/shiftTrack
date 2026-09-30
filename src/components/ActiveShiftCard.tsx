import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import { errorMessage } from '../api/errors';
import type { Shift } from '../api/types';
import { useNow } from '../hooks/useNow';
import { colors, radius, spacing } from '../theme';
import { formatTime, formatTimer, toDateKey } from '../utils/time';
import { Button } from './Button';

interface Props {
  active: Shift | undefined;
  onChanged: () => Promise<void> | void;
}

export function ActiveShiftCard({ active, onChanged }: Props) {
  const now = useNow(!!active);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false); // synchronous guard against double taps

  const run = async (fn: () => Promise<unknown>, failTitle: string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await fn();
      await onChanged();
    } catch (e) {
      Alert.alert(failTitle, errorMessage(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const start = () =>
    run(() => {
      const t = new Date();
      return api.createShift({ date: toDateKey(t), startTime: t.toISOString(), endTime: null, breakMinutes: 0 });
    }, 'Couldn’t start shift');

  const end = () =>
    Alert.alert('End shift?', 'This will save your finish time as now.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End shift',
        style: 'destructive',
        onPress: () =>
          run(() => api.updateShift(active!.id, { endTime: new Date().toISOString() }), 'Couldn’t end shift'),
      },
    ]);

  if (!active) {
    return (
      <View style={styles.card}>
        <Text style={styles.label}>No active shift</Text>
        <Button title="Start shift" onPress={start} loading={busy} />
      </View>
    );
  }

  const elapsed = formatTimer(now - Date.parse(active.startTime));
  return (
    <View style={[styles.card, styles.activeCard]}>
      <Text style={[styles.label, { color: colors.active }]}>Shift in progress · since {formatTime(active.startTime)}</Text>
      <Text style={styles.timer} accessibilityLabel={`Elapsed time ${elapsed}`}>
        {elapsed}
      </Text>
      <Button title="End shift" variant="danger" onPress={end} loading={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  activeCard: { backgroundColor: colors.activeBg, borderColor: '#F3D48A' },
  label: { fontSize: 15, fontWeight: '600', color: colors.muted },
  timer: { fontSize: 48, fontWeight: '700', color: colors.ink, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
