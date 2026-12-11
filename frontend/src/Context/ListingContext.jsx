import axios from 'axios'
import React, { useContext, useEffect, useMemo } from 'react'
import { createContext } from 'react'
import {authDataContext} from './AuthContext'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { showSuccess, showError } from '../utils/showToast'

export const ListingDataContext = createContext()

const ListingContext = ({children}) => {
  let navigate = useNavigate()
    const [title, setTitle] = useState("")
    const [discription, setDiscription] = useState("")
    const [frontEndImage1, setFrontEndImage1] = useState(null)
    const [frontEndImage2, setFrontEndImage2] = useState(null)
    const [frontEndImage3, setFrontEndImage3] = useState(null)
    const [backEndImage1, setBackEndImage1] = useState(null)
    const [backEndImage2, setBackEndImage2] = useState(null)
    const [backEndImage3, setBackEndImage3] = useState(null)
    const [rent, setRent] = useState("")
    const [city, setCity] = useState("")
    const [landmark, setLandmark] = useState("")
    const [category, setCategory] = useState("")
    const [adding, setAdding] = useState(false)
    const [allListings, setAllListings] = useState([])
    const [searchParams, setSearchParams] = useSearchParams()
    const selectedCategory = searchParams.get("category") || ""
    const [searchQuery, setSearchQuery] = useState("")
    const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 })
    const [isLoading, setIsLoading] = useState(true)
    const {serverUrl} = useContext(authDataContext)

    

    const handleAddListing = async () => {
      setAdding(true)
        try {
            let formData = new FormData()
    formData.append("title",title)
    formData.append("image1",backEndImage1)
    formData.append("image2",backEndImage2)
    formData.append("image3",backEndImage3)
    formData.append("discription",discription)
    formData.append("rent",rent)
    formData.append("city",city)
    formData.append("landmark",landmark)
    formData.append("category",category) 

    await axios.post(serverUrl + "/api/listing/add" , formData,{withCredentials:true})
    setAdding(false)
    showSuccess("Listing added successfully!")
    navigate("/")
    setTitle("")
    setDiscription("")
    setFrontEndImage1(null)
    setFrontEndImage2(null)
    setFrontEndImage3(null)
    setBackEndImage1(null)
    setBackEndImage2(null)
    setBackEndImage3(null)
    setRent("")
    setCity("")    
    setLandmark("")
    setCategory("")
            
        } catch (error) {
          setAdding(false)
          console.log(error)
          showError(error.response?.data?.message || "Failed to add listing")
        }
    }

    const getListing = async ()=>{
      try {
        setIsLoading(true)
        let result = await axios.get( serverUrl + "/api/listing/get", {withCredentials:true})
        setAllListings(result.data)
      } catch (error) {
        console.log(error)
      } finally {
        setIsLoading(false)
      }
    }

    // Category URL me rakhi hai (?category=villa) taki refresh par bhi bani rahe
    const filterByCategory = (category) => {
      const next = category === selectedCategory ? "" : category
      const params = new URLSearchParams(searchParams)
      if (next) {
        params.set("category", next)
      } else {
        params.delete("category")
      }
      setSearchParams(params, { replace: true })
    }

    const searchListings = (query) => {
      setSearchQuery(query)
    }

    const filterByPrice = (min, max) => {
      setPriceRange({ min, max })
    }

    // Filtered list hamesha current filters + data se banti hai,
    // isliye data load hone ke baad bhi selected category lagi rehti hai
    const listingData = useMemo(() => {
      let filtered = allListings

      if (searchQuery && searchQuery.trim() !== "") {
        const searchLower = searchQuery.toLowerCase()
        filtered = filtered.filter((list) => (
          list.city?.toLowerCase().includes(searchLower) ||
          list.landMark?.toLowerCase().includes(searchLower) ||
          list.title?.toLowerCase().includes(searchLower)
        ))
      }

      if (selectedCategory) {
        filtered = filtered.filter((list) => list.category === selectedCategory)
      }

      if (priceRange.min > 0 || priceRange.max < 100000) {
        filtered = filtered.filter((list) =>
          list.rent >= priceRange.min && list.rent <= priceRange.max
        )
      }

      return filtered
    }, [allListings, searchQuery, selectedCategory, priceRange])

    const updateListingInContext = (updatedListing) => {
      setAllListings((prev) => prev.map(listing =>
        listing._id === updatedListing._id ? updatedListing : listing
      ))
    }

useEffect(()=>{
getListing()
},[adding])

    let value={

      title,setTitle,
      discription,setDiscription,
      frontEndImage1,setFrontEndImage1,
      frontEndImage2,setFrontEndImage2,
      frontEndImage3,setFrontEndImage3,
      backEndImage1,setBackEndImage1,
      backEndImage2,setBackEndImage2,
      backEndImage3,setBackEndImage3,
      rent,setRent,
      city,setCity,
      landmark,setLandmark,
      category,setCategory,
      handleAddListing,
      adding,setAdding,
      listingData,
      getListing,
      filterByCategory,
      selectedCategory,
      allListings,
      updateListingInContext,
      searchListings,
      searchQuery,
      setSearchQuery,
      filterByPrice,
      priceRange,
      isLoading
    }
  return (
    <div>
      <ListingDataContext.Provider value={value}>
        {children}
      </ListingDataContext.Provider>
    </div>
  )
}

export default ListingContext
