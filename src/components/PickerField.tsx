import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { colors, radius, spacing } from '../theme';

interface Props {
  label: string;
  value: Date;
  mode: 'date' | 'time';
  onChange: (d: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
}

export function PickerField({ label, value, mode, onChange, minimumDate, maximumDate }: Props) {
  const text =
    mode === 'date'
      ? value.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })
      : value.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value}
          mode={mode}
          display="compact"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={(_, d) => d && onChange(d)}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${text}. Tap to change`}
          style={styles.androidBtn}
          onPress={() =>
            DateTimePickerAndroid.open({
              value,
              mode,
              minimumDate,
              maximumDate,
              onChange: (e, d) => e.type === 'set' && d && onChange(d),
            })
          }
        >
          <Text style={styles.value}>{text}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 },
  label: { fontSize: 16, color: colors.ink },
  androidBtn: { backgroundColor: colors.bg, borderRadius: radius.sm, paddingVertical: 8, paddingHorizontal: spacing.md },
  value: { fontSize: 16, color: colors.ink, fontWeight: '600' },
});
