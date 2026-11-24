/**
 * PrivacyPolicyScreen - Google Play compliant privacy policy
 * Must be accessible from app store listing and within the app
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet, Linking } from 'react-native';
import { MotionView } from '../motion/MotionView';
import { MotionButton } from '../motion/MotionButton';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { spacing, radius } from '../../constants/spacing';
import { typography } from '../../constants/typography';

interface PrivacyPolicyScreenProps {
  onBack: () => void;
  onAccept?: () => void;
  showAcceptButton?: boolean;
}

const PrivacyPolicyScreen: React.FC<PrivacyPolicyScreenProps> = ({
  onBack,
  onAccept,
  showAcceptButton = false,
}) => {
  const { reduceMotion } = useReducedMotion();
  const lastUpdated = 'November 22, 2026';
  const effectiveDate = 'November 22, 2026';

  const sections = [
    {
      id: 'introduction',
      title: '1. Introduction',
      content: `Welcome to Closet Roulette ("we," "our," or "us"). We respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application. Please read it carefully.`
    },
    {
      id: 'data-collection',
      title: '2. Information We Collect',
      subsections: [
        {
          title: '2.1 Information You Provide',
          content: 'We collect information you provide directly to us, including:\n• Account information (username, email address, password hash)\n• Profile information (display name, avatar, bio)\n• Content you create (clothing items, outfits, challenge submissions)\n• Communications (support requests, feedback)'
        },
        {
          title: '2.2 Information We Collect Automatically',
          content: 'When you use our app, we automatically collect:\n• Device information (model, OS version, unique identifiers)\n• Usage data (features used, time spent, interactions)\n• Log data (IP address, access times, error reports)\n• Analytics events (via Firebase Analytics)'
        },
        {
          title: '2.3 Information from Third Parties',
          content: 'If you sign in with Apple or Google, we receive:\n• Your name, email, and profile picture\n• Unique identifier from the auth provider'
        }
      ]
    },
    {
      id: 'data-use',
      title: '3. How We Use Your Information',
      content: 'We use your information to:\n• Provide and maintain the app functionality\n• Process transactions and manage your account\n• Personalize your experience and recommendations\n• Send service-related communications\n• Improve and develop new features\n• Ensure safety and prevent abuse\n• Comply with legal obligations'
    },
    {
      id: 'data-sharing',
      title: '4. Information Sharing',
      content: 'We do not sell your personal information. We may share data:\n• With your consent (e.g., public profile, challenge submissions)\n• With service providers (Supabase for database/auth, Firebase for analytics)\n• For legal compliance (court orders, regulatory requirements)\n• In aggregate/anonymized form for analytics\n• In connection with a business transfer (merger, acquisition)'
    },
    {
      id: 'data-retention',
      title: '5. Data Retention',
      content: 'We retain your data while your account is active. After account deletion:\n• Profile data: Deleted immediately or anonymized\n• Content data: Deleted within 30 days\n• Backup logs: Retained up to 90 days for disaster recovery\n• Legal compliance records: Retained as required by law'
    },
    {
      id: 'user-rights',
      title: '6. Your Rights (GDPR & CCPA)',
      content: 'You have the right to:\n• Access your personal data\n• Rectify inaccurate data\n• Erase your data (via in-app account deletion)\n• Restrict processing\n• Data portability (export your data in-app)\n• Object to processing\n• Withdraw consent at any time\n\nTo exercise these rights, use the in-app settings or contact us at privacy@closetroulette.app'
    },
    {
      id: 'data-security',
      title: '7. Data Security',
      content: 'We implement appropriate technical and organizational measures:\n• Encryption in transit (TLS 1.2+) and at rest (AES-256)\n• Supabase Row Level Security for data isolation\n• Regular security assessments\n• Access controls and authentication\n• However, no internet transmission is 100% secure'
    },
    {
      id: 'children',
      title: '8. Children\'s Privacy',
      content: 'Our app is not directed to children under 13 (or 16 in EU). We do not knowingly collect data from children. If you believe a child has provided data, contact us immediately for deletion.'
    },
    {
      id: 'international',
      title: '9. International Transfers',
      content: 'Your data may be processed in the United States and other countries where our service providers operate. We ensure adequate protection through Standard Contractual Clauses and other mechanisms.'
    },
    {
      id: 'changes',
      title: '10. Changes to This Policy',
      content: 'We may update this policy. Material changes will be notified in-app and via email. Continued use after changes constitutes acceptance. Last updated: ' + lastUpdated
    },
    {
      id: 'contact',
      title: '11. Contact Us',
      content: 'Questions about this policy or your data?\nEmail: privacy@closetroulette.app\nAddress: Closet Roulette, Privacy Team\n\nData Protection Officer: dpo@closetroulette.app'
    }
  ];

  const openExternalLink = (url: string) => {
    Linking.openURL(url).catch(() => {
      // Silently fail if link can't be opened
    });
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <MotionButton
          title="Back"
          variant="ghost"
          size="sm"
          leftIcon={<Text>←</Text>}
          onPress={onBack}
          style={styles.backButton}
        />
      </View>

      <MotionView
        enterAnimation="fade"
        delay={0}
        respectReducedMotion={reduceMotion}
        style={styles.titleSection}
      >
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.meta}>Effective: {effectiveDate}</Text>
        <Text style={styles.meta}>Last Updated: {lastUpdated}</Text>
      </MotionView>

      {sections.map((section, index) => (
        <MotionView
          key={section.id}
          enterAnimation="slideUp"
          delay={index * 50}
          respectReducedMotion={reduceMotion}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>{section.title}</Text>

          {section.content && (
            <Text style={styles.sectionContent}>{section.content}</Text>
          )}

          {section.subsections?.map((subsection, subIndex) => (
            <View key={subsection.title} style={styles.subsection}>
              <Text style={styles.subsectionTitle}>{subsection.title}</Text>
              <Text style={styles.sectionContent}>{subsection.content}</Text>
            </View>
          ))}
        </MotionView>
      ))}

      {showAcceptButton && onAccept && (
        <MotionView
          enterAnimation="slideUp"
          delay={sections.length * 50}
          respectReducedMotion={reduceMotion}
          style={styles.acceptSection}
        >
          <MotionButton
            title="I Accept"
            variant="primary"
            size="lg"
            fullWidth
            onPress={onAccept}
          />
        </MotionView>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © {new Date().getFullYear()} Closet Roulette. All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.md,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  title: {
    ...typography.headlineLarge,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  meta: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.headlineMedium,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  sectionContent: {
    ...typography.bodyMedium,
    color: colors.text.secondary,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  subsection: {
    marginTop: spacing.lg,
    paddingLeft: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.brand.primary,
  },
  subsectionTitle: {
    ...typography.titleMedium,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  acceptSection: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
  },
  footer: {
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
    alignItems: 'center',
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
});

export { PrivacyPolicyScreen };