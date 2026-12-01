import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import SplashScreen      from '../screens/auth/SplashScreen';
import LoginScreen       from '../screens/auth/LoginScreen';
import RegisterScreen    from '../screens/auth/RegisterScreen';
import HomeScreen        from '../screens/home/HomeScreen';
import ActiveRideScreen  from '../screens/ride/ActiveRideScreen';
import EarningsScreen    from '../screens/earnings/EarningsScreen';
import RidesScreen       from '../screens/ride/RidesScreen';
import DocumentsScreen   from '../screens/documents/DocumentsScreen';
import ProfileScreen     from '../screens/profile/ProfileScreen';
import SupportScreen     from '../screens/support/SupportScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

function CaptainTabs() {
  return (
    <Tab.Navigator screenOptions={{
      tabBarStyle: { backgroundColor: '#111', borderTopColor: '#1a1a1a', height: 60, paddingBottom: 8 },
      tabBarActiveTintColor: '#FFD700',
      tabBarInactiveTintColor: '#555',
      headerShown: false,
    }}>
      <Tab.Screen name="Home"      component={HomeScreen}     options={{ tabBarLabel: 'Home',     tabBarIcon: () => '🏠' }} />
      <Tab.Screen name="Rides"     component={RidesScreen}    options={{ tabBarLabel: 'Rides',    tabBarIcon: () => '🗺️' }} />
      <Tab.Screen name="Earnings"  component={EarningsScreen} options={{ tabBarLabel: 'Earnings', tabBarIcon: () => '💰' }} />
      <Tab.Screen name="Documents" component={DocumentsScreen}options={{ tabBarLabel: 'Docs',     tabBarIcon: () => '📄' }} />
      <Tab.Screen name="Profile"   component={ProfileScreen}  options={{ tabBarLabel: 'Profile',  tabBarIcon: () => '👤' }} />
    </Tab.Navigator>
  );
}

export default function CaptainNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash"     component={SplashScreen} />
        <Stack.Screen name="Login"      component={LoginScreen} />
        <Stack.Screen name="Register"   component={RegisterScreen} />
        <Stack.Screen name="Main"       component={CaptainTabs} />
        <Stack.Screen name="ActiveRide" component={ActiveRideScreen} />
        <Stack.Screen name="Support"    component={SupportScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
