import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, Mail, Phone, User, Lock } from 'lucide-react'
import { isValidEmail, isValidIndianPhoneNumber, formatPhoneForBackend } from '../utils/helpers'

const AuthScreen = () => {
  const navigate = useNavigate()
  const { signInWithGoogle, signInWithEmail, signInWithPhone, signUp, loading } = useAuth()

  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [authMethod, setAuthMethod] = useState('email')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState({})

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!isLogin && !formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (authMethod === 'email') {
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required'
      } else if (!isValidEmail(formData.email)) {
        newErrors.email = 'Please enter a valid email'
      }
    } else {
      if (!formData.phone.trim()) {
        newErrors.phone = 'Phone number is required'
      } else if (!isValidIndianPhoneNumber(formData.phone)) {
        newErrors.phone = 'Please enter a valid 10-digit phone number'
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle()
    if (result.success) {
      navigate('/home')
    }
  }

  const handleEmailPhoneAuth = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    let result

    if (isLogin) {
      if (authMethod === 'email') {
        result = await signInWithEmail(formData.email, formData.password)
      } else {
        const formattedPhone = formatPhoneForBackend(formData.phone)
        result = await signInWithPhone(formattedPhone, formData.password)
      }
    } else {
      const userData = {
        name: formData.name,
        password: formData.password,
      }

      if (authMethod === 'email') {
        userData.email = formData.email
        userData.phone = ''
      } else {
        userData.phone = formatPhoneForBackend(formData.phone)
        userData.email = ''
      }

      result = await signUp(userData)
    }

    if (result.success) {
      navigate('/home')
    }
  }

  return (
    <div className="min-h-screen bg-background-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Welcome to PetTrack</h1>
          <p className="text-text-secondary">{isLogin ? 'Sign in to your account' : 'Create your account'}</p>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full mb-6 p-3 bg-white border border-gray-300 rounded-xl flex items-center justify-center space-x-3 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" className="w-5 h-5" />
          <span className="text-text-primary font-medium">Continue with Google</span>
        </button>

        <div className="flex items-center mb-6">
          <div className="flex-1 border-t border-gray-300" />
          <span className="px-4 text-text-secondary text-sm">or</span>
          <div className="flex-1 border-t border-gray-300" />
        </div>

        <div className="flex mb-6 p-1 bg-background-light rounded-lg">
          <button
            onClick={() => setAuthMethod('email')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${authMethod === 'email' ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary'}`}
          >
            Email
          </button>
          <button
            onClick={() => setAuthMethod('phone')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${authMethod === 'phone' ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary'}`}
          >
            Phone
          </button>
        </div>

        <form onSubmit={handleEmailPhoneAuth} className="space-y-4">
          {!isLogin && (
            <div>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.name ? 'border-red-500' : 'border-transparent'}`}
                />
              </div>
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>
          )}

          <div>
            <div className="relative">
              {authMethod === 'email' ? (
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              ) : (
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              )}
              <input
                type={authMethod === 'email' ? 'email' : 'tel'}
                placeholder={authMethod === 'email' ? 'Email Address' : 'Phone Number'}
                value={authMethod === 'email' ? formData.email : formData.phone}
                onChange={(e) => handleInputChange(authMethod === 'email' ? 'email' : 'phone', e.target.value)}
                className={`w-full pl-10 pr-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors[authMethod] ? 'border-red-500' : 'border-transparent'}`}
              />
            </div>
            {errors[authMethod] && <p className="mt-1 text-sm text-red-600">{errors[authMethod]}</p>}
          </div>

          <div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`w-full pl-10 pr-12 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.password ? 'border-red-500' : 'border-transparent'}`}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                {showPassword ? <EyeOff className="w-5 h-5 text-text-secondary" /> : <Eye className="w-5 h-5 text-text-secondary" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>

          {!isLogin && (
            <div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.confirmPassword ? 'border-red-500' : 'border-transparent'}`}
                />
              </div>
              {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full py-3 bg-accent-orange text-text-primary font-bold rounded-xl hover:bg-accent-light transition-colors disabled:opacity-50">
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin)
              setErrors({})
              setFormData({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
            }}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AuthScreen
