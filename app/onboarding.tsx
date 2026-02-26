import React, { useState, useRef } from 'react';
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
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  reload,
  signInWithEmailAndPassword,
} from "firebase/auth";

import { auth } from "@/lib/firebase";
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { PROFESSIONS, PROFESSION_ICONS, type Profession } from '@/lib/types';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [step, setStep] = useState<'welcome' | 'details' | 'otp'>('welcome');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profession, setProfession] = useState<Profession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const handleGetStarted = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStep('details');
  };

  // Firebase user creation - sends verification email
  const handleSendOtp = async () => {
    if (!name.trim() || !phone.trim() || !email.trim() || !profession) return;

    try {
      setIsLoading(true);

      // Temporary password
      const tempPassword = "Temp@123456";

      let userCredential;

      try {
        // Try to create new user
        userCredential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          tempPassword
        );

        await sendEmailVerification(userCredential.user);
      } catch (createError: any) {
        // Handle "email-already-in-use" error
        if (createError.code === 'auth/email-already-in-use') {
          console.log('Email already exists, attempting to sign in...');
          
          try {
            // Try to sign in with existing email
            userCredential = await signInWithEmailAndPassword(
              auth,
              email.trim(),
              tempPassword
            );

            // Check if email is already verified
            if (userCredential.user.emailVerified) {
              // Skip verification and go directly to login
              setFirebaseUser(userCredential.user);
              await reload(userCredential.user);
              
              // Direct login without verification
              // const token = await userCredential.user.getIdToken();
              
              // try {
              //   const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/sync`, {
              //     method: "POST",
              //     headers: {
              //       "Content-Type": "application/json",
              //       Authorization: `Bearer ${token}`,
              //     },
              //     body: JSON.stringify({
              //       firebaseUid: userCredential.user.uid,
              //       name,
              //       phone,
              //       email,
              //       profession,
              //     }),
              //   });

              //   if (!response.ok) {
              //     throw new Error('Backend sync failed');
              //   }
              // } catch (syncError) {
              //   console.error('Backend sync error:', syncError);
              // }

              await login(name.trim(), phone.trim(), email.trim(), profession);
              router.replace("/(tabs)");
              return;
            } else {
              // Email still needs verification
              setFirebaseUser(userCredential.user);
              setStep("otp");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          } catch (signInError: any) {
            console.error('Sign in error:', signInError);
            alert('This email is already registered but password is incorrect.');
          }
          return;
        }

        // Other Firebase errors
        throw createError;
      }

      setFirebaseUser(userCredential.user);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep("otp");
    } catch (e: any) {
      console.error('Firebase error:', e);
      alert(e.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  //handle verify otp by checking if email is verified in firebase, since we are using email for verification

  const handleVerifyOtp = async () => {
  if (!firebaseUser || !profession) return;

  setOtpVerifying(true);

  try {
    // 🔥 reload firebase user to get fresh email verification status
    await reload(firebaseUser);

    // ✅ Check CURRENT user (not firebaseUser state)
    const currentUser = auth.currentUser;
    
    if (!currentUser) {
      alert("Session expired. Please try again.");
      setStep('details');
      return;
    }

    if (!currentUser.emailVerified) {
      alert("Please verify your email first. Check your inbox for verification link.");
      return;
    }

    console.log('✅ Email verified! Logging in...');

    // ✅ Get Firebase token
    const token = await currentUser.getIdToken();

    // 📤 BACKEND SYNC - send user data to backend
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firebaseUid: currentUser.uid,
          name,
          phone,
          email,
          profession,
        }),
      });

      if (!response.ok) {
        console.error('Backend sync failed:', response.statusText);
      }
    } catch (syncError) {
      console.error('Backend sync error:', syncError);
      // Continue with local login even if backend fails
    }

    // 💾 Local login (cache)
    await login(
      name.trim(),
      phone.trim(),
      email.trim(),
      profession
    );

    router.replace("/(tabs)");

  } catch (e) {
    console.error('Verification error:', e);
    alert('Verification failed. Please try again.');
  } finally {
    setOtpVerifying(false);
  }
};
  const canSubmit = name.trim().length > 0 && phone.trim().length >= 10 && email.includes('@') && profession;

  if (step === 'welcome') {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset, paddingBottom: insets.bottom + webBottomInset }]}>
        <View style={styles.welcomeContent}>
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="hand-left" size={40} color={Colors.white} />
            </View>
          </Animated.View>
          <Animated.Text entering={FadeInDown.delay(400).duration(600)} style={styles.brandName}>
            Helpio
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(600).duration(600)} style={styles.tagline}>
            Instant local help,{'\n'}when you need it most
          </Animated.Text>
          <Animated.View entering={FadeInDown.delay(800).duration(600)} style={styles.trustBadges}>
            <View style={styles.trustItem}>
              <Ionicons name="shield-checkmark" size={18} color={Colors.secondary} />
              <Text style={styles.trustText}>Verified Users</Text>
            </View>
            <View style={styles.trustDot} />
            <View style={styles.trustItem}>
              <Ionicons name="location" size={18} color={Colors.primary} />
              <Text style={styles.trustText}>Hyperlocal</Text>
            </View>
            <View style={styles.trustDot} />
            <View style={styles.trustItem}>
              <Ionicons name="flash" size={18} color={Colors.warning} />
              <Text style={styles.trustText}>Instant</Text>
            </View>
          </Animated.View>
        </View>
        <Animated.View entering={FadeInUp.delay(1000).duration(600)} style={styles.welcomeBottom}>
          <Pressable
            style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
            onPress={handleGetStarted}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.white} />
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  if (step === 'otp') {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
          <View style={styles.otpContent}>
            <Animated.View entering={FadeInDown.delay(100).duration(500)}>
              <Pressable onPress={() => setStep('details')} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={Colors.text} />
              </Pressable>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.otpIconContainer}>
              <View style={styles.otpIconCircle}>
                <Ionicons name="chatbubble-ellipses" size={36} color={Colors.primary} />
              </View>
            </Animated.View>

            <Animated.Text entering={FadeInDown.delay(300).duration(500)} style={styles.otpTitle}>
              Verify your email
            </Animated.Text>
            <Animated.Text entering={FadeInDown.delay(400).duration(500)} style={styles.otpSubtitle}>
              We sent a verification link to{'\n'}
              <Text style={styles.otpPhone}>{email}</Text>
              {'\n\n'}
              Click the link in your email inbox to verify your account, then come back and tap the button below.
            </Animated.Text>

            <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.emailVerifyHint}>
              <Ionicons name="mail-open" size={48} color={Colors.primary} />
              <Text style={styles.hintText}>Check your email</Text>
            </Animated.View>
          </View>

          <View style={[styles.bottomBar, { paddingBottom: insets.bottom + webBottomInset + 16 }]}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleVerifyOtp} 
              disabled={otpVerifying}
            >
              <Text style={[styles.primaryButtonText, otpVerifying && styles.buttonTextDisabled]}>
                {otpVerifying ? 'Checking verification...' : 'I verified my email'}
              </Text>
              {!otpVerifying && <Ionicons name="checkmark-circle" size={20} color={Colors.white} />}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.detailsContent, { paddingBottom: insets.bottom + webBottomInset + 100 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.delay(100).duration(500)}>
            <Pressable onPress={() => setStep('welcome')} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={Colors.text} />
            </Pressable>
          </Animated.View>

          <Animated.Text entering={FadeInDown.delay(200).duration(500)} style={styles.stepTitle}>
            Create your profile
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(300).duration(500)} style={styles.stepSubtitle}>
            Quick setup to start helping or getting help
          </Animated.Text>

          <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Your Name</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color={Colors.textTertiary} />
              <TextInput
                style={styles.textInput}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.textTertiary}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone Number</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.countryCode}>+91</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter 10-digit number"
                placeholderTextColor={Colors.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
          </Animated.View>


<Animated.View entering={FadeInDown.delay(550).duration(500)} style={styles.inputGroup}>
  <Text style={styles.inputLabel}>Email Address</Text>
  <View style={styles.inputWrapper}>
    <Ionicons name="mail-outline" size={20} color={Colors.textTertiary} />
    <TextInput
      style={styles.textInput}
      placeholder="Enter your email"
      placeholderTextColor={Colors.textTertiary}
      value={email}
      onChangeText={setEmail}
      keyboardType="email-address"
      autoCapitalize="none"
    />
  </View>
</Animated.View>
          <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Your Profession</Text>
            <View style={styles.professionGrid}>
              {PROFESSIONS.map((prof) => (
                <ProfessionChip
                  key={prof}
                  profession={prof}
                  selected={profession === prof}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setProfession(prof);
                  }}
                />
              ))}
            </View>
          </Animated.View>
        </ScrollView>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + webBottomInset + 16 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              !canSubmit && styles.buttonDisabled,
              pressed && !!canSubmit && styles.buttonPressed,
            ]}
            onPress={handleSendOtp}
            disabled={!canSubmit || isLoading}
          >
            <Text style={[styles.primaryButtonText, !canSubmit && styles.buttonTextDisabled]}>
              Verify Email
            </Text>
            {!isLoading && <Ionicons name="arrow-forward" size={20} color={canSubmit ? Colors.white : Colors.textTertiary} />}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function ProfessionChip({ profession, selected, onPress }: { profession: Profession; selected: boolean; onPress: () => void }) {
  const iconName = PROFESSION_ICONS[profession] as any;
  return (
    <Pressable
      style={[styles.professionChip, selected && styles.professionChipSelected]}
      onPress={onPress}
    >
      <FontAwesome5 name={iconName} size={16} color={selected ? Colors.primary : Colors.textSecondary} />
      <Text style={[styles.professionChipText, selected && styles.professionChipTextSelected]}>
        {profession}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  welcomeContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 36,
    color: Colors.text,
    marginBottom: 12,
  },
  tagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 32,
  },
  trustBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trustText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  trustDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  welcomeBottom: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryButtonText: {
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
  scrollView: {
    flex: 1,
  },
  detailsContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  stepTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: Colors.text,
    marginTop: 8,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.text,
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    gap: 12,
    height: 56,
  },
  countryCode: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  textInput: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: Colors.text,
    height: '100%',
  },
  professionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  professionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  professionChipSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  professionChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  professionChipTextSelected: {
    color: Colors.primary,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.background,
  },
  otpContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  otpIconContainer: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 28,
  },
  otpIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 26,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  otpSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 36,
  },
  otpPhone: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  otpBoxRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 28,
  },
  otpBox: {
    width: 60,
    height: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    fontFamily: 'Inter_700Bold',
    fontSize: 26,
    color: Colors.text,
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  otpResendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  otpResendText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  otpResendLink: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.primary,
  },
  otpHint: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  emailVerifyHint: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  hintText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.primary,
  },
});
