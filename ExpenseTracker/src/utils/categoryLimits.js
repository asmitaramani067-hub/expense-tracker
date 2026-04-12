import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'category_limits';

export async function getCategoryLimits() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export async function setCategoryLimit(category, limit) {
  try {
    const limits = await getCategoryLimits();
    if (limit <= 0) delete limits[category];
    else limits[category] = limit;
    await AsyncStorage.setItem(KEY, JSON.stringify(limits));
    return true;
  } catch { return false; }
}

export async function removeCategoryLimit(category) {
  return setCategoryLimit(category, 0);
}

// Returns list of categories that have crossed their limit this month
export function checkLimitsExceeded(expenses, limits) {
  const now = new Date();
  const alerts = [];
  Object.entries(limits).forEach(([cat, limit]) => {
    const spent = expenses
      .filter(e => {
        const d = new Date(e.date || e.createdAt);
        return e.category === cat &&
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth();
      })
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    if (spent > 0) alerts.push({ category: cat, spent, limit, exceeded: spent >= limit, percent: Math.round((spent / limit) * 100) });
  });
  return alerts;
}
