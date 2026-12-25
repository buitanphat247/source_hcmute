import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AccountScreen,
  ChangePasswordScreen,
  EditProfileScreen,
  IDCardScreen,
  NotificationDetailScreen,
  NotificationScreen,
  ProfileScreen,
} from '../screens';
import type { SharedStackParamList } from '../types';

const Stack = createNativeStackNavigator<SharedStackParamList>();

export function SharedStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
      <Stack.Screen name="AccountScreen" component={AccountScreen} />
      <Stack.Screen name="ChangePasswordScreen" component={ChangePasswordScreen} />
      <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
      <Stack.Screen name="NotificationDetailScreen" component={NotificationDetailScreen} />
      <Stack.Screen name="IDCardScreen" component={IDCardScreen} />
    </Stack.Navigator>
  );
}
