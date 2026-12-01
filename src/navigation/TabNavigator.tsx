
import React from 'react';
import {SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import HomeScreen from '../screens/home/HomeScreen';
import CartScreen from '../screens/cart/CartScreen';
import OrderHistoryScreen from '../screens/order/OrderHistoryScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ChatbotScreen from '../screens/recommendation/ChatbotScreen';
import FavoriteScreen from '../screens/favorite/FavoriteScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {

  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 10);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['left', 'right']}>
    <Tab.Navigator
      initialRouteName="Trang chủ"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E84C3D',
        tabBarInactiveTintColor: '#888888',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
       height: 58 + bottomPadding,
       paddingBottom: bottomPadding,
       paddingTop: 6,
     },
      }}
    >
      <Tab.Screen
        name="Trang chủ"
        component={HomeScreen}
        options={{
          tabBarIcon: () => <TextIcon emoji="🏠" />,
        }}
      />

      <Tab.Screen
        name="Giỏ hàng"
        component={CartScreen}
        options={{
          tabBarIcon: () => <TextIcon emoji="🛒" />,
        }}
      />

      <Tab.Screen
        name="Đơn hàng"
        component={OrderHistoryScreen}
        options={{
          tabBarIcon: () => <TextIcon emoji="📋" />,
        }}
      />

      <Tab.Screen
        name="Favorite"
        component={FavoriteScreen}
        options={{
          title: 'Yêu thích',
          tabBarIcon: () => <TextIcon emoji="❤️" />,
        }}
      />

      <Tab.Screen
        name="Trợ lý AI"
        component={ChatbotScreen}
        options={{
          tabBarIcon: () => <TextIcon emoji="🤖" />,
        }}
      />

      <Tab.Screen
        name="Tài khoản"
        component={ProfileScreen}
        options={{
          tabBarIcon: () => <TextIcon emoji="👤" />,
        }}
      />
    </Tab.Navigator>
    </SafeAreaView>
  );
}

function TextIcon({ emoji }: { emoji: string }) {
  return <Text>{emoji}</Text>;
}
