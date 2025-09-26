import React from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Smartphone, QrCode } from 'lucide-react'

const WelcomeScreen = () => {
  const navigate = useNavigate()

  const features = [
    { icon: MapPin, title: 'Real-Time Tracking', description: "Track your pet's location in real-time with our advanced GPS technology." },
    { icon: Smartphone, title: 'Live Map Network', description: 'Join our network of users to expand your search area and increase your chances of finding your pet.' },
    { icon: QrCode, title: 'QR Code Integration', description: 'Use our QR code tags to easily identify your pet and provide contact information to finders.' },
  ]

  const handleGetStarted = () => {
    navigate('/auth')
  }

  return (
    <div className="min-h-screen bg-background-cream">
      <div className="safe-area">
        <div className="flex flex-col h-screen">
          <div className="flex-1 overflow-y-auto">
            <div className="px-4 py-4">
              <div className="mb-6">
                <div
                  className="h-80 rounded-xl bg-cover bg-center shadow-card"
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCJNnau4aCwzu3DqHCnWuADL9F2ogtW-mebvn47Es7P5LF3K_noYwiMLGLqmVn7Zz_L0UoSR4U-J4g3Q8BJdgPkiA4yvfBDu4_p_8N5TtCIp00MwznmMXiNvJiUysPMktgciQxeQDIBRjXPOhqlz_g4-I7IZRT51BgjnbnbbjYqB5-W0cu1TwtSffaAtZJyYyAf5EryiZ-7pkK1zsJMo4phKmjYtTtACRckfknAKRbgRBwi7qufchf4DHrxbZ3ZTYrCxwxdvrxc-g')" }}
                />
              </div>

              <div className="px-4 py-5">
                <h1 className="text-text-primary text-3xl font-bold text-center leading-tight mb-8">
                  Find Your Lost Pet Quickly and Safely
                </h1>
              </div>

              <div className="space-y-4">
                {features.map((feature, index) => (
                  <FeatureItem key={index} icon={feature.icon} title={feature.title} description={feature.description} />
                ))}
              </div>

              <div className="h-5" />
            </div>
          </div>

          <div className="p-4 bg-background-cream">
            <button onClick={handleGetStarted} className="w-full h-12 bg-accent-orange text-text-primary font-bold text-base rounded-3xl transition-all duration-200 hover:bg-accent-light hover:-translate-y-0.5 active:translate-y-0 shadow-sm">
              Get Started
            </button>
            <div className="h-5" />
          </div>
        </div>
      </div>
    </div>
  )
}

const FeatureItem = ({ icon: Icon, title, description }) => {
  return (
    <div className="px-4 py-2">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0 w-12 h-12 bg-background-light rounded-lg flex items-center justify-center">
          <Icon className="w-6 h-6 text-text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-text-primary font-medium text-base leading-tight mb-1">{title}</h3>
          <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  )
}

export default WelcomeScreen