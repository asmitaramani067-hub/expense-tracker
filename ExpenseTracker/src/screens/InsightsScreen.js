import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, RefreshControl } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { getWeeklySummary, getCategorySummary, getInsights } from '../services/api';
import { COLORS, CATEGORY_ICONS } from '../utils/colors';
import Loader from '../components/Loader';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 32;

// Vibrant, well-contrasted palette for pie slices
const PIE_COLORS = [
  '#1565C0', // dark blue
  '#00BCD4', // cyan
  '#E91E63', // pink
  '#FF9800', // orange
  '#4CAF50', // green
  '#9C27B0', // purple
  '#F44336', // red
  '#009688', // teal
];

const barChartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  color: (opacity = 1) => `rgba(21, 101, 192, ${opacity})`,
  labelColor: () => COLORS.subtext,
  barPercentage: 0.6,
  decimalPlaces: 0,
  propsForBackgroundLines: { stroke: COLORS.border, strokeDasharray: '4' },
  propsForLabels: { fontSize: 11 },
};

const pieChartConfig = { color: (opacity = 1) => `rgba(0,0,0,${opacity})` };

const INSIGHT_ICON_NAMES = [
  'lightbulb-on-outline', 'trending-up', 'alert-circle-outline',
  'bullseye-arrow', 'cash-multiple', 'fire',
];

export default function InsightsScreen() {
  const [weekly, setWeekly]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [insights, setInsights]     = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading]       = useState(true);

  const load = useCallback(async () => {
    try {
      const [w, c, i] = await Promise.all([
        getWeeklySummary(), getCategorySummary(), getInsights(),
      ]);
      setWeekly(Array.isArray(w) ? w : []);
      setCategories(Array.isArray(c) ? c : []);
      setInsights(Array.isArray(i) ? i : []);
    } catch {}
  }, []);

  useEffect(() => { load().finally(() => setLoading(false)); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const barData = {
    labels: weekly.map((d) => d.day || ''),
    datasets: [{ data: weekly.map((d) => Math.max(d.total || 0, 0)) }],
  };

  const pieData = categories.slice(0, 8).map((c, i) => ({
    name: c.category,
    population: c.total,
    color: PIE_COLORS[i % PIE_COLORS.length],
    legendFontColor: COLORS.text,
    legendFontSize: 12,
  }));

  if (loading) return <Loader message="Crunching your data..." />;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Weekly Bar Chart ── */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Weekly Spending</Text>
        <Text style={styles.sectionSub}>Last 7 days</Text>
      </View>
      <View style={styles.chartCard}>
        {weekly.length > 0 ? (
          <BarChart
            data={barData}
            width={CHART_WIDTH - 24}
            height={210}
            chartConfig={barChartConfig}
            style={styles.chart}
            showValuesOnTopOfBars
            fromZero
            withInnerLines
          />
        ) : (
          <View style={styles.noDataBox}>
            <Icon name="chart-bar" size={40} color={COLORS.border} />
            <Text style={styles.noData}>No data yet</Text>
          </View>
        )}
      </View>

      {/* ── Category Pie Chart ── */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>By Category</Text>
        <Text style={styles.sectionSub}>This month</Text>
      </View>
      <View style={styles.chartCard}>
        {pieData.length > 0 ? (
          <>
            <PieChart
              data={pieData}
              width={CHART_WIDTH - 24}
              height={210}
              chartConfig={pieChartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="12"
              hasLegend={false}
            />
            {/* Custom colour legend */}
            <View style={styles.legendGrid}>
              {pieData.map((item, i) => (
                <View key={i} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendLabel} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.legendAmt}>₹{item.population.toLocaleString('en-IN')}</Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.noDataBox}>
            <Icon name="chart-pie" size={40} color={COLORS.border} />
            <Text style={styles.noData}>No data yet</Text>
          </View>
        )}
      </View>

      {/* ── Top Categories ── */}
      {categories.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Categories</Text>
          </View>
          {categories.slice(0, 5).map((c, i) => {
            const color    = PIE_COLORS[i % PIE_COLORS.length];
            const maxTotal = categories[0]?.total || 1;
            const pct      = Math.round((c.total / maxTotal) * 100);
            const iconName = CATEGORY_ICONS[c.category] || 'cash';
            return (
              <View key={c.category} style={styles.catRow}>
                <View style={[styles.catIconBox, { backgroundColor: color + '20' }]}>
                  <Icon name={iconName} size={18} color={color} />
                </View>
                <View style={styles.catInfo}>
                  <View style={styles.catLabelRow}>
                    <Text style={styles.catName}>{c.category}</Text>
                    <Text style={[styles.catAmount, { color }]}>
                      ₹{c.total.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <View style={styles.catBarBg}>
                    <View style={[styles.catBarFill, { width: `${pct}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={styles.catPct}>{pct}% of top</Text>
                </View>
              </View>
            );
          })}
        </>
      )}

      {/* ── Smart Insights ── */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Smart Insights</Text>
      </View>
      {insights.length > 0 ? (
        insights.map((insight, i) => (
          <View key={i} style={[styles.insightCard, { borderLeftColor: PIE_COLORS[i % PIE_COLORS.length] }]}>
            <View style={[styles.insightIconBox, { backgroundColor: PIE_COLORS[i % PIE_COLORS.length] + '18' }]}>
              <Icon name={INSIGHT_ICON_NAMES[i % INSIGHT_ICON_NAMES.length]} size={20} color={PIE_COLORS[i % PIE_COLORS.length]} />
            </View>
            <Text style={styles.insightText}>{insight}</Text>
          </View>
        ))
      ) : (
        <View style={[styles.insightCard, { borderLeftColor: COLORS.primary }]}>
          <View style={[styles.insightIconBox, { backgroundColor: COLORS.primaryLight }]}>
            <Icon name="chart-donut" size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.insightText}>Add more expenses to unlock personalized insights</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 40 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, marginTop: 20, marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  sectionSub: { fontSize: 12, color: COLORS.subtext, fontWeight: '600' },

  chartCard: {
    backgroundColor: COLORS.white, borderRadius: 20, marginHorizontal: 16,
    paddingVertical: 12, paddingHorizontal: 4,
    shadowColor: COLORS.primary, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  chart: { borderRadius: 16 },
  noDataBox: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  noData: { color: COLORS.subtext, fontSize: 15, fontWeight: '600' },

  legendGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 12, paddingBottom: 8, gap: 6,
  },
  legendItem: {
    flexDirection: 'row', alignItems: 'center',
    width: '47%', paddingVertical: 6, paddingHorizontal: 8,
    backgroundColor: COLORS.background, borderRadius: 8,
  },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendLabel: { flex: 1, fontSize: 12, color: COLORS.text, fontWeight: '600' },
  legendAmt: { fontSize: 11, color: COLORS.subtext, fontWeight: '700' },

  catRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 16,
    marginHorizontal: 16, marginBottom: 8, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  catIconBox: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  catInfo: { flex: 1 },
  catLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  catAmount: { fontSize: 14, fontWeight: '800' },
  catBarBg: { height: 7, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden', marginBottom: 3 },
  catBarFill: { height: 7, borderRadius: 4 },
  catPct: { fontSize: 11, color: COLORS.subtext },

  insightCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 8,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    borderLeftWidth: 4,
  },
  insightIconBox: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  insightText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 22, fontWeight: '500' },
});
