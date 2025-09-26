import React, { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Home, PawPrint, Plus, User, LogOut, Menu, Moon, Sun } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const ProtectedLayout = () => {
  const navigate = useNavigate()
  const { backendUser, user, signOut } = useAuth()
  const { isDarkMode, toggleTheme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const displayName = backendUser?.name || user?.displayName || 'User'
  const profileImage = backendUser?.profileImage || user?.photoURL

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-background-cream flex">
      <aside className={`hidden md:flex md:flex-col md:w-64 border-r border-background-light bg-white transition-all ${sidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className="flex items-center h-16 px-4 border-b border-background-light">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-text-secondary hover:text-text-primary">
            <Menu className="w-5 h-5" />
          </button>
          {sidebarOpen && (
            <span className="ml-2 text-text-primary font-bold">PetTrack</span>
          )}
        </div>

        <div className="flex-1 p-2">
          <NavItem to="/home" icon={Home} label="Home" sidebarOpen={sidebarOpen} />
          <NavItem to="/pets" icon={PawPrint} label="My Pets" sidebarOpen={sidebarOpen} />
          <NavItem to="/post-lost" icon={Plus} label="Post Lost" sidebarOpen={sidebarOpen} />
          <NavItem to="/post-found" icon={Plus} label="Post Found" sidebarOpen={sidebarOpen} />
          <NavItem to="/profile" icon={User} label="Profile" sidebarOpen={sidebarOpen} />
        </div>

        <div className="p-3 border-t border-background-light">
          <div className="flex items-center mb-3">
            <div className="w-9 h-9 rounded-full bg-background-light overflow-hidden">
              {profileImage ? (
                <img src={profileImage} alt={displayName} className="w-full h-full object-cover" />
              ) : null}
            </div>
            {sidebarOpen && (
              <div className="ml-2">
                <div className="text-sm font-medium text-text-primary truncate max-w-[140px]">{displayName}</div>
                <button onClick={toggleTheme} className="text-xs text-text-secondary hover:text-text-primary flex items-center space-x-1">
                  {isDarkMode ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}<span>{isDarkMode ? 'Light mode' : 'Dark mode'}</span>
                </button>
              </div>
            )}
          </div>
          <button onClick={handleSignOut} className="w-full flex items-center justify-center md:justify-start space-x-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50">
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span className="text-sm font-medium">Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 border-b border-background-light bg-white px-3 md:px-4 flex items-center justify-between">
          <div className="flex items-center">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 text-text-secondary hover:text-text-primary">
              <Menu className="w-6 h-6" />
            </button>
            <span className="ml-2 md:ml-0 text-text-primary font-bold md:hidden">PetTrack</span>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-background-light">
              {isDarkMode ? <Sun className="w-5 h-5 text-text-secondary" /> : <Moon className="w-5 h-5 text-text-secondary" />}
            </button>
            <div className="w-8 h-8 rounded-full bg-background-light overflow-hidden">
              {profileImage ? <img src={profileImage} alt={displayName} className="w-full h-full object-cover" /> : null}
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

const NavItem = ({ to, icon: Icon, label, sidebarOpen }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `flex items-center space-x-3 px-3 py-2 rounded-lg mb-1 ${isActive ? 'bg-background-light text-text-primary' : 'text-text-secondary hover:bg-background-light'}`}
    >
      <Icon className="w-5 h-5" />
      {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
    </NavLink>
  )
}

export default ProtectedLayout


