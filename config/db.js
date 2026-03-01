const mongoose = require('mongoose')

// mongoose.connect is like creating a database connection in Python
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)
    console.log(`MongoDB Connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(`Error: ${error.message}`)
    process.exit(1) // kill the server if DB connection fails
  }
}

module.exports = connectDB