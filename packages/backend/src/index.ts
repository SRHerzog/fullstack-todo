import express from 'express'
import cors from 'cors'
import router from './routes'

export const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(router)

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
  })
}
