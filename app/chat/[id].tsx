import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import type { ChatMessage, HelpRequest } from '@/lib/types';
import { getChatMessages, saveChatMessage, getHelpRequests, generateId } from '@/lib/storage';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [request, setRequest] = useState<HelpRequest | null>(null);
  const inputRef = useRef<TextInput>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const loadData = useCallback(async () => {
    if (!id) return;
    const msgs = await getChatMessages(id);
    setMessages(msgs);
    const requests = await getHelpRequests();
    const req = requests.find(r => r.id === id);
    if (req) setRequest(req);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const sendMessage = async () => {
    if (!inputText.trim() || !user || !id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const msg: ChatMessage = {
      id: generateId(),
      requestId: id,
      senderId: user.id,
      text: inputText.trim(),
      timestamp: Date.now(),
      type: 'text',
    };
    await saveChatMessage(msg);
    setMessages(prev => [...prev, msg]);
    setInputText('');

    setTimeout(async () => {
      const reply: ChatMessage = {
        id: generateId(),
        requestId: id,
        senderId: 'other',
        text: getAutoReply(inputText.trim()),
        timestamp: Date.now(),
        type: 'text',
      };
      await saveChatMessage(reply);
      setMessages(prev => [...prev, reply]);
    }, 1500);
  };

  const shareLocation = async () => {
    if (!user || !id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const msg: ChatMessage = {
      id: generateId(),
      requestId: id,
      senderId: user.id,
      text: 'Shared live location',
      timestamp: Date.now(),
      type: 'location',
    };
    await saveChatMessage(msg);
    setMessages(prev => [...prev, msg]);
  };

  const otherName = request?.userId === user?.id ? 'Helper' : request?.userName || 'User';

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isMe = item.senderId === user?.id;
    const isSystem = item.type === 'system';
    const isLocation = item.type === 'location';

    if (isSystem) {
      return (
        <View style={styles.systemMsg}>
          <Text style={styles.systemMsgText}>{item.text}</Text>
        </View>
      );
    }

    return (
      <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
        <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther]}>
          {isLocation && (
            <View style={styles.locationBubble}>
              <Ionicons name="location" size={16} color={isMe ? Colors.white : Colors.primary} />
            </View>
          )}
          <Text style={[styles.msgText, isMe && styles.msgTextMe]}>{item.text}</Text>
          <Text style={[styles.msgTime, isMe && styles.msgTimeMe]}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 90}
    >
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.chatHeader}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <View style={styles.chatHeaderInfo}>
            <View style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>{otherName.charAt(0)}</Text>
            </View>
            <View>
              <View style={styles.headerNameRow}>
                <Text style={styles.headerName}>{otherName}</Text>
                <Ionicons name="shield-checkmark" size={14} color={Colors.secondary} />
              </View>
              <Text style={styles.headerStatus}>{request?.category || 'Help Request'}</Text>
            </View>
          </View>
          <Pressable
            style={styles.completeBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push(`/complete/${id}`);
            }}
          >
            <Ionicons name="checkmark-done" size={20} color={Colors.secondary} />
          </Pressable>
        </View>

        <View style={styles.safetyBar}>
          <Ionicons name="shield-checkmark" size={14} color={Colors.secondary} />
          <Text style={styles.safetyText}>Verified user  |  Safe messaging</Text>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.msgList}
          scrollEnabled={!!messages.length}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Ionicons name="chatbubbles-outline" size={40} color={Colors.textTertiary} />
              <Text style={styles.emptyChatText}>Start the conversation</Text>
              <Text style={styles.emptyChatSub}>Discuss details about the help request</Text>
            </View>
          }
        />

        <View style={[styles.inputBar, { paddingBottom: insets.bottom + webBottomInset + 8 }]}>
          <Pressable onPress={shareLocation} style={styles.locationBtn}>
            <Ionicons name="location" size={22} color={Colors.primary} />
          </Pressable>
          <View style={styles.inputWrapper}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor={Colors.textTertiary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              returnKeyType="send"
              blurOnSubmit={false}
              onSubmitEditing={sendMessage}
            />
          </View>
          <Pressable
            onPress={sendMessage}
            style={[styles.sendBtn, inputText.trim().length > 0 && styles.sendBtnActive]}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={20} color={inputText.trim() ? Colors.white : Colors.textTertiary} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function getAutoReply(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('location') || lower.includes('where')) return 'I am near the main road. Can share my live location.';
  if (lower.includes('time') || lower.includes('when')) return 'I can be there in about 10-15 minutes.';
  if (lower.includes('price') || lower.includes('budget') || lower.includes('cost')) return 'The budget mentioned in the request works for me.';
  if (lower.includes('hello') || lower.includes('hi')) return 'Hello! I am ready to help. What do you need?';
  if (lower.includes('thank')) return 'Happy to help! See you soon.';
  return 'Got it! I will reach you shortly. Please share your exact location.';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatHeaderInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: Colors.primary,
  },
  headerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerName: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.text,
  },
  headerStatus: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  completeBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  safetyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    backgroundColor: Colors.secondaryLight,
  },
  safetyText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.secondaryDark,
  },
  msgList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexGrow: 1,
  },
  msgRow: {
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  msgRowMe: {
    alignItems: 'flex-end',
  },
  msgBubble: {
    maxWidth: '78%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
  },
  msgBubbleMe: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 6,
  },
  msgBubbleOther: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  locationBubble: {
    marginBottom: 4,
  },
  msgText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.text,
    lineHeight: 21,
  },
  msgTextMe: {
    color: Colors.white,
  },
  msgTime: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  msgTimeMe: {
    color: 'rgba(255,255,255,0.7)',
  },
  systemMsg: {
    alignItems: 'center',
    marginVertical: 12,
  },
  systemMsgText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.textTertiary,
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    gap: 10,
  },
  emptyChatText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
    color: Colors.text,
  },
  emptyChatSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
    gap: 8,
  },
  locationBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 42,
    maxHeight: 100,
    justifyContent: 'center',
  },
  input: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.text,
    maxHeight: 80,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnActive: {
    backgroundColor: Colors.primary,
  },
});
