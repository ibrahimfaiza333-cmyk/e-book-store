import express from "express"
import cors from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import helmet from "helmet"
import rateLimit from "express-rate-limit"

const app = express()

app.use(helmet())

app.use(cors({
    origin:      process.env.CORS_ORIGIN,
    credentials: true,
    methods:     ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"))
}

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())

// ─── Custom Sanitizer (Express 5 compatible) ──────────────────
// express-mongo-sanitize aur xss-clean dono Express 5 mein crash
// karte hain kyunki req.query read-only hai. Yeh custom middleware
// dono kaam karta hai — XSS + MongoDB injection protection.

const sanitizeValue = (val) => {
    if (typeof val === "string") {
        return val
            .replace(/</g,  "&lt;")
            .replace(/>/g,  "&gt;")
            .replace(/"/g,  "&quot;")
            .replace(/'/g,  "&#x27;")
            .replace(/\//g, "&#x2F;")
    }
    return val
}

const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== "object") return obj
    for (const key of Object.keys(obj)) {
        if (key.startsWith("$")) {
            delete obj[key]
            continue
        }
        if (typeof obj[key] === "object" && obj[key] !== null) {
            sanitizeObject(obj[key])
        } else {
            obj[key] = sanitizeValue(obj[key])
        }
    }
    return obj
}

app.use((req, _res, next) => {
    if (req.body)   sanitizeObject(req.body)
    if (req.params) sanitizeObject(req.params)
    next()
})
// ──────────────────────────────────────────────────────────────

const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: "Too many requests - 15 min baad try karo" }
})
app.use("/api", globalLimiter)

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { success: false, message: "Too many attempts - 15 min baad try karo" }
})
app.use("/api/v1/users/login",           authLimiter)
app.use("/api/v1/users/register",        authLimiter)
app.use("/api/v1/users/forgot-password", authLimiter)

import userRouter     from "./routes/user.route.js"
import bookRouter     from "./routes/book.route.js"
import categoryRouter from "./routes/category.route.js"
import cartRouter     from "./routes/cart.route.js"
import orderRouter    from "./routes/order.route.js"
import couponRouter   from "./routes/coupon.route.js"
import reviewRouter   from "./routes/review.route.js"
import wishlistRouter from "./routes/wishlist.route.js"
import adminRouter    from "./routes/admin.route.js"

app.use("/api/v1/users",      userRouter)
app.use("/api/v1/books",      bookRouter)
app.use("/api/v1/categories", categoryRouter)
app.use("/api/v1/cart",       cartRouter)
app.use("/api/v1/orders",     orderRouter)
app.use("/api/v1/coupons",    couponRouter)
app.use("/api/v1/reviews",    reviewRouter)
app.use("/api/v1/wishlist",   wishlistRouter)
app.use("/api/v1/admin",      adminRouter)

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500
    const message    = err.message    || "Something went wrong"
    return res.status(statusCode).json({
        success: false,
        message,
        errors: err.errors || [],
        stack:  process.env.NODE_ENV === "development" ? err.stack : undefined
    })
})

export default app