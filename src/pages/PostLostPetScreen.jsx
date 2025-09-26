import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Camera, MapPin } from 'lucide-react'
import { usePets } from '../context/PetContext'
import { useAuth } from '../context/AuthContext'
import { PET_TYPES, PET_COLORS, GENDERS } from '../utils/constants'

const PostLostPetScreen = () => {
  const navigate = useNavigate()
  const { createPet, loading } = usePets()
  const { backendUser } = useAuth()

  const [formData, setFormData] = useState({
    petName: '',
    petType: '',
    breed: '',
    gender: '',
    color: '',
    homeLocation: '',
    description: '',
    profileImage: null
  })

  const [errors, setErrors] = useState({})
  const [imagePreview, setImagePreview] = useState(null)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({ ...prev, profileImage: file }))
      const reader = new FileReader()
      reader.onload = () => setImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.petName.trim()) newErrors.petName = 'Pet name is required'
    if (!formData.petType) newErrors.petType = 'Pet type is required'
    if (!formData.breed.trim()) newErrors.breed = 'Breed is required'
    if (!formData.gender) newErrors.gender = 'Gender is required'
    if (!formData.color) newErrors.color = 'Color is required'
    if (!formData.homeLocation.trim()) newErrors.homeLocation = 'Home location is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    if (!backendUser || !backendUser._id) {
      alert('Please sign in to post a lost pet')
      return
    }

    const petData = {
      ...formData,
      ownerId: backendUser._id,
      registrationType: 'reported',
      isLost: true,
      isFound: false
    }

    const result = await createPet(petData)
    if (result.success) {
      navigate('/home')
    }
  }

  return (
    <div className="min-h-screen bg-background-cream">
      <div className="bg-white border-b border-background-light px-4 py-4 flex items-center">
        <button onClick={() => navigate('/home')} className="mr-4">
          <ArrowLeft className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-lg font-bold text-text-primary">Report Lost Pet</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-6">
        <div className="text-center">
          <div className="w-32 h-32 mx-auto bg-background-light rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center mb-4 overflow-hidden">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-8 h-8 text-text-secondary" />
            )}
          </div>
          <label className="inline-block bg-accent-orange text-text-primary px-4 py-2 rounded-lg font-medium cursor-pointer hover:bg-accent-light transition-colors">
            {imagePreview ? 'Change Photo' : 'Add Photo'}
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
          </label>
        </div>

        <div>
          <label className="block text-text-primary font-medium mb-2">Pet Name *</label>
          <input
            type="text"
            value={formData.petName}
            onChange={(e) => handleInputChange('petName', e.target.value)}
            placeholder="Enter your pet's name"
            className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.petName ? 'border-red-500' : 'border-transparent'}`}
          />
          {errors.petName && <p className="mt-1 text-sm text-red-600">{errors.petName}</p>}
        </div>

        <div>
          <label className="block text-text-primary font-medium mb-2">Pet Type *</label>
          <select
            value={formData.petType}
            onChange={(e) => handleInputChange('petType', e.target.value)}
            className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.petType ? 'border-red-500' : 'border-transparent'}`}
          >
            <option value="">Select pet type</option>
            {PET_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {errors.petType && <p className="mt-1 text-sm text-red-600">{errors.petType}</p>}
        </div>

        <div>
          <label className="block text-text-primary font-medium mb-2">Breed *</label>
          <input
            type="text"
            value={formData.breed}
            onChange={(e) => handleInputChange('breed', e.target.value)}
            placeholder="Enter breed"
            className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.breed ? 'border-red-500' : 'border-transparent'}`}
          />
          {errors.breed && <p className="mt-1 text-sm text-red-600">{errors.breed}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-text-primary font-medium mb-2">Gender *</label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.gender ? 'border-red-500' : 'border-transparent'}`}
            >
              <option value="">Select gender</option>
              {GENDERS.map(gender => (
                <option key={gender} value={gender}>{gender}</option>
              ))}
            </select>
            {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender}</p>}
          </div>
          <div>
            <label className="block text-text-primary font-medium mb-2">Color *</label>
            <select
              value={formData.color}
              onChange={(e) => handleInputChange('color', e.target.value)}
              className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.color ? 'border-red-500' : 'border-transparent'}`}
            >
              <option value="">Select color</option>
              {PET_COLORS.map(color => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>
            {errors.color && <p className="mt-1 text-sm text-red-600">{errors.color}</p>}
          </div>
        </div>

        <div>
          <label className="block text-text-primary font-medium mb-2">Last Known Location *</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
            <input
              type="text"
              value={formData.homeLocation}
              onChange={(e) => handleInputChange('homeLocation', e.target.value)}
              placeholder="Enter location where pet was last seen"
              className={`w-full pl-10 pr-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.homeLocation ? 'border-red-500' : 'border-transparent'}`}
            />
          </div>
          {errors.homeLocation && <p className="mt-1 text-sm text-red-600">{errors.homeLocation}</p>}
        </div>

        <div>
          <label className="block text-text-primary font-medium mb-2">Additional Details</label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Any additional information that might help find your pet..."
            rows={4}
            className="w-full px-4 py-3 bg-background-light border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
          />
        </div>

        <button type="submit" disabled={loading} className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? 'Posting...' : 'Report as Lost'}
        </button>

        <p className="text-text-secondary text-sm text-center">By posting, you agree that the information provided is accurate and you are the owner or authorized to report this pet.</p>
      </form>
    </div>
  )
}

export default PostLostPetScreen
