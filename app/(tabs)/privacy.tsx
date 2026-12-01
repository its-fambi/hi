import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

export default function PrivacyScreen() {
  const { colors: themeColors } = useTheme();

  return (
    <Screen style={{ backgroundColor: themeColors.background.primary }}>
      <ScreenHeader title="Privacy Policy" right={null} />

      <View style={styles.content}>
        <Text style={[styles.lastUpdated, { color: themeColors.text.tertiary }]}>Last updated: November 28, 2026</Text>

        <SectionTitle>1. Introduction</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          Welcome to Closet Roulette. We respect your privacy and are committed to protecting your personal data.
          This privacy policy explains how we collect, use, and safeguard your information when you use our mobile application.
        </Text>

        <SectionTitle>2. Information We Collect</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We collect the following types of information:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Account Information: Username, email address, and authentication data when you create an account.</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Profile Data: Profile picture, preferences, and settings you choose to share.</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Closet Data: Clothing items, outfits, and wardrobe information you add to the app.</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Usage Data: How you interact with the app, features used, and performance metrics.</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Device Information: Device model, operating system, and app version for compatibility and debugging.</Text>
        </View>

        <SectionTitle>3. How We Use Your Information</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We use your information to:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Provide and maintain the Closet Roulette service</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Generate personalized outfit recommendations</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Enable social features like challenges and friend connections</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Send important account notifications and updates</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Improve app performance and user experience</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Ensure security and prevent fraud</Text>
        </View>

        <SectionTitle>4. Data Storage & Security</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          Your data is stored securely using Supabase (a PostgreSQL database with built-in authentication).
          We implement industry-standard security measures including encryption in transit (TLS 1.2+) and at rest.
          Your password is never stored in plain text — it is hashed using bcrypt via Supabase Auth.
        </Text>

        <SectionTitle>5. Data Sharing</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We do not sell your personal data. We may share information only in these circumstances:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• With your explicit consent (e.g., sharing outfits with friends)</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• With service providers who process data on our behalf (Supabase for database/auth)</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• When required by law or to protect our rights and safety</Text>
        </View>

        <SectionTitle>6. Your Rights</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          You have the right to:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Access your personal data</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Correct inaccurate data</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Request deletion of your account and data</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Export your data in a portable format</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Opt out of non-essential communications</Text>
        </View>

        <SectionTitle>7. Data Retention</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We retain your data while your account is active. Upon account deletion,
          we delete your personal data within 30 days, except where retention is required by law.
          Anonymized analytics data may be retained indefinitely.
        </Text>

        <SectionTitle>8. Children's Privacy</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          Closet Roulette is not intended for children under 13. We do not knowingly collect
          personal information from children under 13. If you believe we have collected such
          information, please contact us immediately.
        </Text>

        <SectionTitle>9. Changes to This Policy</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We may update this policy from time to time. We will notify you of any material
          changes by updating the "Last updated" date and through in-app notifications.
        </Text>

        <SectionTitle>10. Contact Us</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          If you have questions about this Privacy Policy, please contact us at:
        </Text>
        <Text style={[styles.contact, { color: themeColors.text.brand }]}>privacy@closetroulette.app</Text>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: themeColors.text.tertiary }]}>
            Closet Roulette • Made with care for your style journey
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  lastUpdated: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: spacing.md,
  },
  body: {
    ...typography.bodyMedium,
    lineHeight: 24,
  },
  bulletList: {
    gap: spacing.sm,
    marginLeft: spacing.md,
  },
  bullet: {
    ...typography.bodyMedium,
    lineHeight: 24,
  },
  contact: {
    ...typography.bodyMedium,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  footer: {
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'transparent', // Will be set dynamically
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
});