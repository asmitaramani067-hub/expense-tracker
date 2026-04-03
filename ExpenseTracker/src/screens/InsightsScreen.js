import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Dimensions, RefreshControl,
} from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { getWeeklySummary, getCategorySummary, getInsights } from '../services/api';
import { COLORS, CATEGORY_COLORS } from '../utils/colors';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 32;

const chartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
  labelColor: () => COLORS.subtext,
  barPercentage: 0.6,
  decimalPlaces: 0,
};

export default function InsightsScreen() {
  const [weekly, setWeekly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [insights, setInsights] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [w, c, i] = await Promise.all([
        getWeeklySummary(),
        getCategorySummary(),
        getInsights(),
      ]);
      setWeekly(w);
      setCategories(c);
      setInsights(i);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const barData = {
    labels: weekly.map((d) => d.day),
    datasets: [{ data: weekly.map((d) => d.total || 0) }],
  };

  const pieData = categories.slice(0, 6).map((c, i) => ({
    name: c.category,
    population: c.total,
    color: Object.values(CATEGORY_COLORS)[i] || '#94A3B8',
    legendFontColor: COLORS.subtext,
    legendFontSize: 13,
  }));

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Weekly Bar Chart */}
      <Text style={styles.sectionTitle}>Weekly Spending</Text>
      <View style={styles.chartCard}>
        {weekly.length > 0 ? (
          <BarChart
            data={barData}
            width={CHART_WIDTH - 16}
            height={200}
            chartConfig={chartConfig}
            style={styles.chart}
            showValuesOnTopOfBars
            fromZero
          />
        ) : (
          <Text style={styles.noData}>No data yet</Text>
        )}
      </View>

      {/* Category Pie Chart */}
      <Text style={styles.sectionTitle}>Spending by Category</Text>
      <View style={styles.chartCard}>
        {pieData.length > 0 ? (
          <PieChart
            data={pieData}
            width={CHART_WIDTH - 16}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="10"
          />
        ) : (
          <Text style={styles.noData}>No data yet</Text>
        )}
      </View>

      {/* Insights */}
      <Text style={styles.sectionTitle}>Insights</Text>
      {insights.length > 0 ? (
        insights.map((insight, i) => (
          <View key={i} style={styles.insightCard}>
            <Text style={styles.insightIcon}>💡</Text>
            <Text style={styles.insightText}>{insight}</Text>
          </View>
        ))
      ) : (
        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>📊</Text>
          <Text style={styles.insightText}>Add more expenses to see insights</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 32 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginHorizontal: 16, marginTop: 20, marginBottom: 8 },
  chartCard: {
    backgroundColor: COLORS.white, borderRadius: 16, marginHorizontal: 16,
    padding: 8, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  chart: { borderRadius: 12 },
  noData: { textAlign: 'center', color: COLORS.subtext, padding: 40, fontSize: 15 },
  insightCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: 14, padding: 16, marginHorizontal: 16, marginBottom: 8,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  insightIcon: { fontSize: 22, marginRight: 12 },
  insightText: { flex: 1, fontSize: 15, color: COLORS.text, lineHeight: 22 },
});
