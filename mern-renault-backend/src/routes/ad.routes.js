import { Router } from 'express'
import { createAd, listAds, getAd, deleteAd, rentAd, unreserveAd } from '../controllers/ad.controller.js'
import { authRequired, adminOnly, userOnly } from '../middleware/auth.js'

const router = Router()

router.post('/', authRequired, createAd)

router.get('/', listAds)
router.get('/:id', getAd)

router.post('/:id/rent', authRequired, userOnly, rentAd)
router.post('/:id/unreserve', authRequired, adminOnly, unreserveAd)

router.post('/:id/delete', authRequired, deleteAd)
router.delete('/:id', authRequired, deleteAd)

export default router
