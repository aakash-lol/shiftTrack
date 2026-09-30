import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';
import { Button } from './Button';

export const LoadingView = ({ label = 'Loading…' }: { label?: string }) => (
  <View style={styles.center} accessibilityLiveRegion="polite">
    <ActivityIndicator size="large" color={colors.primary} />
    <Text style={styles.muted}>{label}</Text>
  </View>
);

export const ErrorView = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <View style={styles.center} accessibilityRole="alert">
    <Text style={styles.title}>Couldn’t load your shifts</Text>
    <Text style={styles.muted}>{message}</Text>
    <Button title="Try again" onPress={onRetry} style={styles.btn} />
  </View>
);

export const EmptyView = ({ onAdd }: { onAdd: () => void }) => (
  <View style={styles.center}>
    <Text style={styles.title}>No shifts this week</Text>
    <Text style={styles.muted}>Start a shift above or add one you’ve already worked.</Text>
    <Button title="Add a shift" variant="secondary" onPress={onAdd} style={styles.btn} />
  </View>
);

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm, flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  muted: { fontSize: 15, color: colors.muted, textAlign: 'center' },
  btn: { marginTop: spacing.md, alignSelf: 'stretch' },
});
