import React, { useEffect, useState, useCallback } from 'react';
import {
  View, FlatList, Text, StyleSheet,
  RefreshControl, Alert, TextInput, TouchableOpacity, ScrollView,
} from 'react-native';
import ExpenseCard from '../components/ExpenseCard';
import EditExpenseModal from '../components/EditExpenseModal';
import { getExpenses, deleteExpense, searchExpenses } from '../services/api';
import { COLORS } from '../utils/colors';

const CATEGORIES = ['All', 'Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];

export default function ExpensesScreen() {
  const [expenses, setExpenses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [editItem, setEditItem] = useState(null);

  const doSearch = useCallback(async (q, cat) => {
    if (!q && cat === 'All') {
      const data = await getExpenses();
      setExpenses(data);
    } else {
      const data = await searchExpenses(q, cat);
      setExpenses(data);
    }
  }, []);

  useEffect(() => { doSearch('', 'All'); }, [doSearch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await doSearch(search, activeCategory);
    setRefreshing(false);
  };

  const handleSearchChange = (text) => {
    setSearch(text);
    doSearch(text, activeCategory);
  };

  const handleCategoryFilter = (cat) => {
    setActiveCategory(cat);
    doSearch(search, cat);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Remove this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteExpense(id);
          doSearch(search, activeCategory);
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>{'🔍'}</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search expenses..."
          placeholderTextColor={COLORS.subtext}
          value={search}
          onChangeText={handleSearchChange}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearchChange('')}>
            <Text style={styles.clearBtn}>{'✕'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => handleCategoryFilter(cat)}
          >
            <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item._id || item.createdAt}
        renderItem={({ item }) => (
          <ExpenseCard item={item} onDelete={handleDelete} onEdit={setEditItem} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>{'💸'}</Text>
            <Text style={styles.emptyText}>No expenses found</Text>
            <Text style={styles.emptyHint}>
              {search || activeCategory !== 'All' ? 'Try a different search or filter' : 'Add one from the Home tab'}
            </Text>
          </View>
        }
        contentContainerStyle={expenses.length === 0 ? styles.emptyContainer : undefined}
      />

      <EditExpenseModal
        visible={!!editItem}
        expense={editItem}
        onClose={() => setEditItem(null)}
        onSaved={() => doSearch(search, activeCategory)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 14,
    marginHorizontal: 16, marginTop: 12, marginBottom: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  clearBtn: { fontSize: 14, color: COLORS.subtext, paddingLeft: 8 },
  filterScroll: { maxHeight: 48 },
  filterContent: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.subtext, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  empty: { alignItems: 'center', marginTop: 40 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyHint: { fontSize: 14, color: COLORS.subtext, marginTop: 4, textAlign: 'center' },
});
