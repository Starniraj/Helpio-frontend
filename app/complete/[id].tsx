import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { updateHelpRequest } from '@/lib/storage';

export default function CompleteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState<'otp' | 'rating' | 'done'>('otp');
  const [otp, setOtp] = useState('');
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const verifyOtp = () => {
    if (otp.length < 4) {
      Alert.alert('Invalid OTP', 'Please enter the 4-digit completion code.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setStep('rating');
  };

  const submitRating = async () => {
    if (rating === 0) {
      Alert.alert('Rate your experience', 'Please select a rating before submitting.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (id) {
      await updateHelpRequest(id, { status: 'completed' });
    }
    if (user) {
      await updateUser({
        totalHelps: user.totalHelps + 1,
        rating: user.rating > 0 ? (user.rating + rating) / 2 : rating,
        earnings: user.earnings + 150,
      });
    }
    setStep('done');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset, paddingBottom: insets.bottom + webBottomInset }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Complete Help</Text>
        <View style={{ width: 44 }} />
      </View>

      {step === 'otp' && (
        <View style={styles.content}>
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.otpSection}>
            <View style={styles.otpIconCircle}>
              <Ionicons name="key" size={36} color={Colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Completion Code</Text>
            <Text style={styles.sectionSubtitle}>
              Ask the person you helped for their 4-digit completion code
            </Text>
            <TextInput
              style={styles.otpInput}
              placeholder="Enter 4-digit code"
              placeholderTextColor={Colors.textTertiary}
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={4}
              textAlign="center"
            />
            <Text style={styles.otpHint}>Demo: Enter any 4 digits</Text>
          </Animated.View>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, otp.length < 4 && styles.actionBtnDisabled, pressed && otp.length >= 4 && styles.actionBtnPressed]}
            onPress={verifyOtp}
            disabled={otp.length < 4}
          >
            <Text style={[styles.actionBtnText, otp.length < 4 && styles.actionBtnTextDisabled]}>Verify Code</Text>
          </Pressable>
        </View>
      )}

      {step === 'rating' && (
        <View style={styles.content}>
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.ratingSection}>
            <Text style={styles.sectionTitle}>Rate Your Experience</Text>
            <Text style={styles.sectionSubtitle}>
              How was the help you received?
            </Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setRating(star);
                  }}
                >
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={44}
                    color={star <= rating ? Colors.warning : Colors.textTertiary}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              style={styles.reviewInput}
              placeholder="Write a review (optional)"
              placeholderTextColor={Colors.textTertiary}
              value={review}
              onChangeText={setReview}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </Animated.View>

          <View style={styles.ratingActions}>
            <Pressable
              style={styles.reportBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Alert.alert('Report', 'User has been reported. Our team will review this.');
              }}
            >
              <Ionicons name="flag-outline" size={18} color={Colors.danger} />
              <Text style={styles.reportText}>Report User</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.actionBtn, rating === 0 && styles.actionBtnDisabled, pressed && rating > 0 && styles.actionBtnPressed]}
              onPress={submitRating}
              disabled={rating === 0}
            >
              <Text style={[styles.actionBtnText, rating === 0 && styles.actionBtnTextDisabled]}>Submit Rating</Text>
            </Pressable>
          </View>
        </View>
      )}

      {step === 'done' && (
        <View style={styles.content}>
          <Animated.View entering={FadeIn.delay(200).duration(600)} style={styles.doneSection}>
            <View style={styles.doneCircle}>
              <Ionicons name="checkmark" size={56} color={Colors.white} />
            </View>
            <Text style={styles.doneTitle}>Help Completed!</Text>
            <Text style={styles.doneSubtitle}>
              Thank you for using Sahay. Your trust score has been updated.
            </Text>
            <View style={styles.doneStats}>
              <View style={styles.doneStat}>
                <Ionicons name="star" size={20} color={Colors.warning} />
                <Text style={styles.doneStatText}>Rating: {rating}/5</Text>
              </View>
              <View style={styles.doneStat}>
                <Ionicons name="shield-checkmark" size={20} color={Colors.secondary} />
                <Text style={styles.doneStatText}>Trust score updated</Text>
              </View>
            </View>
          </Animated.View>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, styles.doneBtn, pressed && styles.actionBtnPressed]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.dismissAll();
              router.replace('/(tabs)');
            }}
          >
            <Text style={styles.actionBtnText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </View>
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  closeBtn: {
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
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  otpSection: {
    alignItems: 'center',
    paddingTop: 40,
  },
  otpIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  otpInput: {
    width: 200,
    height: 64,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: Colors.text,
    letterSpacing: 12,
  },
  otpHint: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 12,
  },
  ratingSection: {
    alignItems: 'center',
    paddingTop: 40,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  reviewInput: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: 16,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.text,
    minHeight: 90,
  },
  ratingActions: {
    gap: 12,
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.dangerLight,
  },
  reportText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.danger,
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  actionBtnDisabled: {
    backgroundColor: Colors.surfaceAlt,
  },
  actionBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
    color: Colors.white,
  },
  actionBtnTextDisabled: {
    color: Colors.textTertiary,
  },
  doneSection: {
    alignItems: 'center',
    paddingTop: 60,
  },
  doneCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  doneTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: Colors.text,
    marginBottom: 12,
  },
  doneSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
    paddingHorizontal: 20,
  },
  doneStats: {
    gap: 12,
  },
  doneStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  doneStatText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: Colors.text,
  },
  doneBtn: {
    backgroundColor: Colors.secondary,
  },
});
