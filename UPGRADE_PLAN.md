# Closet Roulette - Google Play Ready Upgrade Plan

## Overview
Transform the existing functional app into a polished, Google Play compliant app with modern motion design inspired by motionsites.ai patterns.

---

## Phase 1: Foundation & Configuration (Priority: Critical)

### 1.1 App Configuration for Google Play
- [ ] Update `app.json` with proper metadata (version, bundle ID, permissions, adaptive icon)
- [ ] Add `privacy-policy-url` and `support-url`
- [ ] Configure proper Android permissions (camera, storage, internet)
- [ ] Set target SDK version and compile SDK
- [ ] Add Play Integrity API configuration

### 1.2 TypeScript & Code Quality
- [ ] Enable strict TypeScript mode
- [ ] Fix all TypeScript errors
- [ ] Add ESLint + Prettier configuration
- [ ] Add Husky pre-commit hooks

---

## Phase 2: Modern Motion Design System (Priority: High)

### 2.1 Animation Infrastructure
- [ ] Install `react-native-reanimated` v3+
- [ ] Install `react-native-gesture-handler`
- [ ] Create animation utilities (spring, timing, shared transitions)
- [ ] Add layout animations for lists and modals

### 2.2 Design Token System
- [ ] Extended color palette (semantic colors, dark/light mode support)
- [ ] Spacing scale with fluid/responsive values
- [ ] Typography scale with font weights
- [ ] Shadow/elevation system
- [ ] Border radius scale
- [ ] Motion tokens (durations, easings, spring configs)

### 2.3 Core UI Components (Motion-Enhanced)
- [ ] `MotionView` - Animated container with enter/exit/layout animations
- [ ] `MotionButton` - Press/tap feedback with haptic support
- [ ] `MotionCard` - Card with hover/press states and layout transitions
- [ ] `MotionModal` - Modal with spring animations and backdrop blur
- [ ] `MotionTabBar` - Animated tab bar with indicator
- [ ] `MotionList` - FlatList with layout animations
- [ ] `Skeleton` - Shimmer loading placeholders
- [ ] `Toast` / `Snackbar` - Animated notifications

### 2.4 Screen Transitions
- [ ] Shared element transitions between screens
- [ ] Stack navigation with custom animations
- [ ] Tab bar with animated indicator

---

## Phase 3: Report User Feature (Priority: Critical for Play Store)

### 3.1 Database Schema Updates
- [ ] Add `reports` table with RLS policies
- [ ] Add `report_reasons` enum/table
- [ ] Add `blocked_users` table
- [ ] Create database triggers for auto-moderation flags

### 3.2 Backend Services
- [ ] `reportService.ts` - Submit, list, resolve reports
- [ ] `moderationService.ts` - Auto-flagging, content review
- [ ] Admin functions for reviewing reports

### 3.3 UI Components
- [ ] `ReportUserModal` - Multi-step report flow with reasons
- [ ] `ReportReasonPicker` - Categorized reasons (harassment, spam, inappropriate, etc.)
- [ ] `BlockUserConfirmation` - Block + report flow
- [ ] Report status tracking for user

### 3.4 Integration Points
- [ ] Profile screen: "Report user" button
- [ ] Challenge submissions: "Report outfit" button
- [ ] Friends list: "Report/Block" on each friend
- [ ] Chat/messages (if added later): Report message

---

## Phase 4: Google Play Compliance Features (Priority: Critical)

### 4.1 Account Deletion
- [ ] Add `deleteAccount` function in auth service
- [ ] Create `AccountDeletionScreen` with confirmation flow
- [ ] Implement data purge (cascade delete user data)
- [ ] Add "Delete Account" in Profile settings

### 4.2 Privacy & Legal
- [ ] `PrivacyPolicyScreen` - Full privacy policy content
- [ ] `TermsOfServiceScreen` - Terms of service
- [ ] `DataUsageScreen` - What data we collect and why
- [ ] Cookie/Tracking consent (if applicable)
- [ ] GDPR/CCPA compliance helpers

### 4.3 Content Moderation
- [ ] Image moderation (integrate with Supabase storage policies)
- [ ] Text content filtering (usernames, captions, challenge descriptions)
- [ ] Automated flagging for review

### 4.4 Accessibility (a11y)
- [ ] Semantic labels on all interactive elements
- [ ] Proper heading hierarchy
- [ ] Color contrast ratios (WCAG AA)
- [ ] Dynamic type support
- [ ] Screen reader testing
- [ ] Focus management in modals

### 4.5 Permissions Handling
- [ ] Runtime permission requests with rationale
- [ ] Permission denial handling with settings deep-link
- [ ] Minimal permission scope

---

## Phase 5: Polish & UX Excellence (Priority: High)

