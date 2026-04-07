import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { listUsers, getActivities } from '../controllers/user.controller.js'

const router = Router()

router.get('/', requireAuth(['admin']), listUsers)
router.get('/activities', requireAuth(['admin']), getActivities)

export default router
