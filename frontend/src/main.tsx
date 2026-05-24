// src/main.tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { Provider } from "react-redux"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "react-hot-toast"
import { HelmetProvider } from "react-helmet-async"
import { store } from "./store/store"
import App from "./App"
import "./index.css"
import Navbar from "./components/common/Navbar"
import Footer from "./components/common/Footer"

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry:     1,
            staleTime: 5 * 60 * 1000
        }
    }
})

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider store={store}>
            <QueryClientProvider client={queryClient}>
                <HelmetProvider>
                    <BrowserRouter>
                        <Navbar/>
                        <App />
                        <Footer/>
                        <Toaster position="top-right" />
                    </BrowserRouter>
                </HelmetProvider>
            </QueryClientProvider>
        </Provider>
    </StrictMode>
)