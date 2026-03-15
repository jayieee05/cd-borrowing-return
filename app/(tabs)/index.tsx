/**
 * Library (Home) tab: stats, available CDs, and currently borrowed CDs.
 * Wrapped in SwipeableTabView for horizontal swipe navigation on mobile.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useWindowDimensions,
  ScrollView,
  StyleSheet,
  View,
  ActivityIndicator,
} from 'react-native';

import { SwipeableTabView } from '@/components/swipeable-tab-view';
import { useCD, getPenaltyForRecord } from '@/contexts/CDContext';
import { Colors, Radius, Spacing, cardShadow } from '@/constants/theme';
import type { BorrowedRecord, CD } from '@/types';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

/** Summary card for total income or total borrow count. */
function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  icon?: 'payments' | 'history';
}) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  return (
    <View
      style={[
        styles.statCard,
        cardShadow,
        {
          backgroundColor: c.card,
          borderLeftWidth: 4,
          borderLeftColor: accent ? c.success : c.tint,
        },
      ]}>
      {icon != null && (
        <View style={[styles.statIconWrap, { backgroundColor: accent ? c.successMuted : c.tintMuted }]}>
          <MaterialIcons
            name={icon}
            size={20}
            color={accent ? c.success : c.tint}
          />
        </View>
      )}
      <ThemedText style={[styles.statLabel, { color: c.textSecondary }]}>{label}</ThemedText>
      <ThemedText
        type="defaultSemiBold"
        style={[styles.statValue, accent ? { color: c.success } : { color: c.text }]}>
        {value}
      </ThemedText>
    </View>
  );
}

/** Single CD row: title, artist, availability badge. */
function CDCard({ cd }: { cd: CD }) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const available = cd.availableCopies > 0;
  return (
    <View style={[styles.card, cardShadow, { backgroundColor: c.card }]}>
      <View style={styles.cardRow}>
        <View style={[styles.discIcon, { backgroundColor: c.tintMuted }]}>
          <MaterialIcons name="album" size={24} color={c.tint} />
        </View>
        <View style={styles.cardBody}>
          <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.cardTitle}>
            {cd.title}
          </ThemedText>
          <ThemedText style={[styles.artist, { color: c.textSecondary }]} numberOfLines={1}>
            {cd.artist}
          </ThemedText>
          <View
            style={[
              styles.badge,
              available ? { backgroundColor: c.successMuted } : { backgroundColor: c.dangerMuted },
            ]}>
            <ThemedText
              style={[
                styles.badgeText,
                { color: available ? c.success : c.danger },
              ]}>
              {available ? `${cd.availableCopies} available` : 'Unavailable'}
            </ThemedText>
          </View>
        </View>
      </View>
    </View>
  );
}

/** Single borrowed CD row: title, borrower, due date, overdue penalty if any. */
function BorrowedCard({ record }: { record: BorrowedRecord }) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const penalty = getPenaltyForRecord(record);
  const due = new Date(record.dueDate);
  const isOverdue = due.getTime() < Date.now();
  return (
    <View
      style={[
        styles.card,
        cardShadow,
        {
          backgroundColor: c.card,
          borderLeftWidth: 4,
          borderLeftColor: isOverdue ? c.danger : c.tint,
        },
      ]}>
      <View style={styles.cardRow}>
        <View style={[styles.discIcon, { backgroundColor: c.tintMuted }]}>
          <MaterialIcons name="album" size={24} color={c.tint} />
        </View>
        <View style={styles.cardBody}>
          <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.cardTitle}>
            {record.cdTitle}
          </ThemedText>
          <ThemedText style={[styles.artist, { color: c.textSecondary }]}>
            {record.borrowerName}
          </ThemedText>
          <ThemedText style={[styles.meta, { color: c.textSecondary }]}>
            Due {due.toLocaleDateString()}
            {isOverdue && (
              <ThemedText style={{ color: c.danger, fontWeight: '600' }}> · Overdue</ThemedText>
            )}
          </ThemedText>
          {penalty > 0 && (
            <View style={[styles.badge, { backgroundColor: c.warningMuted }]}>
              <ThemedText style={[styles.badgeText, { color: c.warning }]}>
                PHP {penalty} penalty
              </ThemedText>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

/** Section title with accent bar (e.g. "Available CDs", "Borrowed CDs"). */
function SectionHeader({ title }: { title: string }) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  return (
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionAccent, { backgroundColor: c.tint }]} />
      <ThemedText type="subtitle" style={[styles.sectionTitle, { color: c.text }]}>
        {title}
      </ThemedText>
    </View>
  );
}

