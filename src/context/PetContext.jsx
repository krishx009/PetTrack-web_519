import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, endpoints } from '../config/api';
import toast from 'react-hot-toast';

const PetContext = createContext({});

export const usePets = () => {
  const context = useContext(PetContext);
  if (!context) {
    throw new Error('usePets must be used within a PetProvider');
  }
  return context;
};

export const PetProvider = ({ children }) => {
  const [pets, setPets] = useState([]);
  const [lostPets, setLostPets] = useState([]);
  const [foundPets, setFoundPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Fetch all pets
  const fetchPets = async (filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value);
        }
      });

      const response = await api.get(`${endpoints.pets.list}?${params}`);
      
      if (response.data.success) {
        setPets(response.data.data);
        return response.data.data;
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
      toast.error('Failed to load pets');
    } finally {
      setLoading(false);
    }
  };

  // Fetch lost pets
  const fetchLostPets = async () => {
    try {
      const response = await api.get(`${endpoints.pets.list}?isLost=true`);
      if (response.data.success) {
        setLostPets(response.data.data);
        return response.data.data;
      }
    } catch (error) {
      console.error('Error fetching lost pets:', error);
    }
  };

  // Fetch found pets
  const fetchFoundPets = async () => {
    try {
      const response = await api.get(`${endpoints.pets.list}?isFound=true`);
      if (response.data.success) {
        setFoundPets(response.data.data);
        return response.data.data;
      }
    } catch (error) {
      console.error('Error fetching found pets:', error);
    }
  };

  // Create new pet
  const createPet = async (petData) => {
    try {
      setLoading(true);
      
      // Create FormData for file upload
      const formData = new FormData();
      
      // Add all pet data to FormData
      Object.entries(petData).forEach(([key, value]) => {
        if (key === 'profileImage' && value instanceof File) {
          formData.append('profileImage', value);
        } else if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const response = await api.post(endpoints.pets.create, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        const newPet = response.data.data;
        setPets(prev => [newPet, ...prev]);
        toast.success('Pet registered successfully!');
        return { success: true, pet: newPet };
      }
    } catch (error) {
      console.error('Error creating pet:', error);
      const message = error.response?.data?.message || 'Failed to register pet';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Update pet
  const updatePet = async (petId, petData) => {
    try {
      setLoading(true);
      
      const formData = new FormData();
      Object.entries(petData).forEach(([key, value]) => {
        if (key === 'profileImage' && value instanceof File) {
          formData.append('profileImage', value);
        } else if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const response = await api.put(endpoints.pets.update(petId), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        const updatedPet = response.data.data;
        setPets(prev => prev.map(pet => pet._id === petId ? updatedPet : pet));
        toast.success('Pet updated successfully!');
        return { success: true, pet: updatedPet };
      }
    } catch (error) {
      console.error('Error updating pet:', error);
      const message = error.response?.data?.message || 'Failed to update pet';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Mark pet as lost
  const markPetAsLost = async (petId) => {
    try {
      const response = await api.post(endpoints.pets.markLost(petId));
      if (response.data.success) {
        const updatedPet = response.data.data;
        setPets(prev => prev.map(pet => pet._id === petId ? updatedPet : pet));
        setLostPets(prev => [updatedPet, ...prev]);
        toast.success('Pet marked as lost');
        return { success: true, pet: updatedPet };
      }
    } catch (error) {
      console.error('Error marking pet as lost:', error);
      toast.error('Failed to mark pet as lost');
      return { success: false, error: error.message };
    }
  };

  // Mark pet as found
  const markPetAsFound = async (petId) => {
    try {
      const response = await api.post(endpoints.pets.markFound(petId));
      if (response.data.success) {
        const updatedPet = response.data.data;
        setPets(prev => prev.map(pet => pet._id === petId ? updatedPet : pet));
        setFoundPets(prev => [updatedPet, ...prev]);
        // Remove from lost pets if it was there
        setLostPets(prev => prev.filter(pet => pet._id !== petId));
        toast.success('Pet marked as found');
        return { success: true, pet: updatedPet };
      }
    } catch (error) {
      console.error('Error marking pet as found:', error);
      toast.error('Failed to mark pet as found');
      return { success: false, error: error.message };
    }
  };

  // Get pet details
  const getPetDetails = async (petId) => {
    try {
      const response = await api.get(endpoints.pets.details(petId));
      if (response.data.success) {
        return response.data.data;
      }
    } catch (error) {
      console.error('Error fetching pet details:', error);
      toast.error('Failed to load pet details');
    }
  };

  // Upload additional photos
  const uploadPetPhotos = async (petId, photos) => {
    try {
      const formData = new FormData();
      photos.forEach(photo => {
        formData.append('photos', photo);
      });

      const response = await api.post(endpoints.pets.uploadPhotos(petId), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        toast.success('Photos uploaded successfully');
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      console.error('Error uploading photos:', error);
      toast.error('Failed to upload photos');
      return { success: false, error: error.message };
    }
  };

  // Delete pet
  const deletePet = async (petId) => {
    try {
      setLoading(true);
      const response = await api.delete(endpoints.pets.delete(petId));
      if (response.data.success) {
        setPets(prev => prev.filter(p => p._id !== petId));
        setLostPets(prev => prev.filter(p => p._id !== petId));
        setFoundPets(prev => prev.filter(p => p._id !== petId));
        toast.success('Pet deleted successfully');
        return { success: true };
      }
    } catch (error) {
      console.error('Error deleting pet:', error);
      toast.error('Failed to delete pet');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Filter pets based on search and category
  const getFilteredPets = (petList = pets) => {
    return petList.filter(pet => {
      const matchesSearch = !searchQuery || 
        pet.petName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pet.breed?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pet.color?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || 
        pet.petType?.toLowerCase() === selectedCategory.toLowerCase();
      
      return matchesSearch && matchesCategory;
    });
  };

  // Load initial data
  useEffect(() => {
    fetchPets();
    fetchLostPets();
    fetchFoundPets();
  }, []);

  const value = {
    // State
    pets,
    lostPets,
    foundPets,
    loading,
    searchQuery,
    selectedCategory,
    
    // Actions
    setPets,
    setSearchQuery,
    setSelectedCategory,
    
    // Methods
    fetchPets,
    fetchLostPets,
    fetchFoundPets,
    createPet,
    updatePet,
    markPetAsLost,
    markPetAsFound,
    getPetDetails,
    uploadPetPhotos,
    deletePet,
    getFilteredPets,
  };

  return (
    <PetContext.Provider value={value}>
      {children}
    </PetContext.Provider>
  );
};