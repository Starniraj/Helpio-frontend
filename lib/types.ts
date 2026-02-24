export type Profession =
  | 'Student'
  | 'Teacher'
  | 'Engineer'
  | 'Plumber'
  | 'Electrician'
  | 'Driver'
  | 'Delivery Partner'
  | 'Freelancer'
  | 'Other';

export const PROFESSIONS: Profession[] = [
  'Student',
  'Teacher',
  'Engineer',
  'Plumber',
  'Electrician',
  'Driver',
  'Delivery Partner',
  'Freelancer',
  'Other',
];

export const PROFESSION_ICONS: Record<Profession, string> = {
  Student: 'school',
  Teacher: 'chalkboard-teacher',
  Engineer: 'tools',
  Plumber: 'wrench',
  Electrician: 'bolt',
  Driver: 'car',
  'Delivery Partner': 'shipping-fast',
  Freelancer: 'laptop',
  Other: 'user',
};

export type HelpCategory =
  | 'Ride / Lift'
  | 'Delivery'
  | 'Vehicle Help'
  | 'Home Help'
  | 'Emergency'
  | 'Other';

export const HELP_CATEGORIES: HelpCategory[] = [
  'Ride / Lift',
  'Delivery',
  'Vehicle Help',
  'Home Help',
  'Emergency',
  'Other',
];

export const CATEGORY_ICON_MAP: Record<HelpCategory, { name: string; family: string }> = {
  'Ride / Lift': { name: 'car-outline', family: 'Ionicons' },
  'Delivery': { name: 'cube-outline', family: 'Ionicons' },
  'Vehicle Help': { name: 'construct-outline', family: 'Ionicons' },
  'Home Help': { name: 'home-outline', family: 'Ionicons' },
  'Emergency': { name: 'alert-circle-outline', family: 'Ionicons' },
  'Other': { name: 'ellipsis-horizontal-circle-outline', family: 'Ionicons' },
};

export const CATEGORY_PROFESSION_MAP: Record<HelpCategory, Profession[]> = {
  'Ride / Lift': ['Driver', 'Delivery Partner', 'Student', 'Freelancer', 'Other'],
  'Delivery': ['Delivery Partner', 'Driver', 'Student', 'Freelancer', 'Other'],
  'Vehicle Help': ['Driver', 'Engineer', 'Freelancer', 'Other'],
  'Home Help': ['Plumber', 'Electrician', 'Engineer', 'Freelancer', 'Other'],
  'Emergency': ['Student', 'Teacher', 'Engineer', 'Plumber', 'Electrician', 'Driver', 'Delivery Partner', 'Freelancer', 'Other'],
  'Other': ['Student', 'Teacher', 'Engineer', 'Plumber', 'Electrician', 'Driver', 'Delivery Partner', 'Freelancer', 'Other'],
};

export type UrgencyLevel = 'Low' | 'Medium' | 'High';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  profession: Profession;
  isVerified: boolean;
  isEmailVerified: boolean;
  trustScore: number;
  totalHelps: number;
  rating: number;
  earnings: number;
}

export interface HelpRequest {
  id: string;
  userId: string;
  userName: string;
  userProfession: Profession;
  userRating: number;
  isVerified: boolean;
  category: HelpCategory;
  description: string;
  isPaid: boolean;
  budget: number;
  urgency: UrgencyLevel;
  status: 'active' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: number;
  distance: number;
  acceptedBy?: string;
}

export interface ChatMessage {
  id: string;
  requestId: string;
  senderId: string;
  text: string;
  timestamp: number;
  type: 'text' | 'location' | 'system';
}