/** Main Library screen: stats, available list, borrowed list. */
export default function HomeScreen() {
  const { data, isLoading } = useCD();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const c = Colors[colorScheme ?? 'light'];
  const isNarrow = width < 400;

  if (isLoading) {
    return (
      <SwipeableTabView tabIndex={0}>
        <ThemedView style={styles.centered}>
          <ActivityIndicator size="large" color={c.tint} />
          <ThemedText style={[styles.loadingText, { color: c.textSecondary }]}>
            Loading library…
          </ThemedText>
        </ThemedView>
      </SwipeableTabView>
    );
  }

  return (
    <SwipeableTabView tabIndex={0}>
    <ScrollView
      style={[styles.scroll, { backgroundColor: c.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingBottom: Math.max(Spacing.xxl, insets.bottom + Spacing.lg),
          paddingTop: insets.top > 0 ? Spacing.sm : Spacing.lg,
        },
      ]}
      showsVerticalScrollIndicator={false}>
      <View style={[styles.statsRow, isNarrow && styles.statsRowColumn]}>
        <StatCard
          label="Total income"
          value={`PHP ${data.totalIncome}`}
          accent
          icon="payments"
        />
        <StatCard
          label="Borrowed (all time)"
          value={data.totalBorrowCount}
          icon="history"
        />
      </View>

      <SectionHeader title="Available CDs" />
      {data.cds.length === 0 ? (
        <EmptyState message="No CDs in inventory." />
      ) : (
        <View style={styles.cardList}>
          {data.cds.map((cd) => (
            <CDCard key={cd.id} cd={cd} />
          ))}
        </View>
      )}

      <SectionHeader title="Borrowed CDs" />
      {data.borrowed.length === 0 ? (
        <EmptyState message="No CDs currently borrowed." />
      ) : (
        <View style={styles.cardList}>
          {data.borrowed.map((record) => (
            <BorrowedCard key={record.id} record={record} />
          ))}
        </View>
      )}

      <View style={styles.bottomPad} />
    </ScrollView>
    </SwipeableTabView>
  );
}

/** Placeholder when a list has no items. */
function EmptyState({ message }: { message: string }) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  return (
    <View style={[styles.emptyWrap, { backgroundColor: c.card }]}>
      <MaterialIcons name="inbox" size={32} color={c.icon} />
      <ThemedText style={[styles.emptyText, { color: c.textSecondary }]}>{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.lg },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  loadingText: { fontSize: 15 },
  statsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xxl },
  statsRowColumn: { flexDirection: 'column' },
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statLabel: { fontSize: 13, marginBottom: 2 },
  statValue: { fontSize: 20, letterSpacing: 0.3 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, marginTop: Spacing.lg },
  sectionAccent: { width: 4, height: 20, borderRadius: 2, marginRight: Spacing.sm },
  sectionTitle: { fontSize: 18 },
  cardList: { gap: Spacing.md },
  card: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start' },
  discIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  cardBody: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 16 },
  artist: { fontSize: 14, marginTop: 2 },
  meta: { fontSize: 13, marginTop: 4 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    marginTop: Spacing.sm,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
  emptyWrap: {
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyText: { fontSize: 14 },
  bottomPad: { height: Spacing.xxl },
});
