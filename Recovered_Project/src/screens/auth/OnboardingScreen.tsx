import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

const SLIDES = [
  {
    title: 'Welcome, Students!',
    description: 'Access to class schedule, checking grades, and never forget exam dates.',
  },
  {
    title: 'Welcome, Lecturers!',
    description: 'Enhance your teaching experience with class management and QR attendance.',
  },
  {
    title: 'Ready to start your journey with MY HCMUTE',
    description: 'Explore your academic journey in one unified application.',
  },
];

/**
 * Reconstructed from Metro Module 2085 (OnboardingScreen)
 */
export function OnboardingScreen(): React.ReactElement {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [step, setStep] = useState(0);

  const isLast = step === SLIDES.length - 1;
  const current = SLIDES[step];

  const handleNext = () => {
    if (isLast) {
      navigation.replace('LoginScreen');
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.skipBtn} onPress={() => navigation.replace('LoginScreen')}>
        <Text style={styles.skipText}>Bỏ qua</Text>
      </Pressable>

      <View style={styles.body}>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.subtitle}>{current.description}</Text>

        <View style={styles.dots}>
          {SLIDES.map((_, idx) => (
            <View key={idx} style={[styles.dot, idx === step && styles.activeDot]} />
          ))}
        </View>
      </View>

      <Pressable style={styles.button} onPress={handleNext}>
        <Text style={styles.buttonText}>{isLast ? 'Get Started' : 'Tiếp theo'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
    backgroundColor: Colors.primary.p50,
  },
  skipBtn: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  skipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.primary.p800,
  },
  body: {
    alignItems: 'center',
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    color: Colors.primary.p900,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.neutral.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary.p200,
  },
  activeDot: {
    width: 20,
    backgroundColor: Colors.primary.p900,
  },
  button: {
    backgroundColor: Colors.primary.p900,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    color: Colors.neutral.white,
  },
});
