import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import type { Cart } from "../../types"

interface CartState {
    items:       Cart["items"]
    totalItems:  number
    totalAmount: number
    deliveryCharges: number
    finalAmount: number
}

const initialState: CartState = {
    items:           [],
    totalItems:      0,
    totalAmount:     0,
    deliveryCharges: 200,
    finalAmount:     0
}

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        setCart: (state, action: PayloadAction<Cart>) => {
            state.items           = action.payload.items
            state.totalItems      = action.payload.totalItems
            state.totalAmount     = action.payload.totalAmount
            state.deliveryCharges = action.payload.deliveryCharges
            state.finalAmount     = action.payload.finalAmount
        },
        clearCart: (state) => {
            state.items           = []
            state.totalItems      = 0
            state.totalAmount     = 0
            state.deliveryCharges = 200
            state.finalAmount     = 0
        }
    }
})

export const { setCart, clearCart } = cartSlice.actions
export default cartSlice.reducer