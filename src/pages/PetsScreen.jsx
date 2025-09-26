import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit3, Trash2 } from 'lucide-react'
import { usePets } from '../context/PetContext'
import { useAuth } from '../context/AuthContext'
import { getPetTypeEmoji, getTimeAgo } from '../utils/helpers'

const PetsScreen = () => {
  const navigate = useNavigate()
  const { backendUser } = useAuth()
  const { pets, setPets, fetchPets } = usePets()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      if (!backendUser?._id) return
      setLoading(true)
      await fetchPets({ ownerId: backendUser._id })
      setLoading(false)
    }
    load()
  }, [backendUser?._id])

  const handleAdd = () => navigate('/post-lost')
  const handleEdit = (petId) => navigate(`/pet/${petId}/edit`)

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-text-primary">My Pets</h1>
        <button onClick={handleAdd} className="flex items-center space-x-2 bg-accent-orange text-text-primary font-medium px-3 py-2 rounded-lg hover:bg-accent-light">
          <Plus className="w-4 h-4" /><span>Add Pet</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="loading-spinner" /></div>
      ) : pets.length === 0 ? (
        <div className="bg-white rounded-xl shadow-card p-6 text-center text-text-secondary">No pets yet. Add your first pet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pets.map((pet) => (
            <div key={pet._id} className="bg-white rounded-xl border border-background-light shadow-card p-4">
              <div className="flex items-center space-x-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-background-light flex items-center justify-center">
                  {pet.profileImage ? (
                    <img src={pet.profileImage} alt={pet.petName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">{getPetTypeEmoji(pet.petType)}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-text-primary truncate">{pet.petName}</h3>
                    <span className={`px-1 py-0.5 rounded text-xs font-bold ${pet.registrationType === 'registered' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>{pet.registrationType.toUpperCase()}</span>
                  </div>
                  <p className="text-sm text-text-secondary truncate">{pet.breed} • {pet.color}</p>
                  <p className="text-xs text-text-secondary">Added {getTimeAgo(pet.createdAt)}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end space-x-2">
                <button onClick={() => navigate(`/pet/${pet._id}`)} className="px-3 py-1.5 rounded-lg bg-background-light text-text-primary text-sm">Details</button>
                <button onClick={() => handleEdit(pet._id)} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-sm flex items-center space-x-1"><Edit3 className="w-4 h-4" /><span>Edit</span></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PetsScreen


