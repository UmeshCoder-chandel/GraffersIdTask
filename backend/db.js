import mongoose from "mongoose"

// Connect to MongoDB database
export function connectDB() {
  // Get MongoDB URI from environment or use default local URI
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/company_reviews"
  
  // Connect with auto-indexing enabled
  return mongoose.connect(uri, { autoIndex: true })
}
