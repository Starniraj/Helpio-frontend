import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  Platform,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { CATEGORY_PROFESSION_MAP, CATEGORY_ICON_MAP, type HelpRequest, type HelpCategory } from '@/lib/types';
import { generateSampleRequests, getHelpRequests, updateHelpRequest } from '@/lib/storage';
import { useFocusEffect } from 'expo-router';

export default function OfferHelpScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const loadRequests = useCallback(async () => {
    if (!user) return;
    const stored = await getHelpRequests();
    const samples = generateSampleRequests(user.profession);
    const allRequests = [...stored, ...samples];

    const filtered = allRequests.filter((r) => {
      if (r.userId === user.id) return false;
      if (r.status !== 'active') return false;
      const professions = CATEGORY_PROFESSION_MAP[r.category as HelpCategory] || [];
      return professions.includes(user.profession);
    });

    setRequests(filtered);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRequests();
    setRefreshing(false);
  };

  const handleAccept = async (request: HelpRequest) => {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await updateHelpRequest(request.id, {
      status: 'accepted',
      acceptedBy: user.id,
    });
    router.push(`/chat/${request.id}`);
  };

  const renderRequest = ({ item, index }: { item: HelpRequest; index: number }) => (
    <RequestCard request={item} onAccept={() => handleAccept(item)} index={index} />
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Offer Help</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.filterBanner}>
        <Ionicons name="funnel" size={16} color={Colors.primary} />
        <Text style={styles.filterText}>
          Showing requests matching your profession: <Text style={styles.filterBold}>{user?.profession}</Text>
        </Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequest}
        contentContainerStyle={styles.listContent}
        scrollEnabled={!!requests.length}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No requests nearby</Text>
            <Text style={styles.emptySubtitle}>Pull down to refresh or check back later</Text>
          </View>
        }
      />
    </View>
  );
}

function RequestCard({ request, onAccept, index }: { request: HelpRequest; onAccept: () => void; index: number }) {
  const urgencyColor = request.urgency === 'High' ? Colors.danger : request.urgency === 'Medium' ? Colors.warning : Colors.secondary;
  const urgencyBg = request.urgency === 'High' ? Colors.dangerLight : request.urgency === 'Medium' ? Colors.warningLight : Colors.secondaryLight;

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <View style={styles.requestCard}>
        <View style={styles.cardTop}>
          <View style={styles.userInfo}>
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>{request.userName.charAt(0)}</Text>
            </View>
            <View>
              <View style={styles.nameRow}>
                <Text style={styles.userName}>{request.userName}</Text>
                {request.isVerified && (
                  <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />
                )}
              </View>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={12} color={Colors.warning} />
                <Text style={styles.ratingText}>{request.userRating.toFixed(1)}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.urgencyBadge, { backgroundColor: urgencyBg }]}>
            <Text style={[styles.urgencyText, { color: urgencyColor }]}>{request.urgency}</Text>
          </View>
        </View>

        <View style={styles.categoryRow}>
          <View style={styles.categoryIconSmall}>
            <Ionicons name={(CATEGORY_ICON_MAP[request.category as HelpCategory]?.name || 'help-circle-outline') as any} size={18} color={Colors.primary} />
          </View>
          <Text style={styles.categoryText}>{request.category}</Text>
        </View>

        <Text style={styles.descText} numberOfLines={2}>{request.description}</Text>

        <View style={styles.cardMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={14} color={Colors.textTertiary} />
            <Text style={styles.metaText}>{request.distance} km away</Text>
          </View>
          {request.isPaid && (
            <View style={styles.budgetBadge}>
              <Ionicons name="cash-outline" size={14} color={Colors.secondary} />
              <Text style={styles.budgetText}>Rs {request.budget}</Text>
            </View>
          )}
          {!request.isPaid && (
            <View style={[styles.budgetBadge, { backgroundColor: Colors.secondaryLight }]}>
              <Ionicons name="heart" size={14} color={Colors.secondary} />
              <Text style={[styles.budgetText, { color: Colors.secondary }]}>Free</Text>
            </View>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [styles.acceptButton, pressed && styles.acceptPressed]}
          onPress={onAccept}
        >
          <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
          <Text style={styles.acceptText}>Accept Request</Text>
        </Pressable>
      </View>
    </Animated.View>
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
  filterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
  },
  filterText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.primaryDark,
  },
  filterBold: {
    fontFamily: 'Inter_600SemiBold',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  requestCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: Colors.primary,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  userName: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: Colors.text,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  urgencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  urgencyText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryIconSmall: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
  },
  descText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 14,
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textTertiary,
  },
  budgetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.warningLight,
  },
  budgetText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.warning,
  },
  acceptButton: {
    backgroundColor: Colors.secondary,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  acceptPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  acceptText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: Colors.white,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    color: Colors.text,
  },
  emptySubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
