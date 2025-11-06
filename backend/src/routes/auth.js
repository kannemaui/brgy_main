import { Router } from 'express'
import { login, register, createAdmin, listUsers, debugDb } from '../controllers/authController.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

router.post('/login', login)
router.post('/register', register)
router.post('/admin/create', requireAuth, requireAdmin, createAdmin)
router.get('/admin/users', requireAuth, requireAdmin, listUsers)
router.get('/admin/debug-db', requireAuth, requireAdmin, debugDb)

export default router


