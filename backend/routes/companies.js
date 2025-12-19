import express from "express"
import Company from "../models/Company.js"
import Review from "../models/Review.js"
import mongoose from "mongoose"

const router = express.Router()

// Create a new company
router.post("/", async (req, res) => {
  try {
    const { name, location, city, foundedOn, logoUrl, description } = req.body
    
    // Validate required fields
    if (!name || !location || !city || !foundedOn) {
      return res.status(400).json({ error: "Missing required fields" })
    }
    
    // Create company
    const company = await Company.create({ 
      name, 
      location, 
      city, 
      foundedOn, 
      logoUrl, 
      description 
    })
    
    res.status(201).json(company)
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

// Get all companies with filters and ratings
router.get("/", async (req, res) => {
  try {
    const { q, city, foundedBefore, foundedAfter } = req.query
    
    // Build search filter without regex
    const filter = {}
    
    if (foundedBefore || foundedAfter) {
      filter.foundedOn = {}
      if (foundedBefore) filter.foundedOn.$lte = new Date(foundedBefore)
      if (foundedAfter) filter.foundedOn.$gte = new Date(foundedAfter)
    }
    
    // Get companies with review statistics
    let companies = await Company.aggregate([
      { $match: filter }, // Apply filters (without regex-based filters)
      { 
        $lookup: { // Join with reviews collection
          from: "reviews", 
          localField: "_id", 
          foreignField: "companyId", 
          as: "reviews" 
        } 
      },
      {
        $addFields: {
          reviewCount: { $size: "$reviews" }, // Count of reviews
          averageRating: {
            // Calculate average rating if reviews exist
            $cond: [
              { $gt: [{ $size: "$reviews" }, 0] }, 
              { $avg: "$reviews.rating" }, 
              null
            ]
          }
        }
      },
      { $project: { reviews: 0 } }, // Remove reviews array from result
      { $sort: { createdAt: -1 } } // Sort by newest first
    ])
    
    // Filter by name search term in JavaScript (case-insensitive, without regex)
    if (q) {
      const searchTerm = q.toLowerCase()
      companies = companies.filter(company => 
        company.name.toLowerCase().includes(searchTerm)
      )
    }
    
    // Filter by city in JavaScript (case-insensitive exact match, without regex)
    if (city) {
      const cityLower = city.toLowerCase()
      companies = companies.filter(company => 
        company.city.toLowerCase() === cityLower
      )
    }
    
    res.json(companies)
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

// Get a single company with review statistics
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id
    
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid id" })
    }
    
    // Find company
    const company = await Company.findById(id)
    if (!company) {
      return res.status(404).json({ error: "Not found" })
    }
    
    // Calculate review statistics
    const reviewStats = await Review.aggregate([
      { $match: { companyId: company._id } },
      { 
        $group: { 
          _id: "$companyId", 
          averageRating: { $avg: "$rating" }, 
          reviewCount: { $sum: 1 } 
        } 
      }
    ])
    
    // Extract stats or use defaults
    const stats = reviewStats[0] || { averageRating: null, reviewCount: 0 }
    
    // Combine company data with review stats
    res.json({ ...company.toObject(), ...stats })
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

// Add a review to a company
router.post("/:id/reviews", async (req, res) => {
  try {
    const id = req.params.id
    
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid id" })
    }
    
    // Check if company exists
    const company = await Company.findById(id)
    if (!company) {
      return res.status(404).json({ error: "Not found" })
    }
    
    // Get review data
    const { fullName, subject, text, rating } = req.body
    
    // Validate required fields
    if (!fullName || !subject || !text || !rating) {
      return res.status(400).json({ error: "Missing required fields" })
    }
    
    // Create review
    const review = await Review.create({ 
      companyId: company._id, 
      fullName, 
      subject, 
      text, 
      rating 
    })
    
    res.status(201).json(review)
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

// Get all reviews for a company
router.get("/:id/reviews", async (req, res) => {
  try {
    const id = req.params.id
    const { sortBy } = req.query
    
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid id" })
    }
    
    // Determine sort order
    const sort = {}
    if (sortBy === "rating") {
      sort.rating = -1 // Highest rating first
    } else if (sortBy === "likes") {
      sort.likes = -1 // Most likes first
    } else {
      sort.createdAt = -1 // Newest first (default)
    }
    
    // Get reviews
    const reviews = await Review.find({ companyId: id }).sort(sort)
    res.json(reviews)
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

export default router
