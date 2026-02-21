import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { HELP_CATEGORIES, CATEGORY_ICON_MAP, type HelpCategory } from '@/lib/types';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, isLoggedIn, isLoading } = useAuth();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.replace('/onboarding');
    }
  }, [isLoading, isLoggedIn]);

  if (isLoading || !user) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + webTopInset + 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user.name.split(' ')[0]}</Text>
            <Text style={styles.subGreeting}>How can we help today?</Text>
          </View>
          <Pressable
            style={styles.notifButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/(tabs)/activity');
            }}
          >
            <Ionicons name="notifications-outline" size={24} color={Colors.text} />
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.safetyBanner}>
          <View style={styles.safetyIcon}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.secondary} />
          </View>
          <View style={styles.safetyTextContainer}>
            <Text style={styles.safetyTitle}>Safe Community</Text>
            <Text style={styles.safetySubtitle}>All users verified. OTP-based completion.</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.actionCards}>
          <Pressable
            style={({ pressed }) => [styles.actionCard, styles.needHelpCard, pressed && styles.cardPressed]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/need-help');
            }}
          >
            <View style={styles.actionCardIcon}>
              <Ionicons name="hand-right" size={32} color={Colors.primary} />
            </View>
            <Text style={styles.actionCardTitle}>Need Help</Text>
            <Text style={styles.actionCardSubtitle}>Post a request for nearby help</Text>
            <View style={styles.actionCardArrow}>
              <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.actionCard, styles.offerHelpCard, pressed && styles.cardPressed]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/offer-help');
            }}
          >
            <View style={[styles.actionCardIcon, styles.offerIcon]}>
              <MaterialCommunityIcons name="handshake" size={32} color={Colors.secondary} />
            </View>
            <Text style={styles.actionCardTitle}>Offer Help</Text>
            <Text style={styles.actionCardSubtitle}>Help someone near you</Text>
            <View style={[styles.actionCardArrow, styles.offerArrow]}>
              <Ionicons name="arrow-forward" size={20} color={Colors.secondary} />
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.nearbySection}>
          <View style={styles.nearbyHeader}>
            <View style={styles.nearbyDot} />
            <Text style={styles.nearbyText}>12 people nearby ready to help</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Quick Categories</Text>
          <View style={styles.categoriesGrid}>
            {HELP_CATEGORIES.map((cat) => (
              <CategoryCard key={cat} category={cat} />
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function CategoryCard({ category }: { category: HelpCategory }) {
  const iconInfo = CATEGORY_ICON_MAP[category];
  return (
    <Pressable
      style={({ pressed }) => [styles.categoryCard, pressed && styles.cardPressed]}
      onPress={() => {
        Haptics.selectionAsync();
        router.push('/need-help');
      }}
    >
      <View style={styles.categoryIconWrapper}>
        <Ionicons name={iconInfo.name as any} size={24} color={Colors.primary} />
      </View>
      <Text style={styles.categoryText} numberOfLines={1}>{category}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 16,
    color: Colors.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontFamily: 'Inter_700Bold',
    fontSize: 26,
    color: Colors.text,
  },
  subGreeting: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  safetyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondaryLight,
    borderRadius: 14,
    padding: 14,
    marginBottom: 24,
    gap: 12,
  },
  safetyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  safetyTextContainer: {
    flex: 1,
  },
  safetyTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.secondaryDark,
  },
  safetySubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.secondaryDark,
    opacity: 0.8,
    marginTop: 2,
  },
  actionCards: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 24,
  },
  actionCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    minHeight: 170,
    justifyContent: 'space-between',
  },
  needHelpCard: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  offerHelpCard: {
    backgroundColor: Colors.secondaryLight,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  actionCardIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  offerIcon: {},
  actionCardTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 4,
  },
  actionCardSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  actionCardArrow: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  offerArrow: {
    backgroundColor: 'rgba(22, 163, 74, 0.1)',
  },
  nearbySection: {
    marginBottom: 24,
  },
  nearbyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  nearbyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondary,
  },
  nearbyText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  categoriesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '30%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  categoryIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
});