### 5.1 Onboarding Flow
- [ ] Welcome carousel with motion
- [ ] Permission priming screens
- [ ] Interactive tutorial (add first item, spin roulette)
- [ ] Empty states with illustrations

### 5.2 Loading & Error States
- [ ] Global error boundary
- [ ] Skeleton screens for all list views
- [ ] Retry mechanisms with exponential backoff
- [ ] Offline-first indicators

### 5.3 Performance
- [ ] Image optimization (resize, compress, WebP)
- [ ] Bundle size analysis
- [ ] Lazy loading for heavy screens
- [ ] Memory leak prevention

### 5.4 Micro-interactions
- [ ] Haptic feedback on key actions
- [ ] Spring animations on button press
- [ ] Staggered list item animations
- [ ] Pull-to-refresh with custom animation
- [ ] Confetti/celebration on achievements

---

## Phase 6: Testing & Release Prep (Priority: High)

### 6.1 Testing
- [ ] Unit tests for services and utilities
- [ ] Component tests for critical UI
- [ ] E2E tests for key flows (auth, add item, spin, challenge)
- [ ] Accessibility audit
- [ ] Performance profiling

### 6.2 Release Configuration
- [ ] EAS Build configuration for production
- [ ] App signing setup
- [ ] Play Console listing assets (screenshots, feature graphic, video)
- [ ] Release notes template
- [ ] Staged rollout configuration

---

## Dependencies to Add

```json
{
  "dependencies": {
    "react-native-reanimated": "~3.16.0",
    "react-native-gesture-handler": "~2.20.0",
    "react-native-haptic-feedback": "~2.2.0",
    "expo-blur": "~14.0.0",
    "expo-haptics": "~14.0.0",
    "expo-image": "~2.0.0",
    "react-native-confetti-cannon": "^1.5.0",
    "lottie-react-native": "~7.1.0",
    "@react-native-community/slider": "~4.5.0"
  },
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^8.0.0",
    "@typescript-eslint/parser": "^8.0.0",
    "eslint": "^9.0.0",
    "prettier": "^3.3.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0"
  }
}
```

---

## Database Migration (supabase/migration_report_feature.sql)

```sql
-- Report reasons enum
CREATE TYPE report_reason AS ENUM (
  'harassment',
  'hate_speech',
  'inappropriate_content',
  'spam',
  'impersonation',
  'self_harm',
  'violence',
  'sexual_content',
  'copyright',
  'other'
);

-- Reports table
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reported_content_type TEXT CHECK (reported_content_type IN ('profile', 'submission', 'challenge', 'username', 'avatar')),
  reported_content_id UUID,
  reason REPORT_REASON NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
  moderator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  moderator_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Blocked users
CREATE TABLE public.blocked_users (
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (blocker_id, blocked_id)
);

-- RLS Policies
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;

-- Users can create reports
CREATE POLICY "reports insert" ON public.reports FOR INSERT TO authenticated
  WITH CHECK (reporter_id = auth.uid());

-- Users can see their own reports
CREATE POLICY "reports own" ON public.reports FOR SELECT TO authenticated
  USING (reporter_id = auth.uid());

-- Users can manage their blocks
CREATE POLICY "blocks own" ON public.blocked_users FOR ALL TO authenticated
  USING (blocker_id = auth.uid()) WITH CHECK (blocker_id = auth.uid());

-- Function to check if user is blocked
CREATE OR REPLACE FUNCTION public.is_blocked(uid UUID, other_uid UUID) RETURNS BOOLEAN
LANGUAGE SQL SECURITY DEFINER STABLE SET SEARCH_PATH = PUBLIC AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.blocked_users
    WHERE (blocker_id = uid AND blocked_id = other_uid)
       OR (blocker_id = other_uid AND blocked_id = uid)
  );
$$;

-- Trigger to auto-resolve reports after 30 days (optional)
-- Add moderation queue table for admin review
```

---

## Implementation Order

1. **Week 1**: Foundation + Design System + Report Feature (Database + Backend)
2. **Week 2**: Motion UI Components + Report UI + Account Deletion
3. **Week 3**: Privacy/Legal Screens + Accessibility + Permissions
4. **Week 4**: Polish + Testing + Release Prep

---

## Notes on motionsites.ai Style

Key patterns from modern motion design sites:
- **Staggered entrance animations** - Items animate in sequence
- **Spring physics** - Natural, bouncy feel (damping: 15-20, stiffness: 150-200)
- **Shared layout transitions** - Elements morph between screens
- **Micro-interactions** - Every tap has visual + haptic feedback
- **Reduced motion support** - Respect `prefers-reduced-motion`
- **Meaningful motion** - Animation communicates state changes
- **Performance first** - 60fps, worklet-based animations