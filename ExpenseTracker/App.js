import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AuthScreen from './src/screens/AuthScreen';
import Loader from './src/components/Loader';
import { COLORS } from './src/utils/colors';
import { getStoredToken, getStoredUser, logout } from './src/services/api';
import { initNotifications } from './src/utils/notifications';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home:     { active: 'home',            inactive: 'home-outline' },
  Expenses: { active: 'receipt',         inactive: 'receipt-outline' },
  Insights: { active: 'chart-bar',       inactive: 'chart-bar' },
  Profile:  { active: 'account-circle',  inactive: 'account-circle-outline' },
};

class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.background }}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>😵</Text>
          <Text style={{ fontSize: 16, color: COLORS.danger, textAlign: 'center', fontWeight: '700' }}>
            Something went wrong
          </Text>
          <Text style={{ fontSize: 13, color: COLORS.subtext, textAlign: 'center', marginTop: 8 }}>
            {this.state.error.toString()}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

function MainTabs({ user, onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => (
          <Icon
            name={focused ? TAB_ICONS[route.name].active : TAB_ICONS[route.name].inactive}
            size={24}
            color={color}
          />
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.subtext,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          height: 64,
          paddingBottom: 10,
          paddingTop: 6,
          shadowColor: COLORS.primary,
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        headerStyle: { backgroundColor: COLORS.white, elevation: 0, shadowOpacity: 0 },
        headerTitleStyle: { fontWeight: '900', color: COLORS.text, fontSize: 18 },
        headerShadowVisible: false,
        headerRight: () => (
          <View style={styles.headerRight}>
            <View style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>
                {(user?.name || 'U')[0].toUpperCase()}
              </Text>
            </View>
          </View>
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        options={{ title: 'SpendSmart' }}
      >
        {(props) => <HomeScreen {...props} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Expenses" component={ExpensesScreen} options={{ title: 'My Expenses' }} />
      <Tab.Screen name="Insights" component={InsightsScreen} options={{ title: 'Insights' }} />
      <Tab.Screen name="Profile" options={{ title: 'Profile' }}>
        {(props) => <ProfileScreen {...props} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initNotifications(); // set up channel + handler once on app start
  }, []);

  useEffect(() => {
    (async () => {
      const token = await getStoredToken();
      if (token) {
        const u = await getStoredUser();
        setUser(u);
      }
      setLoading(false);
    })();
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  if (loading) return <Loader message="Starting up..." />;

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        {user ? (
          <NavigationContainer>
            <MainTabs user={user} onLogout={handleLogout} />
          </NavigationContainer>
        ) : (
          <AuthScreen onAuth={setUser} />
        )}
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row', alignItems: 'center',
    marginRight: 16, gap: 10,
  },
  headerAvatar: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  headerAvatarText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  logoutBtn: { fontSize: 13, color: COLORS.danger, fontWeight: '700' },
});
