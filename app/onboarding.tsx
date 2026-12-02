import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useFocusEffect } from 'expo-router';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { MotionView, MotionCard, MotionButton } from '../components/motion';
import { colors } from '../constants/colors';
import { spacing } from '../constants/spacing';
import { typography } from '../constants/typography';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  illustration: any;
  animationConfig?: {
    enter: 'fade' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scale' | 'none';
    delay?: number;
    springConfig?: {
      damping?: number;
      stiffness?: number;
    };
  };
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: '1',
    title: 'Welcome to Closet Roulette',
    description: 'Discover your style with AI-powered outfit suggestions and friendly challenges.',
    illustration: require('../assets/illustrations/onboarding-1.svg'),
    animationConfig: {
      enter: 'slideUp',
      delay: 0,
      springConfig: { damping: 15, stiffness: 150 },
    },
  },
  {
    id: '2',
    title: 'Build Your Wardrobe',
    description: 'Add your favorite clothing items and see them come to life in the roulette.',
    illustration: require('../assets/illustrations/onboarding-2.svg'),
    animationConfig: {
      enter: 'fade',
      delay: 100,
      springConfig: { damping: 15, stiffness: 150 },
    },
  },
  {
    id: '3',
    title: 'Spin the Roulette',
    description: 'Let AI pick an outfit for you or challenge your friends to style-offs.',
    illustration: require('../assets/illustrations/onboarding-3.svg'),
    animationConfig: {
      enter: 'slideUp',
      delay: 200,
      springConfig: { damping: 15, stiffness: 150 },
    },
  },
  {
    id: '4',
    title: 'Connect with Friends',
    description: 'Share outfits, get feedback, and build a community of style enthusiasts.',
    illustration: require('../assets/illustrations/onboarding-4.svg'),
    animationConfig: {
      enter: 'fade',
      delay: 300,
      springConfig: { damping: 15, stiffness: 150 },
    },
  },
];

export default function Onboarding() {
  const { reduceMotion } = useReducedMotion();
  const { session, completeOnboarding } = useAuth();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setCurrentStep(0);
    }, [])
  );

  const [finished, setFinished] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setCurrentStep(0);
      setFinished(false);
    }, [])
  );

  useEffect(() => {
    if (currentStep >= onboardingSteps.length && !finished) {
      setFinished(true);
      handleFinish();
    }
  }, [currentStep, finished]);

  const step = onboardingSteps[currentStep];
  const isLastStep = currentStep === onboardingSteps.length - 1;

  const handleNext = () => {
    setCurrentStep(currentStep + 1);
  };

  const handleFinish = async () => {
    if (session) {
      await completeOnboarding();
      router.replace('/');
    }
  };

  if (currentStep >= onboardingSteps.length || finished) {
    return null;
  }

  const animationEnter = reduceMotion
    ? 'fade'
    : (step.animationConfig?.enter ?? 'slideUp');

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <MotionView
        enterAnimation={animationEnter}
        delay={step.animationConfig?.delay ?? 0}
        respectReducedMotion={reduceMotion}
        style={styles.stepContainer}
      >
        <MotionCard variant="elevated" style={styles.card}>
          {/* Illustration */}
          <View style={styles.illustrationContainer}>
            <Image
              source={step.illustration}
              style={styles.illustration}
            />
          </View>

          {/* Title and Description */}
          <View style={[styles.content]}>
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.description}>{step.description}</Text>
          </View>

          {/* Action Button */}
          <MotionButton
            title={isLastStep ? 'Get Started' : 'Next'}
            variant="primary"
            size="lg"
            fullWidth
            style={{ marginTop: spacing.lg }}
            onPress={isLastStep ? handleFinish : handleNext}
          />
        </MotionCard>
      </MotionView>

      {/* Skip button on subsequent steps */}
      {currentStep > 0 && (
        <View style={styles.skipContainer}>
          <MotionButton
            title="Skip"
            variant="ghost"
            size="sm"
            onPress={handleFinish}
            style={{ position: 'absolute', top: 20, right: 20 }}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    padding: spacing.xxl,
  },
  stepContainer: {
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface.primary,
    borderRadius: 20,
    padding: spacing.xxl,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    alignItems: 'center',
  },
  illustrationContainer: {
    width: 200,
    height: 200,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  illustration: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  title: {
    ...typography.headlineLarge,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
    fontWeight: '700',
  },
  description: {
    ...typography.bodyMedium,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  skipContainer: {
    alignSelf: 'flex-end',
    marginTop: spacing.xl,
  },
});