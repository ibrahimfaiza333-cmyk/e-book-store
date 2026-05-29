// src/pages/Home.tsx
import { Helmet } from "react-helmet-async"
import HeroSection    from "../components/home/HeroSection"
import Features       from "../components/home/Features"
import FeaturedBooks  from "../components/home/FeaturedBooks"
import Categories     from "../components/home/categories"
import Bestsellers    from "../components/home/bestsellers"
import { APP_NAME, APP_TAGLINE } from "../utils/constants"

const Home = () => {
    return (
        <>
            <Helmet>
                <title>{APP_NAME} - {APP_TAGLINE}</title>
                <meta
                    name="description"
                    content="Best prices on IELTS, Novels, O-Level, A-Level books in Pakistan"
                />
            </Helmet>

            <div className="w-full">
                {/* Hero Carousel */}
                <HeroSection />

                {/* Features */}
                <Features />

                {/* Featured Books */}
                <FeaturedBooks />

                {/* Categories */}
                <Categories />

                {/* Bestsellers */}
                <Bestsellers />
            </div>
        </>
    )
}

export default Home