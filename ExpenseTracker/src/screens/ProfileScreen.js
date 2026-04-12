import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../utils/colors';
import { changePassword, deleteAccount, logout } from '../services/api';
import PrivacyPolicyScreen from './PrivacyPolicyScreen';

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function Row({ icon, label, value, onPress, danger, chevron = true }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Icon name={icon} size={18} color={danger ? COLORS.danger : COLORS.primary} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, danger && { color: COLORS.danger }]}>{label}</Text>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      </View>
      {chevron && onPress && (
        <Icon name="chevron-right" size={20} color={COLORS.subtext} />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ user, onLogout, onUserUpdate }) {
  const [modal, setModal]       = useState(null); // 'password' | 'delete' | 'privacy'
  const [loading, setLoading]   = useState(false);

  // Change password state
  const [oldPass, setOldPass]   = useState('');
  const [newPass, setNewPass]   = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showOld, setShowOld]   = useState(false);
  const [showNew, setShowNew]   = useState(false);

  // Delete account state
  const [deletePass, setDeletePass] = useState('');
  const [showDel, setShowDel]   = useState(false);

  const openModal = (type) => {
    setOldPass(''); setNewPass(''); setConfirmPass('');
    setDeletePass('');
    setModal(type);
  };

  const handleChangePassword = async () => {
    if (!oldPass || !newPass || !confirmPass)
      return Alert.alert('Missing', 'Please fill all fields');
    if (newPass.length < 6)
      return Alert.alert('Weak', 'New password must be at least 6 characters');
    if (newPass !== confirmPass)
      return Alert.alert('Mismatch', 'New passwords do not match');
    setLoading(true);
    const result = await changePassword(oldPass, newPass);
    setLoading(false);
    if (result.success) {
      setModal(null);
      Alert.alert('Done', 'Password changed successfully');
    } else {
      Alert.alert('Error', result.error || 'Could not change password');
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePass) return Alert.alert('Missing', 'Enter your password to confirm');
    Alert.alert(
      'Delete Account',
      'This will permanently delete all your data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Forever', style: 'destructive',
          onPress: async () => {
            setLoading(true);
            const result = await deleteAccount(deletePass);
            setLoading(false);
            if (result.success) {
              setModal(null);
              await logout();
              onLogout();
            } else {
              Alert.alert('Error', result.error || 'Could not delete account');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: onLogout },
    ]);
  };

  const initials = (user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

      {/* Avatar */}
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'User'}</Text>
        <Text style={styles.email}>{user?.email || ''}</Text>
      </View>

      <Section title="Account">
        <Row icon="account-outline" label="Full Name" value={user?.name} />
        <Row icon="email-outline" label="Email" value={user?.email} />
        <Row icon="lock-reset" label="Change Password" onPress={() => openModal('password')} />
      </Section>

      <Section title="Legal">
        <Row icon="shield-check-outline" label="Privacy Policy" onPress={() => setModal('privacy')} />
      </Section>

      <Section title="Danger Zone">
        <Row icon="logout" label="Logout" onPress={handleLogout} danger />
        <Row icon="trash-can-outline" label="Delete Account" onPress={() => openModal('delete')} danger />
      </Section>

      <Text style={styles.version}>SpendSmart v1.0.0</Text>

      {/* Change Password Modal */}
      <Modal transparent animationType="slide" visible={modal === 'password'} onRequestClose={() => setModal(null)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Change Password</Text>

            <Text style={styles.label}>Current Password</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input} secureTextEntry={!showOld}
                placeholder="Current password" placeholderTextColor={COLORS.subtext}
                value={oldPass} onChangeText={setOldPass}
              />
              <TouchableOpacity onPress={() => setShowOld(v => !v)}>
                <Icon name={showOld ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>New Password</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input} secureTextEntry={!showNew}
                placeholder="Min 6 characters" placeholderTextColor={COLORS.subtext}
                value={newPass} onChangeText={setNewPass}
              />
              <TouchableOpacity onPress={() => setShowNew(v => !v)}>
                <Icon name={showNew ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirm New Password</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input} secureTextEntry
                placeholder="Repeat new password" placeholderTextColor={COLORS.subtext}
                value={confirmPass} onChangeText={setConfirmPass}
              />
            </View>

            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleChangePassword} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Update</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Privacy Policy Modal */}
      <Modal visible={modal === 'privacy'} animationType="slide" onRequestClose={() => setModal(null)}>
        <View style={{ flex: 1 }}>
          <View style={styles.privacyHeader}>
            <TouchableOpacity onPress={() => setModal(null)} style={styles.backBtn}>
              <Icon name="arrow-left" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.privacyHeaderTitle}>Privacy Policy</Text>
          </View>
          <PrivacyPolicyScreen />
        </View>
      </Modal>

      {/* Delete Account Modal */}   
         <Modal transparent animationType="slide" visible={modal === 'delete'} onRequestClose={() => setModal(null)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.deleteHeader}>
              {/* <Icon name="alert-circle" size={32} color={COLORS.danger} /> */}
              <Text style={styles.sheetTitle}>Delete Account</Text>
            </View>
            <Text style={styles.deleteWarning}>
              All your expenses, budgets and data will be permanently deleted. This cannot be undone.
            </Text>

            <Text style={styles.label}>Enter Password to Confirm</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input} secureTextEntry={!showDel}
                placeholder="Your password" placeholderTextColor={COLORS.subtext}
                value={deletePass} onChangeText={setDeletePass}
              />
              <TouchableOpacity onPress={() => setShowDel(v => !v)}>
                <Icon name={showDel ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.subtext} />
              </TouchableOpacity>
            </View>

            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteSaveBtn} onPress={handleDeleteAccount} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Delete</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { paddingBottom: 40 },

  hero: { alignItems: 'center', backgroundColor: COLORS.primary, paddingTop: 32, paddingBottom: 36 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '900', color: '#fff' },
  name: { fontSize: 22, fontWeight: '900', color: '#fff', marginBottom: 4 },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },

  section: { marginTop: 24, marginHorizontal: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '800', color: COLORS.subtext, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  sectionCard: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },

  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F4F8' },
  rowIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rowIconDanger: { backgroundColor: COLORS.dangerLight },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  rowValue: { fontSize: 12, color: COLORS.subtext, marginTop: 2 },

  version: { textAlign: 'center', fontSize: 12, color: COLORS.subtext, marginTop: 32 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 20, fontWeight: '900', color: COLORS.text, marginBottom: 20 },

  label: { fontSize: 12, fontWeight: '700', color: COLORS.subtext, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 14,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14, marginBottom: 16,
  },
  input: { flex: 1, paddingVertical: 13, fontSize: 15, color: COLORS.text },

  btnRow: { flexDirection: 'row', marginTop: 4 },
  cancelBtn: { flex: 1, padding: 15, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', marginRight: 10 },
  cancelText: { color: COLORS.subtext, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 2, padding: 15, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center' },
  deleteSaveBtn: { flex: 2, padding: 15, borderRadius: 14, backgroundColor: COLORS.danger, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  deleteHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  deleteWarning: { fontSize: 14, color: COLORS.subtext, marginBottom: 20, lineHeight: 20 },

  privacyHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 14, paddingTop: 44 },
  backBtn: { marginRight: 12, padding: 4 },
  privacyHeaderTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
});
