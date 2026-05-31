import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import type { User } from "../../types"

interface AuthState {
    user:      User | null
    token:     string | null
    isLoggedIn: boolean
}

const initialState: AuthState = {
    user:       null,
    token:      null,
    isLoggedIn: false,
}

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{ user: User; token?: string | null }>
        ) => {
            state.user = action.payload.user
            if (action.payload.token !== undefined) {
                state.token = action.payload.token
            }
            state.isLoggedIn = true
        },
        logout: (state) => {
            state.user       = null
            state.token      = null
            state.isLoggedIn = false
        }
    }
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer