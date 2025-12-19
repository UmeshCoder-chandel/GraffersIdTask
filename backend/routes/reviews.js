import express from "express"
import Review from "../models/Review.js"
import mongoose from "mongoose"

const router = express.Router()

// Like a review (increment likes count)
router.post("/:id/like", async (req, res) => {
  try {
    const id = req.params.id
    
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid id" })
    }
    
    // Increment likes and return updated review
    const review = await Review.findByIdAndUpdate(
      id, 
      { $inc: { likes: 1 } }, // Increment likes by 1
      { new: true } // Return updated document
    )
    
    if (!review) {
      return res.status(404).json({ error: "Not found" })
    }
    
    res.json(review)
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

// Share a review (increment shares count)
router.post("/:id/share", async (req, res) => {
  try {
    const id = req.params.id
    
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid id" })
    }
    
    // Increment shares and return updated review
    const review = await Review.findByIdAndUpdate(
      id, 
      { $inc: { shares: 1 } }, // Increment shares by 1
      { new: true } // Return updated document
    )
    
    if (!review) {
      return res.status(404).json({ error: "Not found" })
    }
    
    res.json(review)
  } catch (e) {
    res.status(500).json({ error: "Server error" })
  }
})

export default router
