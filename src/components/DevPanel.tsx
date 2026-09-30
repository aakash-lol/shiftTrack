import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { devFlags } from '../api/mockServer';
import { colors, spacing } from '../theme';

/** Demo helper: forces the mock API to fail so the error states can be shown. */
export function DevPanel() {
  const [on, setOn] = useState(devFlags.simulateError);
  return (
    <View style={styles.row}>
      <Text style={styles.text}>Simulate API errors (demo)</Text>
      <Switch
        value={on}
        onValueChange={(v) => {
          devFlags.simulateError = v;
          setOn(v);
        }}
        trackColor={{ true: colors.primary }}
        accessibilityLabel="Simulate API errors"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md },
  text: { color: colors.muted, fontSize: 14 },
});
