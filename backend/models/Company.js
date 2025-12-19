import mongoose from "mongoose"

// Company schema definition
const CompanySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // Company name
    location: { type: String, required: true, trim: true }, // Street address
    city: { type: String, required: true, trim: true }, // City name
    foundedOn: { type: Date, required: true }, // Founding date
    logoUrl: { type: String, default: "" }, // Logo image URL (optional)
    description: { type: String, default: "" } // Company description (optional)
  },
  { timestamps: true } // Automatically add createdAt and updatedAt fields
)

export default mongoose.model("Company", CompanySchema)
