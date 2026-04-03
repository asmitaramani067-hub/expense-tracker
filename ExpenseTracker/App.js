import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View, ActivityIndicator } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import AuthScreen from './src/screens/AuthScreen';
import { COLORS } from './src/utils/colors';
import { getStoredToken, getStoredUser, logout } from './src/services/api';

const Tab = createBottomTabNavigator();
const icons = { Home: '🏠', Expenses: '📋', Insights: '📊' };

class ErrorBoundary extends React.Component {
  state = { error: null, info: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
    this.setState({ info });
  }
  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff' }}>
          <Text style={{ fontSize: 16, color: 'red', textAlign: 'center', marginBottom: 12 }}>
            {this.state.error.toString()}
          </Text>
          <Text style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
            {this.state.info?.componentStack?.slice(0, 300)}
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
        tabBarIcon: () => <Text style={{ fontSize: 22 }}>{icons[route.name]}</Text>,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.subtext,
        tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: COLORS.border, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle: { backgroundColor: COLORS.background },
        headerTitleStyle: { fontWeight: '800', color: COLORS.text, fontSize: 18 },
        headerShadowVisible: false,
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 16, gap: 8 }}>
            <Text style={{ fontSize: 13, color: COLORS.subtext }}>{user?.name}</Text>
            <Text
              style={{ fontSize: 13, color: COLORS.danger, fontWeight: '700' }}
              onPress={onLogout}
            >
              Logout
            </Text>
          </View>
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Expenses" component={ExpensesScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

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
