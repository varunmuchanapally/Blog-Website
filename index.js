const express      = require('express')
const dotenv       = require('dotenv')
const cors         = require('cors')
const connectDB    = require('./config/db')
const postRoutes   = require('./routes/posts')
const errorHandler = require('./middleware/errorHandler')

dotenv.config()
connectDB()

const app  = express()
const PORT = process.env.PORT || 8000

app.use(cors({
    origin: ["https://blog-website-frontend-csgsdyj9n-varunmuchanapallys-projects.vercel.app",
        "https://blog-website-frontend-ecru.vercel.app",
        "https://blog-website-frontend-git-main-varunmuchanapallys-projects.vercel.app",
        "https://blog-website-frontend-csgsdyj9n-varunmuchanapallys-projects.vercel.app"
    ]
}))
app.use(express.json({ limit: '10mb' }))

app.use('/api/posts', postRoutes)
app.use(errorHandler)

app.listen(PORT, () => console.log(`Server running on PORT ${PORT}`))