import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config/api';

const TOKEN_KEY = 'auth_token';

const client = axios.create({ baseURL: BASE_URL, timeout: 60000 }); // 60s for Render cold start

// Attach token to every request
client.interceptors.request.use(
  (config) => {
    return AsyncStorage.getItem(TOKEN_KEY).then((token) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
  },
  (error) => Promise.reject(error)
);

// ── Auth ──────────────────────────────────────────────────
export const register = async (name, email, password) => {
  try {
    const { data } = await client.post('/auth/register', { name, email, password });
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    await AsyncStorage.setItem('auth_user', JSON.stringify(data.user));
    return { success: true, user: data.user };
  } catch (err) {
    console.log('Register error:', err.code, err.message, JSON.stringify(err.response?.data));
    if (err.code === 'ECONNABORTED' || !err.response) {
      return { success: false, error: 'Server is waking up, please try again in 30 seconds.' };
    }
    const data = err.response?.data;
    const message = data?.error || data?.message || data?.msg || JSON.stringify(data);
    return { success: false, error: message || 'Registration failed' };
  }
};

export const login = async (email, password) => {
  try {
    const { data } = await client.post('/auth/login', { email, password });
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    await AsyncStorage.setItem('auth_user', JSON.stringify(data.user));
    return { success: true, user: data.user };
  } catch (err) {
    console.log('Login error:', err.code, err.message, JSON.stringify(err.response?.data));
    if (err.code === 'ECONNABORTED' || !err.response) {
      return { success: false, error: 'Server is waking up, please try again in 30 seconds.' };
    }
    const data = err.response?.data;
    const message = data?.error || data?.message || data?.msg || JSON.stringify(data);
    return { success: false, error: message || 'Login failed' };
  }
};

export const logout = async () => {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem('auth_user');
};

export const changePassword = async (oldPassword, newPassword) => {
  try {
    await client.put('/auth/change-password', { oldPassword, newPassword });
    return { success: true };
  } catch (err) {
    const msg = err.response?.data?.error || err.response?.data?.message;
    return { success: false, error: msg || 'Could not change password' };
  }
};

export const deleteAccount = async (password) => {
  try {
    await client.delete('/auth/account', { data: { password } });
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem('auth_user');
    return { success: true };
  } catch (err) {
    const msg = err.response?.data?.error || err.response?.data?.message;
    return { success: false, error: msg || 'Could not delete account' };
  }
};

export const forgotPassword = async (email) => {
  try {
    await client.post('/auth/forgot-password', { email });
    return { success: true };
  } catch (err) {
    const msg = err.response?.data?.error || err.response?.data?.message;
    return { success: false, error: msg || 'Could not send reset email' };
  }
};

export const getStoredUser = async () => {
  try {
    const u = await AsyncStorage.getItem('auth_user');
    return u ? JSON.parse(u) : null;
  } catch {
    return null;
  }
};

export const getStoredToken = async () => AsyncStorage.getItem(TOKEN_KEY);

// ── Expenses ──────────────────────────────────────────────
export const addExpense = async (text) => {
  try {
    const { data } = await client.post('/expense', { text });
    return { success: true, data };
  } catch (err) {
    const status = err.response?.status;
    const message = err.response?.data?.error;
    if (status === 401 || status === 400) {
      return { success: false, offline: false, error: message };
    }
    await saveOffline({ text, createdAt: new Date().toISOString() });
    return { success: false, offline: true };
  }
};

export const addExpenseStructured = async (note, amount, category = 'Other', date = new Date()) => {
  try {
    const { data } = await client.post('/expense', {
      note,
      amount: parseFloat(amount),
      category,
      date: date instanceof Date ? date.toISOString() : date,
    });
    return { success: true, data };
  } catch (err) {
    const status = err.response?.status;
    const message = err.response?.data?.error;
    console.log('addExpenseStructured error:', status, message, err.message);
    if (status === 401) return { success: false, error: 'Session expired. Please login again.' };
    if (status === 400) return { success: false, error: message || 'Invalid input' };
    return { success: false, error: `Network error: ${err.message}` };
  }
};

export const getExpenses = async () => {
  try {
    const { data } = await client.get('/expenses');
    return data.expenses || [];
  } catch {
    return getOfflineExpenses();
  }
};

export const deleteExpense = async (id) => {
  try {
    const { data } = await client.delete(`/expense/${id}`);
    return data;
  } catch {
    return null;
  }
};

export const editExpense = async (id, payload) => {
  try {
    const { data } = await client.put(`/expense/${id}`, payload);
    return { success: true, data };
  } catch {
    return { success: false };
  }
};

export const searchExpenses = async (q = '', category = 'All') => {
  try {
    const params = {};
    if (q) params.q = q;
    if (category !== 'All') params.category = category;
    const { data } = await client.get('/expenses/search', { params });
    return data.expenses || [];
  } catch {
    return [];
  }
};

// ── Summary ───────────────────────────────────────────────
export const getWeeklySummary = async () => {
  try {
    const { data } = await client.get('/summary/weekly');
    return data || [];
  } catch {
    return [];
  }
};

export const getMonthlySummary = async () => {
  try {
    const { data } = await client.get('/summary/monthly');
    return data || { total: 0 };
  } catch {
    return { total: 0 };
  }
};

export const getCategorySummary = async () => {
  try {
    const { data } = await client.get('/summary/category');
    return data || [];
  } catch {
    return [];
  }
};

export const getInsights = async () => {
  try {
    const { data } = await client.get('/summary/insights');
    return data.insights || [];
  } catch {
    return [];
  }
};

export const getBudget = async () => {
  try {
    const { data } = await client.get('/summary/budget');
    return data;
  } catch {
    return { limit: 0, spent: 0 };
  }
};

export const setBudget = async (limit) => {
  try {
    const { data } = await client.post('/summary/budget', { limit });
    return { success: true, data };
  } catch {
    return { success: false };
  }
};

// ── Salary ────────────────────────────────────────────────
export const getSalaryData = async () => {
  try {
    const { data } = await client.get('/salary');
    return data;
  } catch {
    return { salary: 0, emis: [], totalEMI: 0, totalExpenses: 0, balance: 0 };
  }
};

export const setSalary = async (amount) => {
  try {
    const { data } = await client.post('/salary', { amount });
    return { success: true, data };
  } catch {
    return { success: false };
  }
};

export const addEMI = async (name, amount) => {
  try {
    const { data } = await client.post('/salary/emi', { name, amount });
    return { success: true, data };
  } catch {
    return { success: false };
  }
};

export const deleteEMI = async (emiId) => {
  try {
    const { data } = await client.delete(`/salary/emi/${emiId}`);
    return { success: true, data };
  } catch {
    return { success: false };
  }
};

// ── Offline storage ───────────────────────────────────────
const OFFLINE_KEY = 'offline_expenses';

async function saveOffline(item) {
  try {
    const existing = await AsyncStorage.getItem(OFFLINE_KEY);
    const list = existing ? JSON.parse(existing) : [];
    list.push(item);
    await AsyncStorage.setItem(OFFLINE_KEY, JSON.stringify(list));
  } catch {}
}

async function getOfflineExpenses() {
  try {
    const existing = await AsyncStorage.getItem(OFFLINE_KEY);
    return existing ? JSON.parse(existing) : [];
  } catch {
    return [];
  }
}
