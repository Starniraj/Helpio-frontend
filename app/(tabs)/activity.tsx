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
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import type { HelpRequest } from '@/lib/types';
import { getHelpRequests } from '@/lib/storage';
import { useFocusEffect } from 'expo-router';

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'posted' | 'accepted'>('all');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const loadRequests = useCallback(async () => {
    const all = await getHelpRequests();
    setRequests(all);
  }, []);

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

  const filteredRequests = requests.filter((r) => {
    if (filter === 'posted') return r.userId === user?.id;
    if (filter === 'accepted') return r.acceptedBy === user?.id;
    return r.userId === user?.id || r.acceptedBy === user?.id;
  });

  const renderRequest = ({ item }: { item: HelpRequest }) => (
    <Pressable
      style={({ pressed }) => [styles.requestCard, pressed && styles.cardPressed]}
      onPress={() => {
        Haptics.selectionAsync();
        if (item.status === 'accepted' || item.status === 'in_progress') {
          router.push(`/chat/${item.id}`);
        }
      }}
    >
      <View style={styles.requestHeader}>
        <View style={[styles.statusBadge, statusStyles[item.status]]}>
          <Text style={[styles.statusText, statusTextStyles[item.status]]}>{getStatusLabel(item.status)}</Text>
        </View>
        {item.isPaid && (
          <Text style={styles.budgetText}>Rs {item.budget}</Text>
        )}
      </View>
      <Text style={styles.requestCategory}>{item.category}</Text>
      <Text style={styles.requestDesc} numberOfLines={2}>{item.description}</Text>
      <View style={styles.requestFooter}>
        <View style={styles.requestMeta}>
          <Ionicons name="time-outline" size={14} color={Colors.textTertiary} />
          <Text style={styles.metaText}>{getTimeAgo(item.createdAt)}</Text>
        </View>
        {(item.status === 'accepted' || item.status === 'in_progress') && (
          <View style={styles.chatBadge}>
            <Ionicons name="chatbubble" size={14} color={Colors.primary} />
            <Text style={styles.chatBadgeText}>Chat</Text>
          </View>
        )}
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'posted', 'accepted'] as const).map((f) => (
          <Pressable
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => {
              Haptics.selectionAsync();
              setFilter(f);
            }}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : f === 'posted' ? 'My Requests' : 'Accepted'}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequest}
        contentContainerStyle={styles.listContent}
        scrollEnabled={!!filteredRequests.length}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="file-tray-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No activity yet</Text>
            <Text style={styles.emptySubtitle}>Your help requests and accepted tasks will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'active': return 'Active';
    case 'accepted': return 'Accepted';
    case 'in_progress': return 'In Progress';
    case 'completed': return 'Completed';
    case 'cancelled': return 'Cancelled';
    default: return status;
  }
}

function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const statusStyles: Record<string, any> = {
  active: { backgroundColor: Colors.primaryLight },
  accepted: { backgroundColor: Colors.secondaryLight },
  in_progress: { backgroundColor: Colors.warningLight },
  completed: { backgroundColor: Colors.successLight },
  cancelled: { backgroundColor: Colors.dangerLight },
};

const statusTextStyles: Record<string, any> = {
  active: { color: Colors.primary },
  accepted: { color: Colors.secondary },
  in_progress: { color: Colors.warning },
  completed: { color: Colors.success },
  cancelled: { color: Colors.danger },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  filterText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  requestCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
  budgetText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: Colors.secondary,
  },
  requestCategory: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 4,
  },
  requestDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textTertiary,
  },
  chatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
  },
  chatBadgeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.primary,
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
