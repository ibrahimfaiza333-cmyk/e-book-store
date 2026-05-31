import { createSlice } from "@reduxjs/toolkit"

const cartSlice = createSlice({
    name: "cart",
    initialState: {
        books: []
    },
    reducers: {
        clearCart: (state) => {
            state.books = []
        }
    }
})

export const { clearCart } = cartSlice.actions
export default cartSlice.reducer