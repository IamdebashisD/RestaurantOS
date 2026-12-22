import axios from "axios"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:9000/api/v1",
    withCredentials: true,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
})

// Automatically retry once on transient network/startup connection resets
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config
        if (!error.response && config) {
            config._retryCount = config._retryCount || 0
            if (config._retryCount < 3) {
                config._retryCount += 1
                const delayMs = config._retryCount * 1500
                await new Promise((resolve) => setTimeout(resolve, delayMs))
                return api(config)
            }
        }

        return Promise.reject(error)
    } 
)
