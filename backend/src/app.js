import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'

import rootRouter from './modules/routes.js'
import ApiError from './utils/api-error.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { env } from './config/env.js'


export function app() {
    const app = express()

    // Trust Render/cloud reverse proxy so secure HTTPS cookies work reliably
    app.set("trust proxy", 1)


    app.use(helmet())

    const allowedOrigins = (env.frontendUrl || "http://localhost:5173")
        .split(",")
        .map((origin) => origin.trim())

    // FIXED: Production-Grade CORS Integration Engine
    app.use(cors({
        origin: allowedOrigins,
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    }))
    app.use(express.json({ limit: "10kb" }))
    app.use(express.urlencoded({ extended: true }))
    app.use(cookieParser())
    app.use(morgan("dev"))

    app.get('/api/v1/health', (_req, res) => {
        return res.status(200).json({ 
            success: true, 
            message: 'API is healthy ✔', 
            uptime: process.uptime() 
        })
    })

    // 2. Standardized API Versioning Gateway Mounting
    app.use("/api/v1/", rootRouter)

    // 3. Fallback Route: Handle Unmatched 404 Route Requests
    app.all("*any", (req, res, next) => {
        next(ApiError.notFound(`Can't find ${req.originalUrl} on this server!`));
    });

    app.use(errorHandler)

    return app
}