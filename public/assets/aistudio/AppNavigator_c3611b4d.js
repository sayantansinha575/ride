import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Screens
import SplashScreen    from '../screens/auth/SplashScreen';
import LoginScreen     from '../screens/auth/LoginScreen';
import HomeScreen      from '../screens/home/HomeScreen';
import BookingScreen   from '../screens/booking/BookingScreen';
import TrackingScreen  from '../screens/tracking/TrackingScreen';
import HistoryScreen   from '../screens/history/HistoryScreen';
import WalletScreen    from '../screens/wallet/WalletScreen';
import ProfileScreen   from '../screens/profile/ProfileScreen';
import SupportScreen   from '../screens/support/SupportScreen';
import ChatScreen      from '../screens/support/ChatScreen';
import ServicesScreen  from '../screens/home/ServicesScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const TAB_ICONS = {
  Home: '🏠', Rides: '🗺️', Wallet: '💰', Profile: '👤',
};

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => TAB_ICONS[route.name] || '•',
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#555',
        tabBarStyle: { backgroundColor: '#111', borderTopColor: '#1a1a1a', height: 60, paddingBottom: 8 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home"    component={HomeScreen} />
      <Tab.Screen name="Rides"   component={HistoryScreen} />
      <Tab.Screen name="Wallet"  component={WalletScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash"    component={SplashScreen} />
        <Stack.Screen name="Login"     component={LoginScreen} />
        <Stack.Screen name="Main"      component={HomeTabs} />
        <Stack.Screen name="Booking"   component={BookingScreen} />
        <Stack.Screen name="Tracking"  component={TrackingScreen} />
        <Stack.Screen name="Services"  component={ServicesScreen} />
        <Stack.Screen name="Support"   component={SupportScreen} />
        <Stack.Screen name="Chat"      component={ChatScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
