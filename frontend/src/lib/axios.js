import axios from "axios"

export const api = axios.create({
    baseURL: "http://localhost:9000/api/v1",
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
        if (!error.response && config && !config._retried) {
            config._retried = true
            await new Promise((resolve) => setTimeout(resolve, 1000))
            return api(config)
        }

        return Promise.reject(error)
    } 
)