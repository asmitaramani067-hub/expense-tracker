import React, { useEffect, useState, useCallback } from 'react';
import {
  View, SectionList, Text, StyleSheet,
  RefreshControl, Alert, TextInput, TouchableOpacity, ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ExpenseCard from '../components/ExpenseCard';
import EditExpenseModal from '../components/EditExpenseModal';
import AddExpenseModal from '../components/AddExpenseModal';
import Loader from '../components/Loader';
import { getExpenses, deleteExpense } from '../services/api';
import { COLORS } from '../utils/colors';
import { PERIODS, filterByPeriod, sumExpenses, getPeriodLabel } from '../utils/dateFilters';

const CATEGORIES = ['All', 'Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];

const CAT_ICONS = {
  All: 'view-grid', Food: 'food', Transport: 'car', Shopping: 'shopping',
  Bills: 'lightning-bolt', Health: 'medical-bag', Entertainment: 'movie-open',
  Groceries: 'cart', Other: 'cash',
};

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
  const [showAdd, setShowAdd] = useState(false);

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
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteExpense(id); loadAll(); } },
    ]);
  };

  let filtered = filterByPeriod(allExpenses, activePeriod);
  if (activeCategory !== 'All') filtered = filtered.filter(e => e.category === activeCategory);
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(e =>
      (e.note || '').toLowerCase().includes(q) || (e.category || '').toLowerCase().includes(q)
    );
  }

  const total = sumExpenses(filtered);
  const sections = groupByDate(filtered);

  if (loading) return <Loader message="Loading expenses..." />;

  return (
    <View style={styles.root}>
      {/* Top summary bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryLeft}>
          <Text style={styles.summaryLabel}>Total Spent</Text>
          <Text style={styles.summaryAmount}>₹{total.toLocaleString('en-IN')}</Text>
        </View>
        <TouchableOpacity style={styles.periodPill} onPress={() => setShowPeriods(v => !v)}>
          <Icon name="calendar-range" size={14} color={COLORS.primary} />
          <Text style={styles.periodPillText}>{getPeriodLabel(activePeriod)}</Text>
          <Icon name={showPeriods ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.primary} />
        </TouchableOpacity>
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
              {activePeriod === p.key && <Icon name="check-circle" size={16} color={COLORS.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Search */}
      <View style={styles.searchBox}>
        <Icon name="magnify" size={20} color={COLORS.subtext} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search expenses..."
          placeholderTextColor={COLORS.subtext}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="close-circle" size={18} color={COLORS.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category chips */}
      <View style={styles.chipRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipContent}>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setActiveCategory(cat)}
              >
                <Icon name={CAT_ICONS[cat]} size={13} color={active ? '#fff' : COLORS.subtext} style={{ marginRight: 4 }} />
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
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
            <View style={styles.dateHeaderLeft}>
              <View style={styles.dateDot} />
              <Text style={styles.dateHeaderText}>{title.toUpperCase()}</Text>
            </View>
            <Text style={styles.dateHeaderTotal}>₹{sumExpenses(data).toLocaleString('en-IN')}</Text>
          </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconBox}>
              <Icon name="receipt-text-outline" size={48} color={COLORS.border} />
            </View>
            <Text style={styles.emptyText}>No expenses found</Text>
            <Text style={styles.emptyHint}>
              {search || activeCategory !== 'All' ? 'Try a different filter' : `Nothing logged for ${getPeriodLabel(activePeriod).toLowerCase()}`}
            </Text>
          </View>
        }
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : { paddingBottom: 24 }}
        stickySectionHeadersEnabled={false}
      />

      <EditExpenseModal visible={!!editItem} expense={editItem} onClose={() => setEditItem(null)} onSaved={loadAll} />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowAdd(true)}>
        <Icon name="plus" size={28} color="#fff" />
      </TouchableOpacity>

      <AddExpenseModal visible={showAdd} onClose={() => setShowAdd(false)} onAdded={loadAll} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FA' },

  summaryBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20,
  },
  summaryLeft: {},
  summaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.75)', fontWeight: '600', marginBottom: 2 },
  summaryAmount: { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  periodPill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  periodPillText: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginHorizontal: 6 },

  periodDropdown: {
    backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 16,
    marginTop: 8, elevation: 8, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 16,
    overflow: 'hidden', zIndex: 99,
  },
  periodOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#F0F4F8',
  },
  periodOptionActive: { backgroundColor: COLORS.primaryLight },
  periodOptionText: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  periodOptionTextActive: { color: COLORS.primary, fontWeight: '800' },

  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14,
    marginHorizontal: 16, marginTop: 12, marginBottom: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text, marginLeft: 8 },

  chipRow: { height: 44, marginBottom: 6 },
  chipContent: { paddingHorizontal: 16, alignItems: 'center' },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    height: 34, paddingHorizontal: 12, borderRadius: 17,
    backgroundColor: '#fff', marginRight: 8,
    borderWidth: 1.5, borderColor: '#E0E7EF',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, color: COLORS.subtext, fontWeight: '600' },
  chipTextActive: { color: '#fff', fontWeight: '700' },

  countText: { fontSize: 12, color: COLORS.subtext, marginHorizontal: 16, marginBottom: 4, fontWeight: '600' },

  dateHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, marginTop: 18, marginBottom: 6,
  },
  dateHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  dateDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary, marginRight: 8 },
  dateHeaderText: { fontSize: 11, fontWeight: '800', color: COLORS.subtext, letterSpacing: 0.8 },
  dateHeaderTotal: { fontSize: 13, fontWeight: '800', color: COLORS.text },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyContainer: { flexGrow: 1 },
  emptyIconBox: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    marginBottom: 16, elevation: 2,
  },
  emptyText: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  emptyHint: { fontSize: 13, color: COLORS.subtext, textAlign: 'center', paddingHorizontal: 40 },

  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: COLORS.primary, shadowOpacity: 0.45, shadowRadius: 12,
  },
});
