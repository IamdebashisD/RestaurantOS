import axios from "axios"

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:9000/api/v1"

export const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
})


let isRefreshing = false
let failedQueue = []

const processQueue = (error) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error)
        } else {
            prom.resolve()
        }
    })
    failedQueue = []
}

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

        // Background Access Token refresh on 401 Unauthorized
        const isAuthEndpoint =
            config?.url?.includes("/auth/signin") ||
            config?.url?.includes("/auth/signup") ||
            config?.url?.includes("/auth/refresh")

        if (error.response?.status === 401 && config && !config._isRetry && !isAuthEndpoint) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({resolve, reject})
                })
                .then(() => api(config))
                .catch((err) => Promise.reject(err))
            }

            config._isRetry = true
            isRefreshing = true

            try {
                await axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true })
                processQueue(null)
                return api(config)
            } catch (refreshError) {
                processQueue(refreshError)
                return Promise.reject(refreshError)
            } finally {
                isRefreshing = false
            }
        }

        return Promise.reject(error)
    } 
)
