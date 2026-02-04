import { useEffect, useState, useMemo } from 'react';

const BackgroundCollage = () => {
    const [images, setImages] = useState<string[]>([]);

    useEffect(() => {
        // Dynamically load images from the assets folder
        const loadImages = async () => {
            const glue = import.meta.glob('../assets/collage/*.{png,jpg,jpeg,webp,avif}', { eager: true });
            const loadedImages = Object.values(glue).map((module: any) => module.default);
            setImages(loadedImages);
        };

        loadImages();
    }, []);

    // Ensure we have enough images to fill the rows by repeating them only if not enough unique ones
    // To avoid performance issues if there are too many image nodes, we limit the repeat count
    const displayImages = useMemo(() => {
        if (images.length === 0) return [];

        // Create a larger set for seamless infinite scroll
        return [...images, ...images, ...images, ...images];
    }, [images]);

    if (images.length === 0) return null;

    return (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Dark overlay for readability */}
            <div className="absolute inset-0 z-10 bg-background/90 backdrop-blur-[2px]" />

            <div className="absolute inset-x-[-50%] inset-y-[-50%] w-[200%] h-[200%] flex flex-col justify-center gap-8 -rotate-22 scale-110 opacity-30">

                {/* Row 1 - Left to Right */}
                <div className="flex gap-8 animate-scroll-left min-w-max">
                    {displayImages.map((src, i) => (
                        <div key={`r1-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                    {/* Duplicate set for seamless loop */}
                    {displayImages.map((src, i) => (
                        <div key={`r1-dup-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>

                {/* Row 2 - Right to Left */}
                <div className="flex gap-8 animate-scroll-right min-w-max">
                    {displayImages.map((src, i) => (
                        <div key={`r2-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                    {displayImages.map((src, i) => (
                        <div key={`r2-dup-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>

                {/* Row 3 - Left to Right */}
                <div className="flex gap-8 animate-scroll-left min-w-max">
                    {displayImages.map((src, i) => (
                        <div key={`r3-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                    {displayImages.map((src, i) => (
                        <div key={`r3-dup-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>

                {/* Row 4 - Right to Left */}
                <div className="flex gap-8 animate-scroll-right min-w-max">
                    {displayImages.map((src, i) => (
                        <div key={`r4-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                    {displayImages.map((src, i) => (
                        <div key={`r4-dup-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
                {/* Row 5 - Right to Left */}
                <div className="flex gap-8 animate-scroll-left min-w-max">
                    {displayImages.map((src, i) => (
                        <div key={`r5-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                    {displayImages.map((src, i) => (
                        <div key={`r5-dup-${i}`} className="relative w-64 h-40 shrink-0 rounded-lg overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>

            </div>

            <style>{`
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes scroll-right {
           0% { transform: translateX(-50%); }
           100% { transform: translateX(0); }
        }
        .animate-scroll-left {
          animation: scroll-left 120s linear infinite;
        }
        .animate-scroll-right {
          animation: scroll-right 120s linear infinite;
        }
      `}</style>
        </div>
    );
};

export default BackgroundCollage;
