import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Settings, LogOut, Heart, Edit3, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const ProfileScreen = () => {
  const navigate = useNavigate()
  const { backendUser, user, signOut } = useAuth()
  const { isDarkMode, toggleTheme } = useTheme()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const displayName = backendUser?.name || user?.displayName || 'User'
  const displayEmail = backendUser?.email || user?.email || ''
  const displayPhone = backendUser?.phone || ''
  const profileImage = backendUser?.profileImage || user?.photoURL

  return (
    <div className="min-h-screen bg-background-cream">
      <div className="bg-white border-b border-background-light px-4 py-4 flex items-center">
        <button onClick={() => navigate('/home')} className="mr-4">
          <ArrowLeft className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-lg font-bold text-text-primary">Profile</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-card">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-background-light rounded-full overflow-hidden flex-shrink-0">
              {profileImage ? (
                <img src={profileImage} alt={displayName} className="w-full h-full object-cover" onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'flex'
                }} />
              ) : null}
              <div className={`w-full h-full flex items-center justify-center ${profileImage ? 'hidden' : 'flex'}`}>
                <User className="w-8 h-8 text-text-secondary" />
              </div>
            </div>

            <div className="flex-1">
              <h2 className="text-xl font-bold text-text-primary mb-1">{displayName}</h2>
              {displayEmail && <p className="text-text-secondary text-sm mb-1">{displayEmail}</p>}
              {displayPhone && <p className="text-text-secondary text-sm">{displayPhone}</p>}
            </div>

            <button className="p-2 text-text-secondary hover:text-text-primary">
              <Edit3 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-card text-center">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-2">
              <Heart className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-text-primary mb-1">0</h3>
            <p className="text-text-secondary text-sm">Lost Reports</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-card text-center">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-2">
              <Heart className="w-6 h-6 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-text-primary mb-1">0</h3>
            <p className="text-text-secondary text-sm">Found Reports</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <MenuItem icon={User} title="My Pets" subtitle="Manage your registered pets" onClick={() => {}} />
          <MenuItem icon={Heart} title="My Reports" subtitle="View your lost/found reports" onClick={() => {}} />
          <MenuItem icon={Settings} title="Settings" subtitle="App preferences and notifications" onClick={() => {}} />
          <MenuItem icon={isDarkMode ? Sun : Moon} title="Theme" subtitle={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme} />
        </div>

        <div className="bg-white rounded-xl p-4 shadow-card">
          <h3 className="text-text-primary font-medium mb-2">About PetTrack</h3>
          <p className="text-text-secondary text-sm mb-2">Version 1.0.0 (Web)</p>
          <p className="text-text-secondary text-sm">Help reunite pets with their families through community collaboration.</p>
        </div>

        <button onClick={() => setShowLogoutConfirm(true)} className="w-full py-3 bg-red-50 text-red-600 font-medium rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center space-x-2">
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>

        <div className="h-20" />
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-text-primary mb-2">Sign Out</h3>
            <p className="text-text-secondary mb-6">Are you sure you want to sign out of your account?</p>
            <div className="flex space-x-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-2 px-4 bg-gray-100 text-text-primary rounded-lg font-medium hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={handleSignOut} className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors">Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const MenuItem = ({ icon: Icon, title, subtitle, onClick, showArrow = true }) => {
  return (
    <button onClick={onClick} className="w-full p-4 flex items-center space-x-4 hover:bg-gray-50 transition-colors border-b border-background-light last:border-b-0">
      <div className="w-10 h-10 bg-background-light rounded-full flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-text-secondary" />
      </div>
      <div className="flex-1 text-left">
        <h4 className="text-text-primary font-medium">{title}</h4>
        <p className="text-text-secondary text-sm">{subtitle}</p>
      </div>
      {showArrow && (
        <div className="w-5 h-5 text-text-secondary">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      )}
    </button>
  )
}

export default ProfileScreen
