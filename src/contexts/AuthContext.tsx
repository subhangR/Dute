import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  signInWithPopup,
  sendEmailVerification,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';
import {
  createUserProfile,
  getUserProfile,
  updateEmailVerificationStatus,
  UserProfile,
} from '@/services/user.service';

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: User | null;
  loading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
}

interface SignupData {
  name: string;
  email: string;
  mobile: string;
  firmName?: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If Firebase is not configured, stop loading immediately
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFirebaseUser(firebaseUser);

      if (firebaseUser) {
        try {
          // Fetch user profile from Firestore
          let userProfile = await getUserProfile(firebaseUser.uid);

          // If no profile exists (e.g., user created directly in Firebase Console),
          // create a basic profile
          if (!userProfile) {
            await createUserProfile(firebaseUser.uid, {
              name: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              mobile: firebaseUser.phoneNumber || '',
            });
            userProfile = await getUserProfile(firebaseUser.uid);
          }

          if (userProfile) {
            // Update email verification status if it changed
            if (userProfile.emailVerified !== firebaseUser.emailVerified) {
              await updateEmailVerificationStatus(
                firebaseUser.uid,
                firebaseUser.emailVerified
              );
              userProfile.emailVerified = firebaseUser.emailVerified;
            }
            setUser(userProfile);
          } else {
            setUser(null);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    if (!auth) {
      throw new Error('Firebase is not configured');
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(getErrorMessage(error.code));
    }
  };

  const signup = async (data: SignupData): Promise<void> => {
    if (!auth) {
      throw new Error('Firebase is not configured');
    }
    try {
      // Create Firebase auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      // Send verification email
      await sendEmailVerification(userCredential.user);

      // Create user profile in Firestore
      await createUserProfile(userCredential.user.uid, {
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        firmName: data.firmName,
      });
    } catch (error: any) {
      console.error('Signup error:', error);
      throw new Error(getErrorMessage(error.code));
    }
  };

  const loginWithGoogle = async (): Promise<void> => {
    if (!auth || !googleProvider) {
      throw new Error('Firebase is not configured');
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);

      // Check if user profile exists
      const existingProfile = await getUserProfile(result.user.uid);

      if (!existingProfile) {
        // Create profile for new Google user
        await createUserProfile(result.user.uid, {
          name: result.user.displayName || 'User',
          email: result.user.email || '',
          mobile: '', // Will need to be filled in profile settings
        });

        // Update email verification status (Google users are pre-verified)
        await updateEmailVerificationStatus(result.user.uid, true);
      }
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      throw new Error(getErrorMessage(error.code));
    }
  };

  const logout = async (): Promise<void> => {
    if (!auth) {
      throw new Error('Firebase is not configured');
    }
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error('Logout error:', error);
      throw new Error('Failed to log out. Please try again.');
    }
  };

  const resetPassword = async (email: string): Promise<void> => {
    if (!auth) {
      throw new Error('Firebase is not configured');
    }
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error('Password reset error:', error);
      throw new Error(getErrorMessage(error.code));
    }
  };

  const resendVerificationEmail = async (): Promise<void> => {
    if (!firebaseUser) {
      throw new Error('No user logged in');
    }

    try {
      await sendEmailVerification(firebaseUser);
    } catch (error: any) {
      console.error('Resend verification error:', error);
      throw new Error('Failed to resend verification email. Please try again.');
    }
  };

  const value: AuthContextType = {
    user,
    firebaseUser,
    loading,
    isConfigured: isFirebaseConfigured,
    login,
    signup,
    loginWithGoogle,
    logout,
    resetPassword,
    resendVerificationEmail,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper function to get user-friendly error messages
const getErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password';
    case 'auth/email-already-in-use':
      return 'This email is already registered';
    case 'auth/weak-password':
      return 'Password is too weak';
    case 'auth/invalid-email':
      return 'Invalid email address';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection';
    case 'auth/popup-closed-by-user':
      return 'Sign-in cancelled';
    default:
      return 'An error occurred. Please try again';
  }
};
