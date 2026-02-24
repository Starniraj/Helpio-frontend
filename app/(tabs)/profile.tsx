import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { PROFESSIONS, PROFESSION_ICONS, type Profession } from '@/lib/types';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, updateProfession } = useAuth();
  const [showProfessionPicker, setShowProfessionPicker] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  if (!user) return null;

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            console.log('[Profile] Logout button pressed');
            
            // Call logout function
            await logout();
            console.log('[Profile] Logout complete, navigating to onboarding');
            
            // Force navigation with small delay to ensure state updates
            setTimeout(() => {
              console.log('[Profile] Navigating now');
              router.replace('/onboarding');
            }, 100);
          } catch (error) {
            console.error('[Profile] Logout error:', error);
            // Try to navigate anyway
            router.replace('/onboarding');
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
            </View>
            {user.isVerified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />
              </View>
            )}
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <View style={styles.professionRow}>
            <FontAwesome5 name={PROFESSION_ICONS[user.profession] as any} size={14} color={Colors.textSecondary} />
            <Text style={styles.professionText}>{user.profession}</Text>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setShowProfessionPicker(!showProfessionPicker);
              }}
            >
              <Ionicons name="pencil" size={14} color={Colors.primary} />
            </Pressable>
          </View>
          <Text style={styles.phoneText}>{user.phone}</Text>
        </View>

        {showProfessionPicker && (
          <View style={styles.professionPicker}>
            <Text style={styles.pickerTitle}>Change Profession</Text>
            <View style={styles.professionGrid}>
              {PROFESSIONS.map((prof) => (
                <Pressable
                  key={prof}
                  style={[styles.profChip, user.profession === prof && styles.profChipActive]}
                  onPress={async () => {
                    Haptics.selectionAsync();
                    await updateProfession(prof);
                    setShowProfessionPicker(false);
                  }}
                >
                  <FontAwesome5 name={PROFESSION_ICONS[prof] as any} size={14} color={user.profession === prof ? Colors.primary : Colors.textSecondary} />
                  <Text style={[styles.profChipText, user.profession === prof && styles.profChipTextActive]}>{prof}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.statsRow}>
          <StatCard icon="shield-checkmark" label="Trust Score" value={`${user.trustScore}%`} color={Colors.primary} />
          <StatCard icon="star" label="Rating" value={user.rating > 0 ? user.rating.toFixed(1) : '--'} color={Colors.warning} />
          <StatCard icon="heart" label="Helps" value={String(user.totalHelps)} color={Colors.danger} />
        </View>

        <View style={styles.earningsCard}>
          <View style={styles.earningsLeft}>
            <MaterialCommunityIcons name="wallet" size={24} color={Colors.secondary} />
            <View>
              <Text style={styles.earningsLabel}>Total Earnings</Text>
              <Text style={styles.earningsValue}>Rs {user.earnings}</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuSection}>
          <MenuItem icon="document-text-outline" label="My Help History" onPress={() => router.push('/(tabs)/activity')} />
          <MenuItem icon="shield-outline" label="Safety Center" onPress={() => {}} />
          <MenuItem icon="help-circle-outline" label="How Sahay Works" onPress={() => {}} />
          <MenuItem icon="settings-outline" label="Settings" onPress={() => {}} />
        </View>

        <Pressable
          style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutPressed]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            handleLogout();
          }}
        >
          <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MenuItem({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.7 }]}
      onPress={onPress}
    >
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon as any} size={22} color={Colors.textSecondary} />
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 26,
    color: Colors.text,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginHorizontal: 20,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 14,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: Colors.white,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.white,
    borderRadius: 12,
  },
  profileName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 6,
  },
  professionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  professionText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  phoneText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  professionPicker: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pickerTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 12,
  },
  professionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  profChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  profChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  profChipTextActive: {
    color: Colors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  statValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    color: Colors.text,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textTertiary,
  },
  earningsCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.secondaryLight,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  earningsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  earningsLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.secondaryDark,
  },
  earningsValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
    color: Colors.secondaryDark,
  },
  menuSection: {
    marginHorizontal: 20,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 24,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuItemLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: Colors.text,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.dangerLight,
  },
  logoutPressed: {
    opacity: 0.8,
  },
  logoutText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: Colors.danger,
  },
});
