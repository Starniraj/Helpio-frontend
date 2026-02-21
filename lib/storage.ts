import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { UserProfile, HelpRequest, ChatMessage } from './types';

const KEYS = {
  USER_PROFILE: 'sahay_user_profile',
  HELP_REQUESTS: 'sahay_help_requests',
  CHAT_MESSAGES: 'sahay_chat_messages',
  MY_REQUESTS: 'sahay_my_requests',
  ACCEPTED_REQUESTS: 'sahay_accepted_requests',
};

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
  return data ? JSON.parse(data) : null;
}

export async function clearUserProfile(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER_PROFILE);
}

export async function getHelpRequests(): Promise<HelpRequest[]> {
  const data = await AsyncStorage.getItem(KEYS.HELP_REQUESTS);
  return data ? JSON.parse(data) : [];
}

export async function saveHelpRequest(request: HelpRequest): Promise<void> {
  const requests = await getHelpRequests();
  requests.unshift(request);
  await AsyncStorage.setItem(KEYS.HELP_REQUESTS, JSON.stringify(requests));
}

export async function updateHelpRequest(id: string, updates: Partial<HelpRequest>): Promise<void> {
  const requests = await getHelpRequests();
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index] = { ...requests[index], ...updates };
    await AsyncStorage.setItem(KEYS.HELP_REQUESTS, JSON.stringify(requests));
  }
}

export async function getChatMessages(requestId: string): Promise<ChatMessage[]> {
  const data = await AsyncStorage.getItem(`${KEYS.CHAT_MESSAGES}_${requestId}`);
  return data ? JSON.parse(data) : [];
}

export async function saveChatMessage(message: ChatMessage): Promise<void> {
  const messages = await getChatMessages(message.requestId);
  messages.push(message);
  await AsyncStorage.setItem(`${KEYS.CHAT_MESSAGES}_${message.requestId}`, JSON.stringify(messages));
}

export function generateId(): string {
  return Crypto.randomUUID();
}

export function generateSampleRequests(userProfession: string): HelpRequest[] {
  const samples: HelpRequest[] = [
    {
      id: generateId(),
      userId: 'sample1',
      userName: 'Rahul S.',
      userProfession: 'Student',
      userRating: 4.5,
      isVerified: true,
      category: 'Ride / Lift',
      description: 'Need a ride from Koramangala to Whitefield. Urgent meeting.',
      isPaid: true,
      budget: 200,
      urgency: 'High',
      status: 'active',
      createdAt: Date.now() - 300000,
      distance: 1.2,
    },
    {
      id: generateId(),
      userId: 'sample2',
      userName: 'Priya M.',
      userProfession: 'Teacher',
      userRating: 4.8,
      isVerified: true,
      category: 'Home Help',
      description: 'Kitchen tap leaking badly. Need plumber urgently.',
      isPaid: true,
      budget: 500,
      urgency: 'High',
      status: 'active',
      createdAt: Date.now() - 600000,
      distance: 0.8,
    },
    {
      id: generateId(),
      userId: 'sample3',
      userName: 'Amit K.',
      userProfession: 'Engineer',
      userRating: 4.2,
      isVerified: false,
      category: 'Vehicle Help',
      description: 'Flat tyre near MG Road. Need help changing it.',
      isPaid: false,
      budget: 0,
      urgency: 'Medium',
      status: 'active',
      createdAt: Date.now() - 900000,
      distance: 2.5,
    },
    {
      id: generateId(),
      userId: 'sample4',
      userName: 'Sneha R.',
      userProfession: 'Freelancer',
      userRating: 4.6,
      isVerified: true,
      category: 'Delivery',
      description: 'Need someone to pick up a parcel from post office and deliver to my home.',
      isPaid: true,
      budget: 150,
      urgency: 'Low',
      status: 'active',
      createdAt: Date.now() - 1200000,
      distance: 3.1,
    },
    {
      id: generateId(),
      userId: 'sample5',
      userName: 'Vikram P.',
      userProfession: 'Student',
      userRating: 3.9,
      isVerified: true,
      category: 'Home Help',
      description: 'Need help with electrical wiring in bedroom. Switches not working.',
      isPaid: true,
      budget: 400,
      urgency: 'Medium',
      status: 'active',
      createdAt: Date.now() - 1500000,
      distance: 1.8,
    },
    {
      id: generateId(),
      userId: 'sample6',
      userName: 'Deepa N.',
      userProfession: 'Teacher',
      userRating: 4.7,
      isVerified: true,
      category: 'Emergency',
      description: 'Locked out of my apartment. Need help with lock.',
      isPaid: true,
      budget: 300,
      urgency: 'High',
      status: 'active',
      createdAt: Date.now() - 180000,
      distance: 0.5,
    },
    {
      id: generateId(),
      userId: 'sample7',
      userName: 'Arjun D.',
      userProfession: 'Driver',
      userRating: 4.3,
      isVerified: true,
      category: 'Other',
      description: 'Need help moving 3 boxes to 2nd floor. Takes about 15 minutes.',
      isPaid: true,
      budget: 100,
      urgency: 'Low',
      status: 'active',
      createdAt: Date.now() - 2400000,
      distance: 4.2,
    },
  ];

  return samples;
}
