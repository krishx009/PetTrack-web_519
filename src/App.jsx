import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { auth } from './config/firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Import components
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './pages/WelcomeScreen';
import AuthScreen from './pages/AuthScreen';
import HomeScreen from './pages/HomeScreen';
import PostLostPetScreen from './pages/PostLostPetScreen';
import PostFoundPetScreen from './pages/PostFoundPetScreen';
import ProfileScreen from './pages/ProfileScreen';
import PetDetailsScreen from './pages/PetDetailsScreen';
import PetsScreen from './pages/PetsScreen';
import EditPetScreen from './pages/EditPetScreen';
import ProtectedLayout from './components/layout/ProtectedLayout';

// Import context providers
import { AuthProvider } from './context/AuthContext';
import { PetProvider } from './context/PetContext';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check Firebase auth state
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <PetProvider>
          <Router>
            <div className="app-container min-h-screen bg-background-cream">
              <Routes>
                {/* Public routes */}
                <Route 
                  path="/" 
                  element={user ? <Navigate to="/home" replace /> : <WelcomeScreen />} 
                />
                <Route 
                  path="/auth" 
                  element={user ? <Navigate to="/home" replace /> : <AuthScreen />} 
                />
                
                {/* Public detail route (report details are public) */}
                <Route 
                  path="/pet/:id" 
                  element={<PetDetailsScreen />} 
                />

                {/* Protected routes with layout */}
                {user && (
                  <Route element={<ProtectedLayout />}>
                    <Route path="/home" element={<HomeScreen />} />
                    <Route path="/post-lost" element={<PostLostPetScreen />} />
                    <Route path="/post-found" element={<PostFoundPetScreen />} />
                    <Route path="/profile" element={<ProfileScreen />} />
                    <Route path="/pets" element={<PetsScreen />} />
                    <Route path="/pet/:id/edit" element={<EditPetScreen />} />
                  </Route>
                )}
                
                {/* Fallback route */}
                <Route 
                  path="*" 
                  element={<Navigate to={user ? "/home" : "/"} replace />} 
                />
              </Routes>
              
              {/* Toast notifications */}
              <Toaster 
                position="top-center"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#FFFFFF',
                    color: '#1C150D',
                    border: '1px solid #F4EDE7',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    fontSize: '14px',
                    fontWeight: '500',
                  },
                  success: {
                    iconTheme: {
                      primary: '#16A34A',
                      secondary: '#FFFFFF',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#DC2626',
                      secondary: '#FFFFFF',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </PetProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
