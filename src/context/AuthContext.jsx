import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, googleProvider } from '../config/firebase';
import { 
  signInWithPopup, 
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { api, endpoints } from '../config/api';
import { storage } from '../utils/helpers';
import toast from 'react-hot-toast';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [backendUser, setBackendUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load saved backend user from localStorage
    const savedUser = storage.get('backendUser');
    if (savedUser) {
      setBackendUser(savedUser);
    }

    // Listen to Firebase auth changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser && !backendUser) {
        // Try to recover backend session for Firebase users
        await ensureBackendSession(firebaseUser);
      } else if (!firebaseUser) {
        // Clear backend user when Firebase user signs out
        setBackendUser(null);
        storage.remove('backendUser');
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, [backendUser]);

  // Ensure backend session exists for Google users
  const ensureBackendSession = async (firebaseUser) => {
    try {
      const response = await api.post(endpoints.users.googleAuth, {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        name: firebaseUser.displayName,
        profileImage: firebaseUser.photoURL,
      });

      if (response.data.success) {
        const userData = response.data.data;
        setBackendUser(userData);
        storage.set('backendUser', userData);
        console.log('Backend session recovered successfully');
      }
    } catch (error) {
      console.error('Error ensuring backend session:', error);
    }
  };

  // Google Sign In
  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      const firebaseUser = result.user;
      
      // Authenticate with backend
      const response = await api.post(endpoints.users.googleAuth, {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        name: firebaseUser.displayName,
        profileImage: firebaseUser.photoURL,
      });

      if (response.data.success) {
        const userData = response.data.data;
        setBackendUser(userData);
        storage.set('backendUser', userData);
        toast.success('Welcome to PetTrack!');
        return { success: true, user: userData };
      } else {
        throw new Error(response.data.message || 'Backend authentication failed');
      }
    } catch (error) {
      console.error('Google sign in error:', error);
      toast.error(error.message || 'Failed to sign in with Google');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Email/Password Sign In
  const signInWithEmail = async (email, password) => {
    try {
      setLoading(true);
      const response = await api.post(endpoints.users.login, {
        email: email.trim(),
        password,
      });

      if (response.data.success) {
        const userData = response.data.data;
        setBackendUser(userData);
        storage.set('backendUser', userData);
        toast.success('Welcome back!');
        return { success: true, user: userData };
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Email sign in error:', error);
      const message = error.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Phone/Password Sign In
  const signInWithPhone = async (phone, password) => {
    try {
      setLoading(true);
      const response = await api.post(endpoints.users.loginPhone, {
        phone: phone.trim(),
        password,
      });

      if (response.data.success) {
        const userData = response.data.data;
        setBackendUser(userData);
        storage.set('backendUser', userData);
        toast.success('Welcome back!');
        return { success: true, user: userData };
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Phone sign in error:', error);
      const message = error.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Register new user
  const signUp = async (userData) => {
    try {
      setLoading(true);
      const response = await api.post(endpoints.users.register, userData);

      if (response.data.success) {
        const newUser = response.data.data;
        setBackendUser(newUser);
        storage.set('backendUser', newUser);
        toast.success('Account created successfully!');
        return { success: true, user: newUser };
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Sign up error:', error);
      const message = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Sign Out
  const signOut = async () => {
    try {
      setLoading(true);
      // Sign out from Firebase
      await firebaseSignOut(auth);
      
      // Clear backend user data
      setBackendUser(null);
      storage.remove('backendUser');
      
      toast.success('Signed out successfully');
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Error signing out');
    } finally {
      setLoading(false);
    }
  };

  const value = {
    // State
    user,
    backendUser,
    loading,
    
    // Methods
    signInWithGoogle,
    signInWithEmail,
    signInWithPhone,
    signUp,
    signOut,
    ensureBackendSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};