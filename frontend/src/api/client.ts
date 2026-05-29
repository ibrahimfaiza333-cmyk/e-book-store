import axios from "axios"
import type { InternalAxiosRequestConfig } from "axios"
import type { ApiResponse } from "../types"

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
})

api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem("accessToken")
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("accessToken")
            window.location.href = "/login"
        }
        return Promise.reject(error)
    }
)

/** Unwraps the standard `{ data: T }` envelope from API responses. */
export async function unwrapData<T>(
    request: Promise<{ data: ApiResponse<T> }>
): Promise<T> {
    const { data } = await request
    return data.data
}

export default api
