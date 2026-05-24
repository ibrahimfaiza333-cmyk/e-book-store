import Autoplay from "embla-carousel-autoplay"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"


const HeroSection = () => {
  return (
    <div>
         <div className="w-full h-[50vh]">
      <Carousel
        className="w-full h-[50vh]"
        plugins={[
          Autoplay({
            delay: 3000,
            stopOnInteraction: false,
          }),
        ]}
      >
        <CarouselContent className="h-[50vh]">

          <CarouselItem className="h-screen">
            <div className="w-full h-[50vh] bg-red-500 flex items-center justify-center text-white text-4xl">
              Hero Slide 1
            </div>
          </CarouselItem>

          <CarouselItem className="h-screen">
            <div className="w-full h-[50vh] bg-blue-500 flex items-center justify-center text-white text-4xl">
              Hero Slide 2
            </div>
          </CarouselItem>

          <CarouselItem className="h-screen">
            <div className="w-full h-[50vh] bg-green-500 flex items-center justify-center text-white text-4xl">
              Hero Slide 3
            </div>
          </CarouselItem>

        </CarouselContent>
      </Carousel>
    </div>
      
    </div>
  )
}

export default HeroSection
