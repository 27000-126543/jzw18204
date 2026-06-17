/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import fs from 'fs'
import authRoutes from './routes/auth.js'
import trademarkRoutes from './routes/trademarks.js'
import patentRoutes from './routes/patents.js'
import applicationRoutes from './routes/applications.js'
import licenseRoutes from './routes/licenses.js'
import infringementRoutes from './routes/infringements.js'
import statsRoutes from './routes/stats.js'
import attachmentRoutes from './routes/attachments.js'
import reminderRoutes from './routes/reminders.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const dataDir = path.join(__dirname, '..', 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/trademarks', trademarkRoutes)
app.use('/api/patents', patentRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/licenses', licenseRoutes)
app.use('/api/infringements', infringementRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/attachments', attachmentRoutes)
app.use('/api/reminders', reminderRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
    message: error.message,
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
