import express from "express"
import cors from "cors"
import morgan from "morgan"
import dotenv from "dotenv"
import { connectDB } from "./db.js"
import companiesRouter from "./routes/companies.js"
import reviewsRouter from "./routes/reviews.js"

// Load environment variables
dotenv.config()

// Create Express app
const app = express()

// Middleware
app.use(cors({ origin: "*", credentials: false })) // Allow all origins
app.use(express.json()) // Parse JSON request bodies
app.use(morgan("dev")) // Log HTTP requests

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" })
})

// API routes
app.use("/api/companies", companiesRouter)
app.use("/api/reviews", reviewsRouter)

// Server port
const PORT = process.env.PORT || 4000

// Connect to database and start server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`server listening on ${PORT}`)
    })
  })
  .catch((err) => {
    console.error("db error", err)
    process.exit(1)
  })
