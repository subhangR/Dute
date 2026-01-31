import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  mobile: string;
  firmName?: string;
  professionalRegNo?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  isActive: boolean;
  emailVerified: boolean;
  createdAt: any;
  updatedAt: any;
}

export const createUserProfile = async (
  userId: string,
  data: {
    name: string;
    email: string;
    mobile: string;
    firmName?: string;
  }
): Promise<void> => {
  if (!db) {
    throw new Error('Firebase is not configured');
  }
  try {
    await setDoc(doc(db, 'users', userId), {
      ...data,
      isActive: true,
      emailVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw new Error('Failed to create user profile');
  }
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!db) {
    throw new Error('Firebase is not configured');
  }
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() } as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw new Error('Failed to fetch user profile');
  }
};

export const updateUserProfile = async (
  userId: string,
  data: Partial<UserProfile>
): Promise<void> => {
  if (!db) {
    throw new Error('Firebase is not configured');
  }
  try {
    await updateDoc(doc(db, 'users', userId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw new Error('Failed to update user profile');
  }
};

export const updateEmailVerificationStatus = async (
  userId: string,
  verified: boolean
): Promise<void> => {
  if (!db) {
    throw new Error('Firebase is not configured');
  }
  try {
    await updateDoc(doc(db, 'users', userId), {
      emailVerified: verified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating email verification status:', error);
    throw new Error('Failed to update verification status');
  }
};
