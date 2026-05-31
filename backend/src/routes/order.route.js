// order.routes.js
import { Router } from "express"
import {
    createOrder,
    getMyOrders,
    getSingleOrder,
    cancelOrder,
    trackOrder,
    getAllOrders,
    updateOrderStatus
} from "../controllers/order.controller.js"
import { verifyJWT }   from "../middlewares/auth.middleware.js"
import { verifyAdmin } from "../middlewares/admin.middleware.js"

const router = Router()

router.post("/", verifyJWT, createOrder)
router.get("/", verifyJWT, getMyOrders)

router.get("/admin/all", verifyJWT, verifyAdmin, getAllOrders)
router.patch("/admin/:id/status", verifyJWT, verifyAdmin, updateOrderStatus)

router.get("/:id/track", verifyJWT, trackOrder)
router.patch("/:id/cancel", verifyJWT, cancelOrder)
router.get("/:id", verifyJWT, getSingleOrder)


export default router
