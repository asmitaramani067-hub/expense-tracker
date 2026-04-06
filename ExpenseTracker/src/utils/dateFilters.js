// Date range helpers for period filtering

export const PERIODS = [
  { key: 'this_week',    label: 'This Week' },
  { key: 'last_week',    label: 'Last Week' },
  { key: 'this_month',   label: 'This Month' },
  { key: 'last_month',   label: 'Last Month' },
  { key: 'last_3months', label: 'Last 3 Months' },
  { key: 'this_year',    label: 'This Year' },
  { key: 'last_year',    label: 'Last Year' },
  { key: 'all',          label: 'All Time' },
];

export function getDateRange(periodKey) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (periodKey) {
    case 'this_week': {
      const day = today.getDay(); // 0=Sun
      const start = new Date(today);
      start.setDate(today.getDate() - day);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      return { start, end };
    }
    case 'last_week': {
      const day = today.getDay();
      const end = new Date(today);
      end.setDate(today.getDate() - day - 1);
      end.setHours(23, 59, 59, 999);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      return { start, end };
    }
    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return { start, end };
    }
    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return { start, end };
    }
    case 'last_3months': {
      const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return { start, end };
    }
    case 'this_year': {
      const start = new Date(now.getFullYear(), 0, 1);
      const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { start, end };
    }
    case 'last_year': {
      const start = new Date(now.getFullYear() - 1, 0, 1);
      const end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
      return { start, end };
    }
    default:
      return { start: null, end: null };
  }
}

export function filterByPeriod(expenses, periodKey) {
  if (periodKey === 'all') return expenses;
  const { start, end } = getDateRange(periodKey);
  if (!start || !end) return expenses;
  return expenses.filter((e) => {
    const d = new Date(e.date || e.createdAt);
    return d >= start && d <= end;
  });
}

export function sumExpenses(expenses) {
  return expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function getPeriodLabel(periodKey) {
  return PERIODS.find(p => p.key === periodKey)?.label || 'All Time';
}

/**
 * Returns the number of days in the given period.
 * For 'this_month' it uses days elapsed so far (so daily avg is meaningful mid-month).
 * For completed periods it uses the full span.
 */
export function getPeriodDays(periodKey) {
  const now = new Date();
  switch (periodKey) {
    case 'this_week':
      return now.getDay() + 1; // days elapsed in current week (Sun=1 … Sat=7)
    case 'last_week':
      return 7;
    case 'this_month':
      return now.getDate(); // days elapsed so far this month
    case 'last_month': {
      // total days in last month
      return new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    case 'last_3months': {
      const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      const end   = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
    }
    case 'this_year': {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      return Math.round((now - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
    }
    case 'last_year': {
      return (now.getFullYear() - 1) % 4 === 0 ? 366 : 365;
    }
    default:
      return null;
  }
}

/**
 * Returns daily average spend for the given period.
 * Returns null if not calculable (e.g. 'all' period).
 */
export function getDailyAverage(expenses, periodKey) {
  const days = getPeriodDays(periodKey);
  if (!days || days <= 0) return null;
  const total = sumExpenses(filterByPeriod(expenses, periodKey));
  return Math.round(total / days);
}
