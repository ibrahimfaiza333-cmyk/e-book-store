// src/main.tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { Provider } from "react-redux"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "react-hot-toast"
import { HelmetProvider } from "react-helmet-async"
import { store } from "./store/store"
import { setCredentials, logout } from "./store/slices/authSlice"
import { getCurrentUser } from "./api/auth.api"
import App from "./App"
import "./index.css"

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry:      1,
            staleTime:  5 * 60 * 1000,
            gcTime:     10 * 60 * 1000,
            refetchOnWindowFocus: false,
        }
    }
})

async function bootstrap() {
    try {
        const user = await getCurrentUser()
        store.dispatch(setCredentials({ user }))
    } catch {
        store.dispatch(logout())
    }

    createRoot(document.getElementById("root")!).render(
        <StrictMode>
            <Provider store={store}>
                <QueryClientProvider client={queryClient}>
                    <HelmetProvider>
                        <BrowserRouter>
                            <App />
                            <Toaster position="top-right" />
                        </BrowserRouter>
                    </HelmetProvider>
                </QueryClientProvider>
            </Provider>
        </StrictMode>
    )
}

bootstrap()