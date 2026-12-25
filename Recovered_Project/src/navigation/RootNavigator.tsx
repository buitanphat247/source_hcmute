import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AdmissionLoginScreen,
  AdmissionMenuScreen,
  AdmissionScreen,
  ForgotPasswordScreen,
  LoginScreen,
  OnboardingScreen,
  SplashScreen,
} from '../screens';
import type { RootStackParamList } from '../types';
import { LecturerStack } from './LecturerStack';
import { navigationRef } from './navigationRef';
import { SharedStack } from './SharedStack';
import { StudentStack } from './StudentStack';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Reconstructed from Metro Module 560 (RootNavigator)
 */
export function RootNavigator(): React.ReactElement {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName="SplashScreen"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="OnboardingScreen" component={OnboardingScreen} />
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
        <Stack.Screen name="AdmissionLoginScreen" component={AdmissionLoginScreen} />
        <Stack.Screen name="AdmissionMenuScreen" component={AdmissionMenuScreen} />
        <Stack.Screen name="AdmissionScreen" component={AdmissionScreen} />
        <Stack.Screen name="StudentStack" component={StudentStack} />
        <Stack.Screen name="LecturerStack" component={LecturerStack} />
        <Stack.Screen name="SharedStack" component={SharedStack} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
