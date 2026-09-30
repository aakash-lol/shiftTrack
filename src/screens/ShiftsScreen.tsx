import React, { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../auth/AuthContext';
import { ActiveShiftCard } from '../components/ActiveShiftCard';
import { DevPanel } from '../components/DevPanel';
import { ShiftCard } from '../components/ShiftCard';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { useShifts } from '../hooks/useShifts';
import type { RootStackParamList } from '../navigation';
import { colors, radius, spacing } from '../theme';
import { formatDuration, formatWeekRange, startOfWeekKey, workedMinutes } from '../utils/time';

type Props = NativeStackScreenProps<RootStackParamList, 'Shifts'>;

export default function ShiftsScreen({ navigation }: Props) {
  const { user, signOut } = useAuth();
  const weekStart = useMemo(() => startOfWeekKey(), []);
  const { shifts, status, error, refreshing, load } = useShifts(weekStart);

  // Initial load shows a spinner; returning to the screen refreshes silently.
  const loadedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      load(loadedOnce.current ? 'silent' : 'initial');
      loadedOnce.current = true;
    }, [load]),
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <Pressable accessibilityRole="button" accessibilityLabel="Log out" onPress={signOut} hitSlop={12}>
          <Text style={styles.headerBtn}>Log out</Text>
        </Pressable>
      ),
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add shift"
          onPress={() => navigation.navigate('CreateShift')}
          hitSlop={12}
        >
          <Text style={styles.headerBtn}>Add</Text>
        </Pressable>
      ),
    });
  }, [navigation, signOut]);

  const active = shifts.find((s) => s.endTime === null);
  const totalMinutes = useMemo(
    () => shifts.filter((s) => s.endTime).reduce((sum, s) => sum + workedMinutes(s), 0),
    [shifts],
  );
  const ordered = useMemo(() => [...shifts].reverse(), [shifts]);

  if (status === 'loading') return <LoadingView label="Loading shifts…" />;
  if (status === 'error' && shifts.length === 0) {
    return <ErrorView message={error ?? ''} onRetry={() => load('initial')} />;
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[styles.content, ordered.length === 0 && { flexGrow: 1 }]}
      data={ordered}
      keyExtractor={(s) => s.id}
      renderItem={({ item }) => <ShiftCard shift={item} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('pull')} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.greeting}>Hi, {user?.name}</Text>
          {status === 'error' && (
            <Pressable style={styles.banner} onPress={() => load('silent')} accessibilityRole="button">
              <Text style={styles.bannerText}>{error} Tap to retry.</Text>
            </Pressable>
          )}
          <ActiveShiftCard active={active} onChanged={() => load('silent')} />
          <View style={styles.weekRow}>
            <Text style={styles.week}>This week · {formatWeekRange(weekStart)}</Text>
            <Text style={styles.total}>{formatDuration(totalMinutes)}</Text>
          </View>
        </View>
      }
      ListEmptyComponent={<EmptyView onAdd={() => navigation.navigate('CreateShift')} />}
      ListFooterComponent={<DevPanel />}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.bg },
  content: { padding: spacing.md },
  header: { gap: spacing.md, marginBottom: spacing.md },
  greeting: { fontSize: 26, fontWeight: '800', color: colors.ink },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: spacing.sm },
  week: { fontSize: 15, fontWeight: '600', color: colors.muted },
  total: { fontSize: 15, fontWeight: '700', color: colors.primary },
  headerBtn: { color: colors.primary, fontSize: 17, fontWeight: '600' },
  banner: { backgroundColor: colors.dangerBg, borderRadius: radius.sm, padding: spacing.sm },
  bannerText: { color: colors.danger, fontSize: 14 },
});
