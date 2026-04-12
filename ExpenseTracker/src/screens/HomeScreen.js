import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  RefreshControl, StatusBar, TouchableOpacity, Animated, Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import QuickAdd from '../components/QuickAdd';
import ExpenseCard from '../components/ExpenseCard';
import SMSPopup from '../components/SMSPopup';
import BudgetCard from '../components/BudgetCard';
import SalaryCard from '../components/SalaryCard';
import CategoryLimitsCard from '../components/CategoryLimitsCard';
import EditExpenseModal from '../components/EditExpenseModal';
import AddExpenseModal from '../components/AddExpenseModal';
import Loader from '../components/Loader';
import { getExpenses, deleteExpense, getBudget, getSalaryData } from '../services/api';
import { COLORS } from '../utils/colors';
import { filterByPeriod, sumExpenses, getPeriodLabel, getDailyAverage } from '../utils/dateFilters';
import { scheduleReminderIfNeeded } from '../utils/notifications';
import { getCategoryLimits, checkLimitsExceeded } from '../utils/categoryLimits';

const QUICK_PERIODS = ['this_week', 'last_week', 'this_month', 'last_month', 'last_3months', 'this_year', 'last_year'];

export default function HomeScreen({ user }) {
  const [allExpenses, setAllExpenses]   = useState([]);
  const [budget, setBudget]             = useState({ limit: 0, spent: 0 });
  const [salaryData, setSalaryData]     = useState({ salary: 0, emis: [], totalEMI: 0, totalExpenses: 0, balance: 0 });
  const [editItem, setEditItem]         = useState(null);
  const [refreshing, setRefreshing]     = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState('this_month');
  const [showAdd, setShowAdd]           = useState(false);

  // Animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim   = useRef(new Animated.Value(30)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  const load = useCallback(async () => {
    const [exps, bud, sal] = await Promise.all([
      getExpenses(), getBudget(), getSalaryData(),
    ]);
    setAllExpenses(Array.isArray(exps) ? exps : []);
    setBudget(bud || { limit: 0, spent: 0 });
    setSalaryData(sal || { salary: 0, emis: [], totalEMI: 0, totalExpenses: 0, balance: 0 });
    // Reschedule reminder based on whether user logged anything today
    scheduleReminderIfNeeded(Array.isArray(exps) ? exps : []);
    // Check category limits
    const limits = await getCategoryLimits();
    const exceeded = checkLimitsExceeded(Array.isArray(exps) ? exps : [], limits).filter(a => a.exceeded);
    exceeded.forEach(a => {
      Alert.alert('⚠️ Limit Exceeded', `${a.category}: ₹${a.spent.toLocaleString('en-IN')} spent of ₹${a.limit.toLocaleString('en-IN')} limit this month.`);
    });
  }, []);

  useEffect(() => {
    load().finally(() => {
      setInitialLoading(false);
      Animated.parallel([
        Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(cardAnim, { toValue: 0, friction: 7, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]).start();
    });
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = async (id) => { await deleteExpense(id); load(); };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const filteredExpenses = filterByPeriod(allExpenses, activePeriod);
  const periodTotal      = sumExpenses(filteredExpenses);
  const dailyAvg         = getDailyAverage(allExpenses, activePeriod);
  const recentExpenses   = filteredExpenses.slice(0, 6);

  const prevPeriodMap = {
    this_week: 'last_week', this_month: 'last_month',
    this_year: 'last_year',
  };
  const prevKey    = prevPeriodMap[activePeriod];
  const prevTotal  = prevKey ? sumExpenses(filterByPeriod(allExpenses, prevKey)) : null;
  const trendPct   = prevTotal && prevTotal > 0
    ? Math.round(((periodTotal - prevTotal) / prevTotal) * 100) : null;

  if (initialLoading) return <Loader message="Loading your finances..." />;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.heroTop} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View style={[styles.hero, { opacity: headerAnim }]}>
          <View>
            <Text style={styles.greeting}>{greeting()} 👋</Text>
            <Text style={styles.heroName}>{user?.name || 'there'}</Text>
          </View>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
          </View>
        </Animated.View>

        {/* Period pills */}
        <View style={styles.pillBg}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillContent}>
            {QUICK_PERIODS.map((key) => (
              <TouchableOpacity
                key={key}
                style={[styles.pill, activePeriod === key && styles.pillActive]}
                onPress={() => setActivePeriod(key)}
                activeOpacity={0.75}
              >
                <Text style={[styles.pillText, activePeriod === key && styles.pillTextActive]}>
                  {getPeriodLabel(key)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Total card — slides up on load */}
        <Animated.View style={[styles.totalCard, { transform: [{ translateY: cardAnim }], opacity: cardOpacity }]}>
          <Text style={styles.totalLabel}>{getPeriodLabel(activePeriod)}</Text>
          <Text style={styles.totalAmount}>₹{periodTotal.toLocaleString('en-IN')}</Text>
          <View style={styles.totalMeta}>
            <View style={styles.totalChip}>
              <Icon name="receipt" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
              <Text style={styles.totalChipText}>
                {filteredExpenses.length} transaction{filteredExpenses.length !== 1 ? 's' : ''}
              </Text>
            </View>
            {trendPct !== null && (
              <View style={[styles.trendChip, { backgroundColor: trendPct > 0 ? COLORS.dangerLight : COLORS.successLight }]}>
                <Text style={[styles.trendText, { color: trendPct > 0 ? COLORS.danger : COLORS.success }]}>
                  {trendPct > 0 ? '↑' : '↓'} {Math.abs(trendPct)}% vs prev
                </Text>
              </View>
            )}
          </View>
          {dailyAvg !== null && (
            <View style={styles.dailyAvgRow}>
              <Icon name="calendar-today" size={13} color={COLORS.accent} style={{ marginRight: 5 }} />
              <Text style={styles.dailyAvgText}>
                Daily avg: <Text style={styles.dailyAvgAmount}>₹{dailyAvg.toLocaleString('en-IN')}</Text>
              </Text>
            </View>
          )}
        </Animated.View>

        <SalaryCard data={salaryData} onUpdated={load} />
        <BudgetCard limit={budget.limit} spent={budget.spent} onUpdated={load} />
        <CategoryLimitsCard expenses={allExpenses} onUpdated={load} />

        {recentExpenses.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Expenses</Text>
              <Text style={styles.sectionSub}>{getPeriodLabel(activePeriod)}</Text>
            </View>
            {recentExpenses.map((item, idx) => (
              <AnimatedExpenseCard key={item._id} item={item} index={idx} onDelete={handleDelete} onEdit={setEditItem} />
            ))}
            {filteredExpenses.length > 6 && (
              <Text style={styles.moreHint}>+{filteredExpenses.length - 6} more in Expenses tab</Text>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💸</Text>
            <Text style={styles.emptyTitle}>No expenses</Text>
            <Text style={styles.emptyHint}>No spending for {getPeriodLabel(activePeriod).toLowerCase()}</Text>
          </View>
        )}
      </ScrollView>

      <SMSPopup onAdded={load} />
      <EditExpenseModal visible={!!editItem} expense={editItem} onClose={() => setEditItem(null)} onSaved={load} />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowAdd(true)}>
        <Icon name="plus" size={28} color="#fff" />
      </TouchableOpacity>
      <AddExpenseModal visible={showAdd} onClose={() => setShowAdd(false)} onAdded={load} />
    </View>
  );
}

// Staggered animated expense card wrapper
function AnimatedExpenseCard({ item, index, onDelete, onEdit }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, friction: 8, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <ExpenseCard item={item} onDelete={onDelete} onEdit={onEdit} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 40 },

  hero: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.heroTop,
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
  },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  heroName: { fontSize: 24, fontWeight: '900', color: '#fff', marginTop: 2 },
  avatarBox: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#fff' },

  pillBg: { backgroundColor: COLORS.heroTop, paddingBottom: 18 },
  pillContent: { paddingHorizontal: 16, gap: 8 },
  pill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  pillActive: { backgroundColor: '#fff', borderColor: '#fff' },
  pillText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },
  pillTextActive: { color: COLORS.primary },

  totalCard: {
    backgroundColor: COLORS.white, borderRadius: 24, marginHorizontal: 16,
    padding: 20, marginTop: 16,
    shadowColor: COLORS.primary, shadowOpacity: 0.15, shadowRadius: 18, elevation: 7,
    marginBottom: 12,
  },
  totalLabel: { fontSize: 13, color: COLORS.subtext, fontWeight: '600' },
  totalAmount: { fontSize: 40, fontWeight: '900', color: COLORS.text, marginVertical: 4, letterSpacing: -1 },
  totalMeta: { flexDirection: 'row', gap: 8, marginTop: 4, flexWrap: 'wrap' },
  totalChip: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, flexDirection: 'row', alignItems: 'center' },
  totalChipText: { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  trendChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  trendText: { fontSize: 12, fontWeight: '700' },
  dailyAvgRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  dailyAvgText: { fontSize: 13, color: COLORS.subtext, fontWeight: '600' },
  dailyAvgAmount: { color: COLORS.accent, fontWeight: '800' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, marginTop: 20, marginBottom: 8,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  sectionSub: { fontSize: 12, color: COLORS.subtext, fontWeight: '600' },
  moreHint: { textAlign: 'center', fontSize: 13, color: COLORS.subtext, marginTop: 12, fontWeight: '600' },

  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { fontSize: 52, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyHint: { fontSize: 14, color: COLORS.subtext, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 },

  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: COLORS.primary, shadowOpacity: 0.45, shadowRadius: 12,
  },
});
