import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, Home, Plus, User, Heart } from 'lucide-react'
import { usePets } from '../context/PetContext'
import { useAuth } from '../context/AuthContext'
import { SEARCH_CATEGORIES } from '../utils/constants'
import { getTimeAgo, getPetTypeEmoji } from '../utils/helpers'

const HomeScreen = () => {
  const navigate = useNavigate()
  const { backendUser } = useAuth()
  const { lostPets, foundPets, loading, searchQuery, selectedCategory, setSearchQuery, setSelectedCategory, fetchLostPets, fetchFoundPets, getFilteredPets } = usePets()

  const [selectedTab, setSelectedTab] = useState(0)
  const [isSearchExpanded, setIsSearchExpanded] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (lostPets.length === 0 || foundPets.length === 0) {
      handleRefresh()
    }
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchLostPets(), fetchFoundPets()])
    setRefreshing(false)
  }

  const handleTabPress = (index) => {
    setSelectedTab(index)
    switch (index) {
      case 0:
        break
      case 1:
        navigate('/post-lost')
        break
      case 2:
        navigate('/post-found')
        break
      case 3:
        navigate('/profile')
        break
    }
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    setIsSearchExpanded(false)
  }

  const handlePetClick = (pet) => {
    navigate(`/pet/${pet._id}`)
  }

  const hasSearchResults = Boolean(searchQuery) || selectedCategory !== 'All'
  const filteredLostPets = getFilteredPets(lostPets)
  const filteredFoundPets = getFilteredPets(foundPets)
  const allFilteredResults = [...filteredLostPets, ...filteredFoundPets]

  return (
    <div className="min-h-screen bg-background-cream flex flex-col">
      <div className="bg-background-cream px-4 py-4">
        <div className="text-center">
          <h1 className="text-text-primary text-lg font-bold">PetTrack</h1>
        </div>
      </div>

      <div className="px-4 py-3 bg-background-cream">
        <div className="h-12 bg-background-light rounded-lg flex items-center">
          <Search className="ml-4 mr-2 w-6 h-6 text-text-secondary" />
          <input
            type="text"
            placeholder="Search for pets by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-text-primary placeholder-text-secondary border-none outline-none px-2 py-3"
          />
          <button onClick={() => setIsSearchExpanded(!isSearchExpanded)} className="mr-4 ml-2 p-1">
            <Filter className="w-6 h-6 text-text-secondary" />
          </button>
        </div>

        {isSearchExpanded && (
          <div className="mt-3">
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {SEARCH_CATEGORIES.map((category) => {
                const isSelected = category === selectedCategory
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${isSelected ? 'bg-accent-light text-white' : 'bg-background-light text-text-secondary border border-gray-200'}`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading && !refreshing ? (
          <div className="flex justify-center items-center py-20">
            <div className="loading-spinner" />
          </div>
        ) : (
          <div className="pb-20">
            {hasSearchResults ? (
              <SearchResults results={allFilteredResults} onPetClick={handlePetClick} onClearSearch={clearSearch} />
            ) : (
              <div>
                <LostPetsSection pets={lostPets} onPetClick={handlePetClick} refreshing={refreshing} onRefresh={handleRefresh} />
                <FoundPetsSection pets={foundPets} onPetClick={handlePetClick} />
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNavigation selectedIndex={selectedTab} onTabPress={handleTabPress} />
    </div>
  )
}

const SearchResults = ({ results, onPetClick, onClearSearch }) => {
  return (
    <div>
      <div className="px-4 pt-5 pb-3 flex justify-between items-center">
        <h2 className="text-text-primary text-xl font-bold">Search Results ({results.length})</h2>
        <button onClick={onClearSearch} className="text-accent-light font-medium">Clear</button>
      </div>

      {results.length === 0 ? (
        <div className="text-center py-16">
          <Search className="w-16 h-16 text-text-secondary mx-auto mb-4" />
          <h3 className="text-text-secondary text-lg font-medium mb-2">No pets found</h3>
          <p className="text-text-secondary text-sm">Try adjusting your search criteria</p>
        </div>
      ) : (
        <div className="px-4 space-y-4">
          {results.map((pet) => (
            <PetCard key={pet._id} pet={pet} onClick={() => onPetClick(pet)} />
          ))}
        </div>
      )}
    </div>
  )
}

const LostPetsSection = ({ pets, onPetClick, refreshing, onRefresh }) => {
  return (
    <div className="mb-6">
      <div className="px-4 pt-5 pb-3 flex items-center">
        <div className="w-1 h-6 bg-red-500 rounded mr-3" />
        <h2 className="text-text-primary text-xl font-bold">Lost Pets</h2>
        <button onClick={onRefresh} className={`ml-auto p-2 ${refreshing ? 'animate-spin' : ''}`} disabled={refreshing}>
          <Heart className="w-5 h-5 text-text-secondary" />
        </button>
      </div>

      {pets.length === 0 ? (
        <div className="px-4 text-center py-8">
          <Heart className="w-12 h-12 text-text-secondary mx-auto mb-2" />
          <p className="text-text-secondary font-medium">No lost pets reported</p>
        </div>
      ) : (
        <div className="px-4 space-y-4">
          {pets.map((pet) => (
            <PetCard key={pet._id} pet={pet} onClick={() => onPetClick(pet)} />
          ))}
        </div>
      )}
    </div>
  )
}

const FoundPetsSection = ({ pets, onPetClick }) => {
  return (
    <div className="mb-6">
      <div className="px-4 pt-5 pb-3 flex items-center">
        <div className="w-1 h-6 bg-green-500 rounded mr-3" />
        <h2 className="text-text-primary text-xl font-bold">Found Pets</h2>
      </div>

      {pets.length === 0 ? (
        <div className="px-4 text-center py-8">
          <Heart className="w-12 h-12 text-text-secondary mx-auto mb-2" />
          <p className="text-text-secondary font-medium">No found pets reported</p>
        </div>
      ) : (
        <div className="px-4 space-y-4">
          {pets.map((pet) => (
            <PetCard key={pet._id} pet={pet} onClick={() => onPetClick(pet)} />
          ))}
        </div>
      )}
    </div>
  )
}

const PetCard = ({ pet, onClick }) => {
  const { petName = 'Unknown Pet', petType = 'Unknown Type', breed = 'Unknown Breed', gender = 'Unknown Gender', color = 'Unknown Color', profileImage, isLost, isFound, registrationType = 'registered', createdAt } = pet
  const description = `${breed} 9 ${color}`

  return (
    <div onClick={onClick} className="bg-white p-4 rounded-xl border border-background-light shadow-card cursor-pointer hover:shadow-elevated transition-shadow">
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-text-secondary text-sm">{petType} {getPetTypeEmoji(petType)}</span>
            {isLost && <span className="status-lost">LOST</span>}
            {isFound && <span className="status-found">FOUND</span>}
          </div>

          <h3 className="text-text-primary font-bold text-base mb-1">{petName}</h3>
          <p className="text-text-secondary text-sm mb-1">{description}</p>
          <div className="flex items-center space-x-2">
            <span className="text-text-secondary text-sm">{gender}</span>
            <span className={`px-1 py-0.5 rounded text-xs font-bold ${registrationType === 'registered' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
              {registrationType === 'registered' ? 'REGISTERED' : 'REPORTED'}
            </span>
          </div>
          <p className="text-text-secondary text-xs mt-1">{getTimeAgo(createdAt)}</p>
        </div>

        <div className="w-20 h-20 bg-background-light rounded-lg overflow-hidden flex-shrink-0">
          {profileImage ? (
            <img src={profileImage} alt={petName} className="w-full h-full object-cover" onError={(e) => {
              e.target.style.display = 'none'
              e.target.nextSibling.style.display = 'flex'
            }} />
          ) : null}
          <div className={`w-full h-full flex items-center justify-center ${profileImage ? 'hidden' : 'flex'}`}>
            <span className="text-2xl">{getPetTypeEmoji(petType)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

const BottomNavigation = ({ selectedIndex, onTabPress }) => {
  const tabs = [
    { icon: Home, label: 'Home' },
    { icon: Plus, label: 'Post Lost' },
    { icon: Plus, label: 'Post Found' },
    { icon: User, label: 'Profile' }
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background-cream border-t border-background-light">
      <div className="flex">
        {tabs.map((tab, index) => {
          const isSelected = index === selectedIndex
          const Icon = tab.icon
          return (
            <button key={index} onClick={() => onTabPress(index)} className={`flex-1 py-3 px-2 flex flex-col items-center space-y-1 ${isSelected ? 'text-text-primary' : 'text-text-secondary'}`}>
              <Icon className="w-6 h-6" />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default HomeScreen
