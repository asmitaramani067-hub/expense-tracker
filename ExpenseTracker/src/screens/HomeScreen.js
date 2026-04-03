import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  RefreshControl, StatusBar,
} from 'react-native';
import QuickAdd from '../components/QuickAdd';
import SummaryCard from '../components/SummaryCard';
import ExpenseCard from '../components/ExpenseCard';
import SMSPopup from '../components/SMSPopup';
import BudgetCard from '../components/BudgetCard';
import SalaryCard from '../components/SalaryCard';
import EditExpenseModal from '../components/EditExpenseModal';
import {
  getExpenses, getMonthlySummary,
  getWeeklySummary, deleteExpense, getBudget, getSalaryData,
} from '../services/api';
import { COLORS } from '../utils/colors';

export default function HomeScreen() {
  const [expenses, setExpenses] = useState([]);
  const [weekTotal, setWeekTotal] = useState(0);
  const [monthTotal, setMonthTotal] = useState(0);
  const [budget, setBudget] = useState({ limit: 0, spent: 0 });
  const [salaryData, setSalaryData] = useState({ salary: 0, emis: [], totalEMI: 0, totalExpenses: 0, balance: 0 });
  const [editItem, setEditItem] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [exps, monthly, weekly, bud, sal] = await Promise.all([
      getExpenses(),
      getMonthlySummary(),
      getWeeklySummary(),
      getBudget(),
      getSalaryData(),
    ]);
    setExpenses(exps.slice(0, 5));
    setMonthTotal(monthly.total || 0);
    const wTotal = weekly.reduce((s, d) => s + d.total, 0);
    setWeekTotal(wTotal);
    setBudget(bud);
    setSalaryData(sal);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = async (id) => {
    await deleteExpense(id);
    load();
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning 👋';
    if (h < 17) return 'Good Afternoon 👋';
    return 'Good Evening 👋';
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.greeting}>{greeting()}</Text>
        <Text style={styles.subtitle}>Track your spending easily</Text>

        <View style={styles.row}>
          <SummaryCard label="This Week" amount={weekTotal} color={COLORS.primary} />
          <SummaryCard label="This Month" amount={monthTotal} color="#7C3AED" />
        </View>

        <SalaryCard data={salaryData} onUpdated={load} />

        <BudgetCard limit={budget.limit} spent={budget.spent} onUpdated={load} />

        <QuickAdd onAdded={load} />

        {expenses.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent Expenses</Text>
            {expenses.map((item) => (
              <ExpenseCard
                key={item._id}
                item={item}
                onDelete={handleDelete}
                onEdit={setEditItem}
              />
            ))}
          </>
        )}
      </ScrollView>

      <SMSPopup onAdded={load} />
      <EditExpenseModal
        visible={!!editItem}
        expense={editItem}
        onClose={() => setEditItem(null)}
        onSaved={load}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 32 },
  greeting: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginTop: 20, marginHorizontal: 16 },
  subtitle: { fontSize: 14, color: COLORS.subtext, marginHorizontal: 16, marginBottom: 16 },
  row: { flexDirection: 'row', marginHorizontal: 10, marginBottom: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginHorizontal: 16, marginTop: 20, marginBottom: 8 },
});
