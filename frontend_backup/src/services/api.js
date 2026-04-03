import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config/api';

const client = axios.create({ baseURL: BASE_URL, timeout: 8000 });

// ── Expenses ──────────────────────────────────────────────
export const addExpense = async (text) => {
  try {
    const { data } = await client.post('/expense', { text });
    return { success: true, data };
  } catch (err) {
    // Offline fallback: save locally
    await saveOffline({ text, createdAt: new Date().toISOString() });
    return { success: false, offline: true };
  }
};

export const getExpenses = async () => {
  try {
    const { data } = await client.get('/expenses');
    return data.expenses;
  } catch {
    return getOfflineExpenses();
  }
};

export const deleteExpense = async (id) => {
  const { data } = await client.delete(`/expense/${id}`);
  return data;
};

// ── Summary ───────────────────────────────────────────────
export const getWeeklySummary = async () => {
  const { data } = await client.get('/summary/weekly');
  return data;
};

export const getMonthlySummary = async () => {
  const { data } = await client.get('/summary/monthly');
  return data;
};

export const getCategorySummary = async () => {
  const { data } = await client.get('/summary/category');
  return data;
};

export const getInsights = async () => {
  const { data } = await client.get('/summary/insights');
  return data.insights;
};

// ── Offline storage ───────────────────────────────────────
const OFFLINE_KEY = 'offline_expenses';

async function saveOffline(item) {
  const existing = await AsyncStorage.getItem(OFFLINE_KEY);
  const list = existing ? JSON.parse(existing) : [];
  list.push(item);
  await AsyncStorage.setItem(OFFLINE_KEY, JSON.stringify(list));
}

async function getOfflineExpenses() {
  const existing = await AsyncStorage.getItem(OFFLINE_KEY);
  return existing ? JSON.parse(existing) : [];
}
