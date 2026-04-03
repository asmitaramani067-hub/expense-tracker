import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { addExpense } from '../services/api';
import { COLORS } from '../utils/colors';

export default function QuickAdd({ onAdded }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setLoading(true);
    const result = await addExpense(trimmed);
    setLoading(false);

    if (result.success) {
      setText('');
      onAdded && onAdded(result.data);
    } else if (result.offline) {
      setText('');
      Alert.alert('Saved Offline', 'No internet. Expense saved locally.');
      onAdded && onAdded(null);
    } else {
      Alert.alert('Error', 'Could not add expense. Try "50 tea" format.');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder='Type expense... e.g. "50 tea" or "1200 rent"'
        placeholderTextColor={COLORS.subtext}
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleAdd}
        returnKeyType="done"
      />
      <TouchableOpacity
        style={[styles.btn, !text.trim() && styles.btnDisabled]}
        onPress={handleAdd}
        disabled={!text.trim() || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.btnText}>Add</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  btnDisabled: { backgroundColor: COLORS.border },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
