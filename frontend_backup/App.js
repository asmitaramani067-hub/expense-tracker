import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import { COLORS } from './src/utils/colors';

const Tab = createBottomTabNavigator();

const icons = { Home: '🏠', Expenses: '📋', Insights: '📊' };

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: () => (
              <Text style={{ fontSize: 22 }}>{icons[route.name]}</Text>
            ),
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.subtext,
            tabBarStyle: {
              backgroundColor: COLORS.white,
              borderTopColor: COLORS.border,
              height: 60,
              paddingBottom: 8,
            },
            tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
            headerStyle: { backgroundColor: COLORS.background },
            headerTitleStyle: { fontWeight: '800', color: COLORS.text, fontSize: 18 },
            headerShadowVisible: false,
          })}
        >
          <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
          <Tab.Screen name="Expenses" component={ExpensesScreen} options={{ title: 'Expenses' }} />
          <Tab.Screen name="Insights" component={InsightsScreen} options={{ title: 'Insights' }} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
