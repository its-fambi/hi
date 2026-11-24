/**
 * TermsOfServiceScreen - Google Play compliant Terms of Service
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

interface TermsOfServiceScreenProps {
  onBack: () => void;
  onAccept?: () => void;
  showAcceptButton?: boolean;
}

const TermsOfServiceScreen: React.FC<TermsOfServiceScreenProps> = ({
  onBack,
  onAccept,
  showAcceptButton = false,
}) => {
  const { reduceMotion } = useReducedMotion();
  const lastUpdated = 'November 22, 2026';
  const effectiveDate = 'November 22, 2026';

  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content: `By downloading, accessing, or using Closet Roulette ("the App"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree, do not use the App. These Terms constitute a legally binding agreement between you and Closet Roulette ("Company," "we," "us," or "our").`
    },
    {
      id: 'eligibility',
      title: '2. Eligibility',
      content: `You must be at least 13 years old (16 in the EU/EEA) to use this App. By using the App, you represent and warrant that you meet this age requirement and have the legal capacity to enter into these Terms. If you are under 18, you must have parental consent.`
    },
    {
      id: 'account',
      title: '3. Your Account',
      subsections: [
        {
          title: '3.1 Registration',
          content: 'You must provide accurate, current, and complete information during registration. You may not use a false identity or impersonate another person.'
        },
        {
          title: '3.2 Account Security',
          content: 'You are responsible for maintaining the confidentiality of your password and for all activity under your account. Notify us immediately of any unauthorized use.'
        },
        {
          title: '3.3 Account Deletion',
          content: 'You may delete your account at any time through the in-app settings. Upon deletion, your data will be permanently removed per our Privacy Policy.'
        }
      ]
    },
    {
      id: 'license',
      title: '4. License Grant',
      content: `Subject to these Terms, we grant you a limited, non-exclusive, non-transferable, revocable license to use the App for personal, non-commercial purposes. You may not:\n• Copy, modify, or distribute the App\n• Reverse engineer or decompile the App\n• Use the App for any illegal or unauthorized purpose\n• Interfere with the App's security features\n• Use automated systems to access the App`
    },
    {
      id: 'user-content',
      title: '5. User Content',
      subsections: [
        {
          title: '5.1 Ownership',
          content: 'You retain ownership of content you create ("User Content"). By posting User Content, you grant us a worldwide, non-exclusive, royalty-free license to use, display, reproduce, and distribute it in connection with the App.'
        },
        {
          title: '5.2 Responsibility',
          content: 'You are solely responsible for your User Content. You represent you have all necessary rights to your content and it does not violate these Terms or applicable law.'
        },
        {
          title: '5.3 Content Guidelines',
          content: 'User Content must not:\n• Contain hate speech, harassment, or threats\n• Include sexually explicit or pornographic material\n• Promote illegal activities or violence\n• Infringe intellectual property rights\n• Contain spam, malware, or deceptive content\n• Impersonate others or misrepresent affiliation'
        },
        {
          title: '5.4 Moderation',
          content: 'We reserve the right to review, remove, or restrict access to any User Content that violates these Terms. We may use automated and human moderation. You can report violations using the in-app reporting feature.'
        }
      ]
    },
    {
      id: 'community',
      title: '6. Community Guidelines',
      content: `Our community is built on respect and creativity. Please:\n• Be kind and respectful to other users\n• Give constructive feedback\n• Credit inspiration when appropriate\n• Report inappropriate behavior\n• Don't spam or self-promote excessively\n\nViolations may result in warnings, content removal, temporary suspension, or permanent ban.`
    },
    {
      id: 'challenges',
      title: '7. Challenges & Submissions',
      content: `Challenges are community-driven activities. By participating:\n• You agree to the challenge rules set by the creator\n• Submissions must follow content guidelines\n• Voting should be fair and genuine\n• Creators can moderate their challenge submissions\n• We may feature outstanding submissions\n• No purchase necessary to participate`
    },
    {
      id: 'prohibited',
      title: '8. Prohibited Conduct',
      content: `You agree not to:\n• Violate any law or regulation\n• Infringe intellectual property\n• Harass, bully, or threaten others\n• Upload viruses or malicious code\n• Attempt unauthorized access\n• Scrape, crawl, or index the App\n• Use bots or automated scripts\n• Sell, trade, or transfer accounts\n• Use the App for commercial purposes without permission`
    },
    {
      id: 'intellectual-property',
      title: '9. Intellectual Property',
      content: `The App and its original content (excluding User Content), features, and functionality are owned by Closet Roulette and protected by international copyright, trademark, and patent laws. Our trademarks, logos, and trade dress may not be used without permission.`
    },
    {
      id: 'disclaimer',
      title: '10. Disclaimers',
      content: `THE APP IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE APP WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.`
    },
    {
      id: 'limitation',
      title: '11. Limitation of Liability',
      content: `TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL CLOSET ROULETTE BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR GOODWILL, ARISING FROM YOUR USE OF THE APP. OUR TOTAL LIABILITY SHALL NOT EXCEED $100 OR THE AMOUNT YOU PAID IN THE LAST 12 MONTHS.`
    },
    {
      id: 'indemnification',
      title: '12. Indemnification',
      content: `You agree to defend, indemnify, and hold harmless Closet Roulette from any claims, damages, or expenses (including attorney fees) arising from your use of the App, violation of these Terms, or violation of any third-party rights.`
    },
    {
      id: 'termination',
      title: '13. Termination',
      content: `We may terminate or suspend your access immediately, without prior notice, for breach of these Terms. Upon termination, your right to use the App ceases. Sections 5, 9, 10, 11, 12, 13, 14, 15, and 16 survive termination.`
    },
    {
      id: 'changes',
      title: '14. Changes to Terms',
      content: `We may modify these Terms at any time. Material changes will be notified in-app at least 30 days before taking effect. Continued use after changes constitutes acceptance. If you disagree, your sole remedy is to delete your account.`
    },
    {
      id: 'governing-law',
      title: '15. Governing Law & Disputes',
      content: `These Terms are governed by the laws of Delaware, USA, without regard to conflict of laws. Any disputes will be resolved in the state or federal courts of Delaware. You waive any right to class action or jury trial.`
    },
    {
      id: 'contact',
      title: '16. Contact Information',
      content: `Questions about these Terms?\nEmail: legal@closetroulette.app\nAddress: Closet Roulette, Legal Team\n\nFor privacy concerns: privacy@closetroulette.app`
    }
  ];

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
        <Text style={styles.title}>Terms of Service</Text>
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

export { TermsOfServiceScreen };