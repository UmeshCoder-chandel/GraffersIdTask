import mongoose from "mongoose"

// Review schema definition
const ReviewSchema = new mongoose.Schema(
  {
    companyId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Company", 
      required: true, 
      index: true 
    }, // Reference to Company (indexed for faster queries)
    fullName: { type: String, required: true, trim: true }, // Reviewer's name
    subject: { type: String, required: true, trim: true }, // Review subject/title
    text: { type: String, required: true, trim: true }, // Review content
    rating: { type: Number, required: true, min: 1, max: 5 }, // Rating 1-5 stars
    likes: { type: Number, default: 0 }, // Number of likes
    shares: { type: Number, default: 0 } // Number of shares
  },
  { timestamps: true } // Automatically add createdAt and updatedAt fields
)

export default mongoose.model("Review", ReviewSchema)
