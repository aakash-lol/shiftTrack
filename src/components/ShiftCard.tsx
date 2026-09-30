import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Shift } from '../api/types';
import { colors, radius, spacing } from '../theme';
import { formatDateLabel, formatDuration, formatTime, workedMinutes } from '../utils/time';

export const ShiftCard = React.memo(function ShiftCard({ shift }: { shift: Shift }) {
  const active = shift.endTime === null;
  const times = active
    ? `${formatTime(shift.startTime)} – in progress`
    : `${formatTime(shift.startTime)} – ${formatTime(shift.endTime!)}`;
  const total = active ? 'Running' : formatDuration(workedMinutes(shift));
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`${formatDateLabel(shift.date)}, ${times}, break ${shift.breakMinutes} minutes, ${total}`}
    >
      <View style={styles.left}>
        <Text style={styles.date}>{formatDateLabel(shift.date)}</Text>
        <Text style={styles.times}>{times}</Text>
        <Text style={styles.meta}>Break {shift.breakMinutes} min</Text>
      </View>
      <Text style={[styles.total, active && { color: colors.active }]}>{total}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  left: { gap: 2 },
  date: { fontSize: 16, fontWeight: '700', color: colors.ink },
  times: { fontSize: 15, color: colors.ink },
  meta: { fontSize: 13, color: colors.muted },
  total: { fontSize: 20, fontWeight: '700', color: colors.primary, fontVariant: ['tabular-nums'] },
});
