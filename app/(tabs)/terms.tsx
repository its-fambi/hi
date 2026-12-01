import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

export default function TermsScreen() {
  const { colors: themeColors } = useTheme();

  return (
    <Screen style={{ backgroundColor: themeColors.background.primary }}>
      <ScreenHeader title="Terms of Service" right={null} />

      <View style={styles.content}>
        <Text style={[styles.lastUpdated, { color: themeColors.text.tertiary }]}>Last updated: November 28, 2026</Text>

        <SectionTitle>1. Acceptance of Terms</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          By downloading, installing, or using the Closet Roulette mobile application ("App"),
          you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms,
          please do not use the App.
        </Text>

        <SectionTitle>2. Description of Service</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          Closet Roulette is a fashion and wardrobe management application that allows users to:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Catalog and organize their clothing items</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Generate outfit combinations using AI-powered suggestions</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Participate in style challenges with friends</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Share outfits and receive feedback from the community</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Track outfit history and wearing statistics</Text>
        </View>

        <SectionTitle>3. Account Registration</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          To use certain features, you must create an account. You agree to:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Provide accurate, current, and complete information</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Maintain the security of your account credentials</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Accept responsibility for all activities under your account</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Notify us immediately of any unauthorized use</Text>
        </View>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          You must be at least 13 years old to create an account. By creating an account,
          you represent and warrant that you meet this age requirement.
        </Text>

        <SectionTitle>4. User Content</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          "User Content" includes all clothing photos, outfit combinations, captions,
          challenge submissions, and other content you upload or create in the App.
        </Text>

        <Text style={[styles.subTitle, { color: themeColors.text.primary }]}>4.1 Ownership</Text>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          You retain all ownership rights to your User Content. By uploading User Content,
          you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce,
          modify, adapt, publish, and display your User Content solely for the purpose of
          providing and improving the App.
        </Text>

        <Text style={[styles.subTitle, { color: themeColors.text.primary }]}>4.2 Responsibility</Text>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          You are solely responsible for your User Content. You represent that you own or
          have the necessary rights to all content you upload, and that it does not violate
          any third-party rights or applicable laws.
        </Text>

        <Text style={[styles.subTitle, { color: themeColors.text.primary }]}>4.3 Prohibited Content</Text>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          You may not upload content that is illegal, harmful, offensive, infringing,
          defamatory, or otherwise objectionable. We reserve the right to remove any
          User Content that violates these Terms.
        </Text>

        <SectionTitle>5. Community Guidelines</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          When interacting with other users, you agree to:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Be respectful and constructive</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Not harass, bully, or threaten others</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Not spam or post misleading content</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Respect intellectual property rights</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Report inappropriate behavior using in-app tools</Text>
        </View>

        <SectionTitle>6. Intellectual Property</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          The App and its original content (excluding User Content), features, and functionality
          are owned by Closet Roulette and are protected by international copyright, trademark,
          and other intellectual property laws. You may not copy, modify, distribute, sell,
          or lease any part of the App without our written permission.
        </Text>

        <SectionTitle>7. Subscription & Purchases</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          The App is currently free to use. If we introduce paid features or subscriptions
          in the future, the following will apply:
        </Text>

        <View style={styles.bulletList}>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Payments are processed through Apple App Store / Google Play Store</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Subscriptions auto-renew unless cancelled 24 hours before the period ends</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• Refunds are handled per the respective app store's policies</Text>
          <Text style={[styles.bullet, { color: themeColors.text.primary }]}>• We may change pricing with 30 days' notice</Text>
        </View>

        <SectionTitle>8. Disclaimers</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          THE APP IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND,
          EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF
          MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO
          NOT WARRANT THAT THE APP WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES.
        </Text>

        <SectionTitle>9. Limitation of Liability</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, CLOSER ROULETTE SHALL NOT BE LIABLE FOR
          ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING
          LOSS OF PROFITS, DATA, OR GOODWILL, ARISING FROM YOUR USE OF THE APP. OUR TOTAL
          LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE CLAIM.
        </Text>

        <SectionTitle>10. Indemnification</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          You agree to indemnify and hold harmless Closet Roulette, its officers, directors,
          employees, and agents from any claims, damages, or expenses (including reasonable
          attorneys' fees) arising from your use of the App, violation of these Terms, or
          violation of any third-party rights.
        </Text>

        <SectionTitle>11. Termination</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We may suspend or terminate your access to the App at any time, with or without
          cause, including for violation of these Terms. Upon termination, your right to
          use the App ceases immediately. Provisions that should survive termination
          (ownership, disclaimers, limitations of liability) shall survive.
        </Text>

        <SectionTitle>12. Governing Law</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          These Terms shall be governed by and construed in accordance with the laws of
          the State of Delaware, USA, without regard to its conflict of law principles.
          Any disputes shall be resolved in the state or federal courts of Delaware.
        </Text>

        <SectionTitle>13. Changes to Terms</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          We may modify these Terms at any time. Material changes will be communicated
          through the App and by updating the "Last updated" date. Continued use after
          changes constitutes acceptance of the new Terms.
        </Text>

        <SectionTitle>14. Contact Information</SectionTitle>
        <Text style={[styles.body, { color: themeColors.text.primary }]}>
          If you have questions about these Terms, please contact us at:
        </Text>
        <Text style={[styles.contact, { color: themeColors.text.brand }]}>legal@closetroulette.app</Text>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: themeColors.text.tertiary }]}>
            Closet Roulette • Terms of Service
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
  subTitle: {
    ...typography.titleMedium,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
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
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
});