import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Camera } from 'lucide-react'
import { usePets } from '../context/PetContext'
import { useAuth } from '../context/AuthContext'
import { PET_TYPES, PET_COLORS, GENDERS } from '../utils/constants'

const EditPetScreen = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { getPetDetails, updatePet } = usePets()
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
  const [imagePreview, setImagePreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      if (!id) return
      setLoading(true)
      const pet = await getPetDetails(id)
      if (pet) {
        setFormData({
          petName: pet.petName || '',
          petType: pet.petType || '',
          breed: pet.breed || '',
          gender: pet.gender || '',
          color: pet.color || '',
          homeLocation: pet.homeLocation || '',
          description: pet.description || '',
          profileImage: null
        })
        setImagePreview(pet.profileImage || null)
      }
      setLoading(false)
    }
    load()
  }, [id])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({ ...prev, profileImage: file }))
      const reader = new FileReader()
      reader.onload = () => setImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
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
    if (!backendUser?._id) return
    setLoading(true)
    const result = await updatePet(id, { ...formData, ownerId: backendUser._id })
    setLoading(false)
    if (result?.success) navigate(`/pet/${id}`)
  }

  return (
    <div className="min-h-screen bg-background-cream">
      <div className="bg-white border-b border-background-light px-4 py-4 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4"><ArrowLeft className="w-6 h-6 text-text-primary" /></button>
        <h1 className="text-lg font-bold text-text-primary">Edit Pet</h1>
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

        <Field label="Pet Name *" error={errors.petName}>
          <input type="text" value={formData.petName} onChange={(e) => handleInputChange('petName', e.target.value)} placeholder="Enter pet name" className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.petName ? 'border-red-500' : 'border-transparent'}`} />
        </Field>

        <Field label="Pet Type *" error={errors.petType}>
          <select value={formData.petType} onChange={(e) => handleInputChange('petType', e.target.value)} className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.petType ? 'border-red-500' : 'border-transparent'}`}>
            <option value="">Select pet type</option>
            {PET_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </Field>

        <Field label="Breed *" error={errors.breed}>
          <input type="text" value={formData.breed} onChange={(e) => handleInputChange('breed', e.target.value)} placeholder="Enter breed" className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.breed ? 'border-red-500' : 'border-transparent'}`} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Gender *" error={errors.gender}>
            <select value={formData.gender} onChange={(e) => handleInputChange('gender', e.target.value)} className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.gender ? 'border-red-500' : 'border-transparent'}`}>
              <option value="">Select gender</option>
              {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
          <Field label="Color *" error={errors.color}>
            <select value={formData.color} onChange={(e) => handleInputChange('color', e.target.value)} className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.color ? 'border-red-500' : 'border-transparent'}`}>
              <option value="">Select color</option>
              {PET_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Home Location *" error={errors.homeLocation}>
          <input type="text" value={formData.homeLocation} onChange={(e) => handleInputChange('homeLocation', e.target.value)} placeholder="Enter home location" className={`w-full px-4 py-3 bg-background-light border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.homeLocation ? 'border-red-500' : 'border-transparent'}`} />
        </Field>

        <Field label="Additional Details">
          <textarea value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} rows={4} placeholder="Describe your pet..." className="w-full px-4 py-3 bg-background-light border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
        </Field>

        <button type="submit" disabled={loading} className="w-full py-3 bg-accent-orange text-text-primary font-bold rounded-xl hover:bg-accent-light transition-colors disabled:opacity-50">
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-text-primary font-medium mb-2">{label}</label>
    {children}
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
)

export default EditPetScreen


