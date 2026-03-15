/**
 * Borrow tab: enter borrower name, select a CD, submit borrow.
 * Uses KeyboardAvoidingView and SwipeableTabView for mobile UX.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwipeableTabView } from '@/components/swipeable-tab-view';
import { useCD } from '@/contexts/CDContext';
import { Colors, Radius, Spacing, cardShadow } from '@/constants/theme';
import type { CD } from '@/types';
import { ThemedText } from '@/components/themed-text';

/** Selectable CD row; disabled when no copies available. */
function CDOption({
  cd,
  onSelect,
  selected,
}: {
  cd: CD;
  onSelect: () => void;
  selected: boolean;
}) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const available = cd.availableCopies > 0;
  return (
    <TouchableOpacity
      onPress={available ? onSelect : undefined}
      activeOpacity={available ? 0.7 : 1}
      style={[
        styles.optionCard,
        cardShadow,
        {
          backgroundColor: c.card,
          borderWidth: 2,
          borderColor: selected ? c.tint : 'transparent',
          opacity: available ? 1 : 0.6,
        },
      ]}>
      <View style={[styles.discIcon, { backgroundColor: c.tintMuted }]}>
        <MaterialIcons
          name="album"
          size={22}
          color={available ? c.tint : c.icon}
        />
      </View>
      <View style={styles.optionBody}>
        <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.optionTitle}>
          {cd.title}
        </ThemedText>
        <ThemedText style={[styles.artist, { color: c.textSecondary }]} numberOfLines={1}>
          {cd.artist}
        </ThemedText>
        <ThemedText
          style={[
            styles.copies,
            { color: available ? c.success : c.danger },
          ]}>
          {available ? `${cd.availableCopies} available` : 'Not available'}
        </ThemedText>
      </View>
      {selected && (
        <View style={[styles.checkWrap, { backgroundColor: c.tint }]}>
          <MaterialIcons name="check" size={18} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );
}

/** Borrow flow: name input, CD list, and Borrow CD button. */
export default function BorrowScreen() {
  const { data, borrowCD } = useCD();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const c = Colors[colorScheme ?? 'light'];
  const [selectedCD, setSelectedCD] = useState<CD | null>(null);
  const [borrowerName, setBorrowerName] = useState('');

  const handleBorrow = () => {
    if (!selectedCD) {
      Alert.alert('Select a CD', 'Please select a CD to borrow.');
      return;
    }
    if (selectedCD.availableCopies < 1) {
      Alert.alert('CD not available', 'CD not available.');
      return;
    }
    const result = borrowCD(selectedCD, borrowerName || 'Unknown');
    if (result.success) {
      Alert.alert('Borrowed', result.message);
      setSelectedCD(null);
      setBorrowerName('');
    } else {
      Alert.alert('Cannot borrow', result.message);
    }
  };

  return (
    <SwipeableTabView tabIndex={1}>
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: c.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(Spacing.xxl, insets.bottom + Spacing.lg) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <ThemedText style={[styles.label, { color: c.text }]}>Borrower name</ThemedText>
        <TextInput
          style={[
            styles.input,
            cardShadow,
            {
              backgroundColor: c.card,
              color: c.text,
              borderColor: 'transparent',
            },
          ]}
          placeholder="Enter name"
          placeholderTextColor={c.textSecondary}
          value={borrowerName}
          onChangeText={setBorrowerName}
          autoCapitalize="words"
        />

        <ThemedText style={[styles.label, styles.labelTop, { color: c.text }]}>
          Select a CD
        </ThemedText>
        {data.cds.length === 0 ? (
          <View style={[styles.emptyWrap, { backgroundColor: c.card }]}>
            <MaterialIcons name="inbox" size={28} color={c.icon} />
            <ThemedText style={[styles.emptyText, { color: c.textSecondary }]}>
              No CDs in inventory.
            </ThemedText>
          </View>
        ) : (
          <View style={styles.list}>
            {data.cds.map((cd) => (
              <CDOption
                key={cd.id}
                cd={cd}
                selected={selectedCD?.id === cd.id}
                onSelect={() => setSelectedCD(cd)}
              />
            ))}
          </View>
        )}

        <TouchableOpacity
          onPress={handleBorrow}
          style={[styles.button, { backgroundColor: c.tint }]}
          activeOpacity={0.85}>
          <MaterialIcons name="add-circle-outline" size={22} color="#fff" />
          <ThemedText style={styles.buttonText}>Borrow CD</ThemedText>
        </TouchableOpacity>

        <View style={styles.bottomPad} />
      </ScrollView>
    </KeyboardAvoidingView>
    </SwipeableTabView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg },
  label: { fontSize: 15, fontWeight: '600', marginBottom: Spacing.sm },
  labelTop: { marginTop: Spacing.xl },
  input: {
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    fontSize: 16,
  },
  list: { gap: Spacing.md, marginTop: Spacing.sm },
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
  artist: { fontSize: 14, marginTop: 2 },
  copies: { fontSize: 13, fontWeight: '600', marginTop: 4 },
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
  bottomPad: { height: Spacing.xxl },
});
