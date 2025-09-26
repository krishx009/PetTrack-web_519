import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Calendar, Phone, Mail, Heart, Share, Flag } from 'lucide-react'
import { usePets } from '../context/PetContext'
import { useAuth } from '../context/AuthContext'
import { getTimeAgo, getPetTypeEmoji } from '../utils/helpers'

const PetDetailsScreen = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getPetDetails, markPetAsFound, markPetAsLost, uploadPetPhotos, deletePet } = usePets()
  const { backendUser } = useAuth()

  const [pet, setPet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showContactInfo, setShowContactInfo] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    loadPetDetails()
  }, [id])

  const loadPetDetails = async () => {
    if (!id) return
    setLoading(true)
    try {
      const petData = await getPetDetails(id)
      setPet(petData)
    } catch (e) {
      console.error('Error loading pet details:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (newStatus) => {
    if (!pet) return
    try {
      let result
      if (newStatus === 'found') result = await markPetAsFound(pet._id)
      if (newStatus === 'lost') result = await markPetAsLost(pet._id)
      if (result && result.success) {
        setPet(result.pet)
      }
    } catch (e) {
      console.error('Error changing status:', e)
    }
  }

  const handleAddPhotos = async (e) => {
    if (!pet) return
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setUploading(true)
    try {
      const result = await uploadPetPhotos(pet._id, files)
      if (result?.success) {
        await loadPetDetails()
      }
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!pet) return
    const res = await deletePet(pet._id)
    if (res?.success) navigate('/pets')
  }

  const allImages = pet ? [pet.profileImage, ...(pet.additionalPhotos || [])].filter(Boolean) : []

  if (loading) {
    return (
      <div className="min-h-screen bg-background-cream flex items-center justify-center">
        <div className="loading-spinner" />
      </div>
    )
  }

  if (!pet) {
    return (
      <div className="min-h-screen bg-background-cream flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-text-primary mb-2">Pet Not Found</h2>
          <p className="text-text-secondary mb-4">This pet may have been removed or does not exist.</p>
          <button onClick={() => navigate('/home')} className="px-6 py-2 bg-accent-orange text-text-primary font-medium rounded-lg">Go Back</button>
        </div>
      </div>
    )
  }

  const isOwner = backendUser && backendUser._id === pet.ownerId?._id
  const ownerInfo = pet.ownerId

  return (
    <div className="min-h-screen bg-background-cream">
      <div className="bg-white border-b border-background-light px-4 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4">
            <ArrowLeft className="w-6 h-6 text-text-primary" />
          </button>
          <h1 className="text-lg font-bold text-text-primary">Pet Details</h1>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 text-text-secondary hover:text-text-primary"><Share className="w-5 h-5" /></button>
          <button className="p-2 text-text-secondary hover:text-text-primary"><Flag className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {allImages.length > 0 && (
          <div className="bg-white rounded-xl shadow-card overflow-hidden">
            <div className="relative">
              <img src={allImages[currentImageIndex]} alt={pet.petName} className="w-full h-64 object-cover" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
              <div className="hidden w-full h-64 bg-background-light flex items-center justify-center">
                <span className="text-4xl">{getPetTypeEmoji(pet.petType)}</span>
              </div>
              {allImages.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-sm">{currentImageIndex + 1} / {allImages.length}</div>
              )}
            </div>
            {allImages.length > 1 && (
              <div className="p-4 flex space-x-2 overflow-x-auto">
                {allImages.map((image, index) => (
                  <button key={index} onClick={() => setCurrentImageIndex(index)} className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${index === currentImageIndex ? 'border-accent-orange' : 'border-transparent'}`}>
                    <img src={image} alt={`${pet.petName} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-xl p-6 shadow-card">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-text-secondary text-sm">{pet.petType} {getPetTypeEmoji(pet.petType)}</span>
            {pet.isLost && <span className="status-lost">LOST</span>}
            {pet.isFound && <span className="status-found">FOUND</span>}
            <span className={`px-2 py-1 rounded text-xs font-bold ${pet.registrationType === 'registered' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>{pet.registrationType === 'registered' ? 'REGISTERED' : 'REPORTED'}</span>
          </div>

          <h1 className="text-2xl font-bold text-text-primary mb-2">{pet.petName || 'Unknown Pet'}</h1>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between"><span className="text-text-secondary">Breed:</span><span className="text-text-primary font-medium">{pet.breed || 'Unknown'}</span></div>
            <div className="flex justify-between"><span className="text-text-secondary">Gender:</span><span className="text-text-primary font-medium">{pet.gender || 'Unknown'}</span></div>
            <div className="flex justify-between"><span className="text-text-secondary">Color:</span><span className="text-text-primary font-medium">{pet.color || 'Unknown'}</span></div>
          </div>

          <div className="flex items-start space-x-2 mb-4">
            <MapPin className="w-5 h-5 text-text-secondary mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-text-secondary text-sm">{pet.isLost ? 'Last seen at:' : pet.isFound ? 'Found at:' : 'Home location:'}</p>
              <p className="text-text-primary font-medium">{pet.homeLocation || 'Location not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-text-secondary text-sm">
            <Calendar className="w-4 h-4" />
            <span>{pet.isLost ? 'Reported lost' : pet.isFound ? 'Reported found' : 'Registered'} {getTimeAgo(pet.createdAt)}</span>
          </div>
        </div>

        {pet.description && (
          <div className="bg-white rounded-xl p-6 shadow-card">
            <h3 className="text-text-primary font-bold mb-3">Description</h3>
            <p className="text-text-secondary leading-relaxed">{pet.description}</p>
          </div>
        )}

        {ownerInfo && (
          <div className="bg-white rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-text-primary font-bold">{pet.isLost ? 'Owner Information' : pet.isFound ? 'Reported By' : 'Owner'}</h3>
              {!isOwner && (
                <button onClick={() => setShowContactInfo(!showContactInfo)} className="text-accent-orange font-medium">{showContactInfo ? 'Hide Contact' : 'Show Contact'}</button>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-background-light rounded-full flex items-center justify-center">
                {ownerInfo.profileImage ? (
                  <img src={ownerInfo.profileImage} alt={ownerInfo.name} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <span className="text-text-secondary font-bold">{ownerInfo.name?.charAt(0) || 'U'}</span>
                )}
              </div>
              <div className="flex-1">
                <h4 className="text-text-primary font-medium">{ownerInfo.name || 'Unknown User'}</h4>
                {showContactInfo && (
                  <div className="mt-2 space-y-1">
                    {ownerInfo.email && (
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-text-secondary" />
                        <a href={`mailto:${ownerInfo.email}`} className="text-accent-orange text-sm">{ownerInfo.email}</a>
                      </div>
                    )}
                    {ownerInfo.phone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-text-secondary" />
                        <a href={`tel:${ownerInfo.phone}`} className="text-accent-orange text-sm">{ownerInfo.phone}</a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {isOwner && (
          <div className="space-y-3">
            {pet.isLost && (
              <button onClick={() => handleStatusChange('found')} className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors">Mark as Found</button>
            )}
            {!pet.isLost && !pet.isFound && (
              <button onClick={() => handleStatusChange('lost')} className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors">Report as Lost</button>
            )}
            <div className="flex items-center space-x-2">
              <label className="flex-1 py-3 bg-background-light text-text-primary font-medium rounded-xl hover:bg-gray-100 transition-colors text-center cursor-pointer">
                {uploading ? 'Uploading...' : 'Add Photos'}
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleAddPhotos} disabled={uploading} />
              </label>
              <button onClick={() => navigate(`/pet/${pet._id}/edit`)} className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors">Edit</button>
            </div>
            <button onClick={() => setConfirmDelete(true)} className="w-full py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors">Delete Pet</button>
          </div>
        )}

        {!isOwner && (pet.isLost || pet.isFound) && (
          <div className="bg-accent-orange bg-opacity-10 border border-accent-orange rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Heart className="w-5 h-5 text-accent-orange" />
              <h4 className="text-accent-orange font-bold">{pet.isLost ? 'Help Find This Pet' : 'Help Return This Pet'}</h4>
            </div>
            <p className="text-text-secondary text-sm">{pet.isLost ? 'If you have seen this pet or have any information, please contact the owner using the contact information above.' : 'If this is your pet, please contact the person who found them using the contact information above.'}</p>
          </div>
        )}

        <div className="h-6" />
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-text-primary mb-2">Delete Pet</h3>
            <p className="text-text-secondary mb-6">This action cannot be undone. Are you sure?</p>
            <div className="flex space-x-3">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 py-2 px-4 bg-gray-100 text-text-primary rounded-lg font-medium hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PetDetailsScreen
