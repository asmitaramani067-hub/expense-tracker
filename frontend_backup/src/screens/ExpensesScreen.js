import React, { useEffect, useState, useCallback } from 'react';
import {
  View, FlatList, Text, StyleSheet,
  RefreshControl, Alert,
} from 'react-native';
import ExpenseCard from '../components/ExpenseCard';
import { getExpenses, deleteExpense } from '../services/api';
import { COLORS } from '../utils/colors';

export default function ExpensesScreen() {
  const [expenses, setExpenses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await getExpenses();
    setExpenses(data);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Remove this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteExpense(id);
          load();
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item._id || item.createdAt}
        renderItem={({ item }) => (
          <ExpenseCard item={item} onDelete={handleDelete} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💸</Text>
            <Text style={styles.emptyText}>No expenses yet</Text>
            <Text style={styles.emptyHint}>Add one from the Home tab</Text>
          </View>
        }
        contentContainerStyle={expenses.length === 0 && styles.emptyContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background, paddingTop: 8 },
  empty: { alignItems: 'center', marginTop: 40 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyHint: { fontSize: 14, color: COLORS.subtext, marginTop: 4 },
});
