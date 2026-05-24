import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import type { User } from "../../types"

interface AuthState {
    user:      User | null
    token:     string | null
    isLoggedIn: boolean
}

const initialState: AuthState = {
    user:      null,
    token:     localStorage.getItem("accessToken") || null,
    isLoggedIn: !!localStorage.getItem("accessToken")
}

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{ user: User; token: string }>
        ) => {
            state.user       = action.payload.user
            state.token      = action.payload.token
            state.isLoggedIn = true
            localStorage.setItem("accessToken", action.payload.token)
        },
        logout: (state) => {
            state.user       = null
            state.token      = null
            state.isLoggedIn = false
            localStorage.removeItem("accessToken")
        }
    }
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer