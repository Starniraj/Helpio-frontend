import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { HELP_CATEGORIES, CATEGORY_ICON_MAP, type HelpCategory, type UrgencyLevel } from '@/lib/types';
import { saveHelpRequest, generateId } from '@/lib/storage';

export default function NeedHelpScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<HelpCategory | null>(null);
  const [description, setDescription] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [budget, setBudget] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Medium');
  const [isPosting, setIsPosting] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const quickDescriptions: Record<HelpCategory, string[]> = {
    'Ride / Lift': ['Need a ride to office', 'Airport drop needed', 'Quick lift nearby'],
    'Delivery': ['Pick up parcel', 'Food delivery needed', 'Documents to deliver'],
    'Vehicle Help': ['Flat tyre', 'Battery dead', 'Engine won\'t start'],
    'Home Help': ['Tap leaking', 'Switch not working', 'Door lock stuck'],
    'Emergency': ['Locked out', 'Need medicine urgently', 'Small accident help'],
    'Other': ['Heavy lifting help', 'Need a tool', 'Quick errand'],
  };

  const handlePost = async () => {
    if (!user || !category || !description.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsPosting(true);
    try {
      const request = {
        id: generateId(),
        userId: user.id,
        userName: user.name,
        userProfession: user.profession,
        userRating: user.rating,
        isVerified: user.isVerified,
        category,
        description: description.trim(),
        isPaid,
        budget: isPaid ? parseInt(budget) || 0 : 0,
        urgency,
        status: 'active' as const,
        createdAt: Date.now(),
        distance: 0,
      };
      await saveHelpRequest(request);
      router.back();
    } catch (e) {
      console.error(e);
    } finally {
      setIsPosting(false);
    }
  };

  const canProceedStep2 = !!category;
  const canPost = !!category && description.trim().length > 0 && (!isPaid || (parseInt(budget) > 0));

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => {
            if (step > 1) setStep(step - 1);
            else router.back();
          }} style={styles.closeButton}>
            <Ionicons name={step > 1 ? "arrow-back" : "close"} size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.topTitle}>Need Help</Text>
          <View style={styles.stepIndicator}>
            <Text style={styles.stepText}>Step {step}/2</Text>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${step * 50}%` }]} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + webBottomInset + 100 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <>
              <Animated.Text entering={FadeInDown.delay(100).duration(400)} style={styles.sectionTitle}>
                What do you need help with?
              </Animated.Text>

              <View style={styles.categoryGrid}>
                {HELP_CATEGORIES.map((cat, i) => {
                  const iconInfo = CATEGORY_ICON_MAP[cat];
                  return (
                    <Animated.View key={cat} entering={FadeInDown.delay(150 + i * 50).duration(400)} style={styles.categoryAnimWrap}>
                      <Pressable
                        style={[styles.categoryCard, category === cat && styles.categoryCardActive]}
                        onPress={() => {
                          Haptics.selectionAsync();
                          setCategory(cat);
                        }}
                      >
                        <View style={[styles.categoryIcon, category === cat && styles.categoryIconActive]}>
                          <Ionicons name={iconInfo.name as any} size={28} color={category === cat ? Colors.white : Colors.primary} />
                        </View>
                        <Text style={[styles.categoryLabel, category === cat && styles.categoryLabelActive]}>
                          {cat}
                        </Text>
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </View>
            </>
          )}

          {step === 2 && category && (
            <>
              <Animated.Text entering={FadeInDown.delay(100).duration(400)} style={styles.sectionTitle}>
                Describe your need
              </Animated.Text>

              <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.quickOptions}>
                {quickDescriptions[category].map((desc) => (
                  <Pressable
                    key={desc}
                    style={[styles.quickChip, description === desc && styles.quickChipActive]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setDescription(desc);
                    }}
                  >
                    <Text style={[styles.quickChipText, description === desc && styles.quickChipTextActive]}>
                      {desc}
                    </Text>
                  </Pressable>
                ))}
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(300).duration(400)}>
                <TextInput
                  style={styles.descInput}
                  placeholder="Or type your description..."
                  placeholderTextColor={Colors.textTertiary}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.optionSection}>
                <Text style={styles.optionTitle}>Urgency</Text>
                <View style={styles.urgencyRow}>
                  {(['Low', 'Medium', 'High'] as UrgencyLevel[]).map((u) => (
                    <Pressable
                      key={u}
                      style={[styles.urgencyChip, urgency === u && styles.urgencyActive,
                        u === 'High' && urgency === u && styles.urgencyHigh]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setUrgency(u);
                      }}
                    >
                      <Text style={[styles.urgencyText, urgency === u && styles.urgencyTextActive,
                        u === 'High' && urgency === u && styles.urgencyTextHigh]}>
                        {u}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.optionSection}>
                <Text style={styles.optionTitle}>Payment</Text>
                <View style={styles.paymentRow}>
                  <Pressable
                    style={[styles.paymentOption, !isPaid && styles.paymentActive]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setIsPaid(false);
                    }}
                  >
                    <Ionicons name="heart" size={20} color={!isPaid ? Colors.secondary : Colors.textTertiary} />
                    <Text style={[styles.paymentText, !isPaid && styles.paymentTextActive]}>Free</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.paymentOption, isPaid && styles.paymentActivePaid]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setIsPaid(true);
                    }}
                  >
                    <Ionicons name="cash" size={20} color={isPaid ? Colors.primary : Colors.textTertiary} />
                    <Text style={[styles.paymentText, isPaid && styles.paymentTextActivePaid]}>Paid</Text>
                  </Pressable>
                </View>

                {isPaid && (
                  <View style={styles.budgetInput}>
                    <Text style={styles.currencyPrefix}>Rs</Text>
                    <TextInput
                      style={styles.budgetField}
                      placeholder="Enter budget"
                      placeholderTextColor={Colors.textTertiary}
                      value={budget}
                      onChangeText={setBudget}
                      keyboardType="numeric"
                    />
                  </View>
                )}
              </Animated.View>
            </>
          )}
        </ScrollView>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + webBottomInset + 16 }]}>
          {step === 1 ? (
            <Pressable
              style={({ pressed }) => [styles.actionButton, !canProceedStep2 && styles.buttonDisabled, pressed && !!canProceedStep2 && styles.buttonPressed]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setStep(2);
              }}
              disabled={!canProceedStep2}
            >
              <Text style={[styles.actionButtonText, !canProceedStep2 && styles.buttonTextDisabled]}>Continue</Text>
              <Ionicons name="arrow-forward" size={20} color={canProceedStep2 ? Colors.white : Colors.textTertiary} />
            </Pressable>
          ) : (
            <Pressable
              style={({ pressed }) => [styles.actionButton, styles.postButton, !canPost && styles.buttonDisabled, pressed && !!canPost && styles.buttonPressed]}
              onPress={handlePost}
              disabled={!canPost || isPosting}
            >
              <Ionicons name="paper-plane" size={20} color={canPost ? Colors.white : Colors.textTertiary} />
              <Text style={[styles.actionButtonText, !canPost && styles.buttonTextDisabled]}>
                {isPosting ? 'Posting...' : 'Post Request'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
    color: Colors.text,
  },
  stepIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
  },
  stepText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.primary,
  },
  progressBar: {
    height: 3,
    backgroundColor: Colors.surfaceAlt,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 20,
  },
  categoryGrid: {
    gap: 12,
  },
  categoryAnimWrap: {
    width: '100%',
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  categoryCardActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIconActive: {
    backgroundColor: Colors.primary,
  },
  categoryLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
  },
  categoryLabelActive: {
    color: Colors.primaryDark,
  },
  quickOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  quickChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  quickChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  quickChipTextActive: {
    color: Colors.primary,
  },
  descInput: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: 16,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: Colors.text,
    minHeight: 100,
    marginBottom: 24,
  },
  optionSection: {
    marginBottom: 24,
  },
  optionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
  },
  urgencyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  urgencyChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  urgencyActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  urgencyHigh: {
    backgroundColor: Colors.dangerLight,
    borderColor: Colors.danger,
  },
  urgencyText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  urgencyTextActive: {
    color: Colors.primary,
  },
  urgencyTextHigh: {
    color: Colors.danger,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  paymentOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  paymentActive: {
    backgroundColor: Colors.secondaryLight,
    borderColor: Colors.secondary,
  },
  paymentActivePaid: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  paymentText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: Colors.textSecondary,
  },
  paymentTextActive: {
    color: Colors.secondary,
  },
  paymentTextActivePaid: {
    color: Colors.primary,
  },
  budgetInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    height: 56,
    gap: 8,
  },
  currencyPrefix: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  budgetField: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: Colors.text,
    height: '100%',
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.background,
  },
  actionButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  postButton: {
    backgroundColor: Colors.secondary,
  },
  actionButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
    color: Colors.white,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    backgroundColor: Colors.surfaceAlt,
  },
  buttonTextDisabled: {
    color: Colors.textTertiary,
  },
});
