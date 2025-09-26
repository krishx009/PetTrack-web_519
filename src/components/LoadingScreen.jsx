import React from 'react'
import { APP_NAME } from '../utils/constants'

const LoadingScreen = () => {
  return (
    <div className="min-h-screen bg-background-cream flex items-center justify-center">
      <div className="text-center">
        <div className="loading-spinner mx-auto mb-4" />
        <h1 className="text-xl font-bold text-text-primary mb-2">Loading {APP_NAME}...</h1>
        <p className="text-text-secondary text-sm">Getting things ready for you</p>
      </div>
    </div>
  )
}

export default LoadingScreen