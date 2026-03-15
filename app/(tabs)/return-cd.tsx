/**
 * Return tab: select a borrowed CD and submit return.
 * Shows due date and overdue penalty; supports "Reset all borrowed".
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwipeableTabView } from '@/components/swipeable-tab-view';
import { useCD, getPenaltyForRecord } from '@/contexts/CDContext';
import { Colors, Radius, Spacing, cardShadow } from '@/constants/theme';
import type { BorrowedRecord } from '@/types';
import { ThemedText } from '@/components/themed-text';

/** Selectable borrowed-CD row; shows penalty badge when overdue. */
function BorrowedOption({
  record,
  onSelect,
  selected,
}: {
  record: BorrowedRecord;
  onSelect: () => void;
  selected: boolean;
}) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const penalty = getPenaltyForRecord(record);
  const due = new Date(record.dueDate);
  const isOverdue = due.getTime() < Date.now();
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.7}
      style={[
        styles.optionCard,
        cardShadow,
        {
          backgroundColor: c.card,
          borderWidth: 2,
          borderColor: selected ? c.tint : 'transparent',
          borderLeftWidth: 4,
          borderLeftColor: isOverdue ? c.danger : c.tint,
        },
      ]}>
      <View style={[styles.discIcon, { backgroundColor: c.tintMuted }]}>
        <MaterialIcons name="album" size={22} color={c.tint} />
      </View>
      <View style={styles.optionBody}>
        <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.optionTitle}>
          {record.cdTitle}
        </ThemedText>
        <ThemedText style={[styles.meta, { color: c.textSecondary }]}>
          {record.borrowerName}
        </ThemedText>
        <ThemedText style={[styles.meta, { color: c.textSecondary }]}>
          Due {due.toLocaleDateString()}
        </ThemedText>
        {isOverdue && penalty > 0 && (
          <View style={[styles.badge, { backgroundColor: c.warningMuted }]}>
            <ThemedText style={[styles.badgeText, { color: c.warning }]}>
              PHP {penalty} penalty
            </ThemedText>
          </View>
        )}
      </View>
      {selected && (
        <View style={[styles.checkWrap, { backgroundColor: c.tint }]}>
          <MaterialIcons name="check" size={18} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );
}

/** Return flow: list of borrowed CDs, Return CD button, and Reset all borrowed. */
export default function ReturnScreen() {
  const { data, returnCD, resetBorrowed } = useCD();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const c = Colors[colorScheme ?? 'light'];
  const [selected, setSelected] = useState<BorrowedRecord | null>(null);

  const handleResetBorrowed = () => {
    Alert.alert(
      'Reset borrowed list',
      'Clear all borrowed records and restore CD copies? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => { resetBorrowed(); setSelected(null); } },
      ]
    );
  };

  const handleReturn = () => {
    if (!selected) {
      Alert.alert('Select a CD', 'Please select a borrowed CD to return.');
      return;
    }
    const { penalty } = returnCD(selected);
    const message =
      penalty > 0
        ? `Returned. Overdue penalty: PHP ${penalty}`
        : 'Returned on time. No penalty.';
    Alert.alert('Returned', message);
    setSelected(null);
  };

  return (
    <SwipeableTabView tabIndex={2}>
    <ScrollView
      style={[styles.scroll, { backgroundColor: c.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: Math.max(Spacing.xxl, insets.bottom + Spacing.lg) },
      ]}
      showsVerticalScrollIndicator={false}>
      <ThemedText style={[styles.label, { color: c.text }]}>
        Select borrowed CD to return
      </ThemedText>
      {data.borrowed.length === 0 ? (
        <View style={[styles.emptyWrap, { backgroundColor: c.card }]}>
          <MaterialIcons name="inbox" size={28} color={c.icon} />
          <ThemedText style={[styles.emptyText, { color: c.textSecondary }]}>
            No CDs currently borrowed.
          </ThemedText>
        </View>
      ) : (
        <View style={styles.list}>
          {data.borrowed.map((record) => (
            <BorrowedOption
              key={record.id}
              record={record}
              selected={selected?.id === record.id}
              onSelect={() => setSelected(record)}
            />
          ))}
        </View>
      )}

      <TouchableOpacity
        onPress={handleReturn}
        style={[styles.button, { backgroundColor: c.tint }]}
        activeOpacity={0.85}>
        <MaterialIcons name="remove-circle-outline" size={22} color="#fff" />
        <ThemedText style={styles.buttonText}>Return CD</ThemedText>
      </TouchableOpacity>

      {data.borrowed.length > 0 && (
        <TouchableOpacity
          onPress={handleResetBorrowed}
          style={styles.resetButton}
          activeOpacity={0.7}>
          <MaterialIcons name="refresh" size={18} color={c.textSecondary} />
          <ThemedText style={[styles.resetButtonText, { color: c.textSecondary }]}>
            Reset all borrowed
          </ThemedText>
        </TouchableOpacity>
      )}

      <View style={styles.bottomPad} />
    </ScrollView>
    </SwipeableTabView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.lg },
  label: { fontSize: 15, fontWeight: '600', marginBottom: Spacing.md },
  list: { gap: Spacing.md },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    minHeight: 72,
  },
  discIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  optionBody: { flex: 1, minWidth: 0 },
  optionTitle: { fontSize: 16 },
  meta: { fontSize: 14, marginTop: 2 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    marginTop: Spacing.sm,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
  checkWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  emptyWrap: {
    paddingVertical: Spacing.xxl,
    borderRadius: Radius.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyText: { fontSize: 14 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xxl,
    paddingVertical: Spacing.lg,
    minHeight: 56,
    borderRadius: Radius.lg,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  resetButtonText: { fontSize: 14 },
  bottomPad: { height: Spacing.xxl },
});
