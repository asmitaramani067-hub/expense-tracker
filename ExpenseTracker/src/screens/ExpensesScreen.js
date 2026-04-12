import React, { useEffect, useState, useCallback } from 'react';
import {
  View, SectionList, Text, StyleSheet,
  RefreshControl, Alert, TextInput, TouchableOpacity, ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ExpenseCard from '../components/ExpenseCard';
import EditExpenseModal from '../components/EditExpenseModal';
import Loader from '../components/Loader';
import { getExpenses, deleteExpense } from '../services/api';
import { COLORS } from '../utils/colors';
import { PERIODS, filterByPeriod, sumExpenses, getPeriodLabel } from '../utils/dateFilters';

const CATEGORIES = ['All', 'Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];

function groupByDate(expenses) {
  const groups = {};
  expenses.forEach((e) => {
    const d = new Date(e.date || e.createdAt);
    const key = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });
  return Object.entries(groups).map(([title, data]) => ({ title, data }));
}

export default function ExpensesScreen() {
  const [allExpenses, setAllExpenses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePeriod, setActivePeriod] = useState('this_month');
  const [editItem, setEditItem] = useState(null);
  const [showPeriods, setShowPeriods] = useState(false);

  const loadAll = useCallback(async () => {
    const data = await getExpenses();
    setAllExpenses(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => { loadAll().finally(() => setLoading(false)); }, [loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Expense', 'Remove this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await deleteExpense(id); loadAll(); },
      },
    ]);
  };

  // Apply filters client-side
  let filtered = filterByPeriod(allExpenses, activePeriod);
  if (activeCategory !== 'All') filtered = filtered.filter(e => e.category === activeCategory);
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(e =>
      (e.note || '').toLowerCase().includes(q) ||
      (e.category || '').toLowerCase().includes(q)
    );
  }

  const total = sumExpenses(filtered);
  const sections = groupByDate(filtered);

  if (loading) return <Loader message="Loading expenses..." />;

  return (
    <View style={styles.root}>
      {/* Search */}
      <View style={styles.searchBox}>
        <Icon name="magnify" size={20} color={COLORS.subtext} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search expenses..."
          placeholderTextColor={COLORS.subtext}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="close-circle" size={18} color={COLORS.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* Period selector row */}
      <View style={styles.periodRow}>
        <TouchableOpacity
          style={styles.periodBtn}
          onPress={() => setShowPeriods(v => !v)}
        >
          <Icon name="calendar-range" size={16} color={COLORS.primary} style={{ marginRight: 4 }} />
          <Text style={styles.periodBtnText}>{getPeriodLabel(activePeriod)}</Text>
          <Text style={styles.periodBtnChevron}>{showPeriods ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {filtered.length > 0 && (
          <View style={styles.totalBadge}>
            <Text style={styles.totalBadgeText}>₹{total.toLocaleString('en-IN')}</Text>
          </View>
        )}
      </View>

      {/* Period dropdown */}
      {showPeriods && (
        <View style={styles.periodDropdown}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={[styles.periodOption, activePeriod === p.key && styles.periodOptionActive]}
              onPress={() => { setActivePeriod(p.key); setShowPeriods(false); }}
            >
              <Text style={[styles.periodOptionText, activePeriod === p.key && styles.periodOptionTextActive]}>
                {p.label}
              </Text>
              {activePeriod === p.key && <Text style={styles.periodCheck}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Category filter */}
      <View style={styles.filterScroll}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, activeCategory === cat && styles.chipActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Count */}
      {filtered.length > 0 && (
        <Text style={styles.countText}>{filtered.length} expense{filtered.length !== 1 ? 's' : ''}</Text>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item._id || item.createdAt}
        renderItem={({ item }) => (
          <ExpenseCard item={item} onDelete={handleDelete} onEdit={setEditItem} />
        )}
        renderSectionHeader={({ section: { title, data } }) => (
          <View style={styles.dateHeader}>
            <Text style={styles.dateHeaderText}>{title}</Text>
            <Text style={styles.dateHeaderTotal}>
              ₹{sumExpenses(data).toLocaleString('en-IN')}
            </Text>
          </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💸</Text>
            <Text style={styles.emptyText}>No expenses found</Text>
            <Text style={styles.emptyHint}>
              {search || activeCategory !== 'All'
                ? 'Try a different search or filter'
                : `No spending in ${getPeriodLabel(activePeriod).toLowerCase()}`}
            </Text>
          </View>
        }
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : { paddingBottom: 24 }}
        stickySectionHeadersEnabled={false}
      />

      <EditExpenseModal
        visible={!!editItem}
        expense={editItem}
        onClose={() => setEditItem(null)}
        onSaved={loadAll}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },

  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 16,
    marginHorizontal: 16, marginTop: 12, marginBottom: 8,
    paddingHorizontal: 14, paddingVertical: 12,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  clearBtn: { fontSize: 14, color: COLORS.subtext, paddingLeft: 8 },

  periodRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: 16, marginBottom: 4,
  },
  periodBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.white, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1.5, borderColor: COLORS.primary,
    flex: 1, marginRight: 10,
  },
  periodBtnIcon: { fontSize: 14 },
  periodBtnText: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.primary },
  periodBtnChevron: { fontSize: 10, color: COLORS.primary },
  totalBadge: {
    backgroundColor: COLORS.primary, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  totalBadgeText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  periodDropdown: {
    backgroundColor: COLORS.white, borderRadius: 16, marginHorizontal: 16,
    marginBottom: 8, elevation: 6, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 12,
    overflow: 'hidden',
  },
  periodOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  periodOptionActive: { backgroundColor: COLORS.primaryLight },
  periodOptionText: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  periodOptionTextActive: { color: COLORS.primary, fontWeight: '800' },
  periodCheck: { fontSize: 14, color: COLORS.primary, fontWeight: '800' },

  filterScroll: { height: 48, marginBottom: 4 },
  filterContent: { paddingHorizontal: 16, alignItems: 'center', flexDirection: 'row' },
  chip: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.subtext, fontWeight: 'normal' },
  chipTextActive: { color: '#fff' },

  countText: { fontSize: 12, color: COLORS.subtext, marginHorizontal: 16, marginBottom: 4, fontWeight: '600' },

  dateHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, marginTop: 16, marginBottom: 4,
  },
  dateHeaderText: { fontSize: 13, fontWeight: '800', color: COLORS.subtext, textTransform: 'uppercase', letterSpacing: 0.5 },
  dateHeaderTotal: { fontSize: 13, fontWeight: '800', color: COLORS.text },

  empty: { alignItems: 'center', marginTop: 60 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  emptyHint: { fontSize: 14, color: COLORS.subtext, marginTop: 6, textAlign: 'center', paddingHorizontal: 32 },
});
