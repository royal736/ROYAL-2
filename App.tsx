/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { generateStyledImage } from './services/geminiService';
import StyleCard from './components/PolaroidCard'; // Renamed component, not file
import { createAlbumPage } from './lib/albumUtils';
import Footer from './components/Footer';

const LOCATIONS = [
    {
        location: 'Paris',
        prompt: `A photorealistic image of the person from the photo wearing a classic black tuxedo, posing confidently in front of the Eiffel Tower in Paris. The image should be a mid-shot, with professional, cinematic lighting that highlights both the suit and the iconic backdrop. The person should have a charismatic expression and be captured in a natural gesture, like adjusting a cufflink. The image should be in a 3:4 portrait aspect ratio and have a sharp, polished 4K quality, suitable for a fashion campaign.`
    },
    {
        location: 'New York',
        prompt: `A photorealistic, full-body shot of the person from the photo in a stylish navy business suit, walking through Times Square, New York. The composition should be dynamic, capturing the energy of the city with its bright billboards. The person should look ambitious, perhaps holding a briefcase. The image should have a sharp, modern feel, in a 3:4 portrait aspect ratio and 4K quality, suitable for a luxury lifestyle promotion.`
    },
    {
        location: 'London',
        prompt: `A photorealistic image of the person from the photo wearing a slim-fit modern suit in charcoal grey, posing near Big Ben in London on a slightly overcast day. The mood should be sophisticated and timeless. The person could be checking their watch with a relaxed expression. This should be a mid-shot, composed with professional lighting, in a 3:4 portrait aspect ratio and 4K quality.`
    },
    {
        location: 'Dubai',
        prompt: `A photorealistic image of the person from the photo in a light linen summer suit, standing with the Burj Khalifa in Dubai in the background during golden hour. The person should look relaxed and joyful. The shot should be full-body to capture the flowing fabric of the suit. The lighting should be warm and cinematic. The final image must be in a 3:4 portrait aspect ratio and sharp 4K quality.`
    },
    {
        location: 'Tokyo',
        prompt: `A photorealistic image of the person from the photo wearing a bold, designer suit on a vibrant, street in Tokyo at night. The person should look confident and stylish, posing with hands in pockets. This should be a mid-shot that captures the street's atmosphere. The image needs to be sharp, polished, and cinematic, in a 3:4 portrait aspect ratio and 4K quality.`
    },
    {
        location: 'Rome',
        prompt: `A photorealistic image of the person from the photo in a tailored beige suit, posing thoughtfully near the Colosseum in Rome. The lighting should feel like a warm afternoon, creating soft shadows. The person should have a relaxed, charismatic expression. This full-body shot should be composed beautifully to feature both the person and the historic landmark, in a 3:4 portrait aspect ratio and 4K quality.`
    },
];

// FIX: Corrected the ImageStatus type to be a valid TypeScript union type.
type ImageStatus = 'pending' | 'done' | 'error';
interface GeneratedImage {
    status: ImageStatus;
    url?: string;
    error?: string;
    prompt: string;
}

const primaryButtonClasses = "font-inter font-semibold text-lg text-center text-white bg-blue-600 py-3 px-8 rounded-md transform transition-transform duration-200 hover:scale-105 hover:bg-blue-500 shadow-lg";
const secondaryButtonClasses = "font-inter font-semibold text-lg text-center text-blue-400 bg-transparent border-2 border-blue-400 py-3 px-8 rounded-md transform transition-transform duration-200 hover:scale-105 hover:bg-blue-400/10";

function App() {
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<Record<string, GeneratedImage>>({});
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [appState, setAppState] = useState<'idle' | 'image-uploaded' | 'generating' | 'results-shown'>('idle');

    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedImage(reader.result as string);
                setAppState('image-uploaded');
                setGeneratedImages({}); // Clear previous results
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerateClick = async () => {
        if (!uploadedImage) return;

        setAppState('generating');
        
        const initialImages: Record<string, GeneratedImage> = {};
        LOCATIONS.forEach(loc => {
            initialImages[loc.location] = { status: 'pending', prompt: loc.prompt };
        });
        setGeneratedImages(initialImages);

        const concurrencyLimit = 2;
        const locationsQueue = [...LOCATIONS];

        const processLocation = async (loc: { location: string, prompt: string }) => {
            try {
                const resultUrl = await generateStyledImage(uploadedImage, loc.prompt);
                setGeneratedImages(prev => ({
                    ...prev,
                    [loc.location]: { ...prev[loc.location], status: 'done', url: resultUrl },
                }));
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
                setGeneratedImages(prev => ({
                    ...prev,
                    [loc.location]: { ...prev[loc.location], status: 'error', error: errorMessage },
                }));
                console.error(`Failed to generate image for ${loc.location}:`, err);
            }
        };

        const workers = Array(concurrencyLimit).fill(null).map(async () => {
            while (locationsQueue.length > 0) {
                const loc = locationsQueue.shift();
                if (loc) {
                    await processLocation(loc);
                }
            }
        });

        await Promise.all(workers);

        setAppState('results-shown');
    };

    const handleRegenerateLocation = async (location: string) => {
        if (!uploadedImage || !generatedImages[location]) return;
        if (generatedImages[location]?.status === 'pending') return;
        
        console.log(`Regenerating image for ${location}...`);
        
        setGeneratedImages(prev => ({
            ...prev,
            [location]: { ...prev[location], status: 'pending' },
        }));

        try {
            const prompt = generatedImages[location].prompt;
            const resultUrl = await generateStyledImage(uploadedImage, prompt);
            setGeneratedImages(prev => ({
                ...prev,
                [location]: { ...prev[location], status: 'done', url: resultUrl },
            }));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setGeneratedImages(prev => ({
                ...prev,
                [location]: { ...prev[location], status: 'error', error: errorMessage },
            }));
            console.error(`Failed to regenerate image for ${location}:`, err);
        }
    };
    
    const handleReset = () => {
        setUploadedImage(null);
        setGeneratedImages({});
        setAppState('idle');
    };

    const handleDownloadIndividualImage = (location: string) => {
        const image = generatedImages[location];
        if (image?.status === 'done' && image.url) {
            const link = document.createElement('a');
            link.href = image.url;
            link.download = `global-threads-${location}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleDownloadAlbum = async () => {
        setIsDownloading(true);
        try {
            // FIX: Explicitly type callback parameters to resolve TypeScript inference errors.
            const imageData = Object.entries(generatedImages)
                .filter(([, image]: [string, GeneratedImage]) => image.status === 'done' && image.url)
                .reduce((acc, [location, image]: [string, GeneratedImage]) => {
                    acc[location] = image.url!;
                    return acc;
                }, {} as Record<string, string>);

            if (Object.keys(imageData).length < LOCATIONS.length) {
                alert("Please wait for all images to finish generating before downloading the album.");
                return;
            }

            const albumDataUrl = await createAlbumPage(imageData);

            const link = document.createElement('a');
            link.href = albumDataUrl;
            link.download = 'global-threads-album.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (error) {
            console.error("Failed to create or download album:", error);
            alert("Sorry, there was an error creating your album. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };
    
    // FIX: Explicitly type the `img` parameter to resolve TypeScript inference errors.
    const allDone = Object.values(generatedImages).every((img: GeneratedImage) => img.status === 'done' || img.status === 'error');

    return (
        <main className="bg-neutral-900 text-neutral-200 min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 pb-32 sm:pb-24 relative">
            <div className="z-10 flex flex-col items-center justify-center w-full h-full flex-1 min-h-0">
                <header className="text-center mb-10">
                    <h1 className="text-5xl sm:text-6xl md:text-8xl font-playfair font-bold text-neutral-100">GLOBAL THREADS</h1>
                    <p className="font-inter text-neutral-400 mt-2 text-base sm:text-lg font-light tracking-wider">by abhimanyu malik</p>
                </header>

                {appState === 'idle' && (
                     <motion.div
                         initial={{ opacity: 0, scale: 0.8 }}
                         animate={{ opacity: 1, scale: 1 }}
                         transition={{ duration: 0.8, type: 'spring' }}
                         className="flex flex-col items-center"
                    >
                        <label htmlFor="file-upload" className="cursor-pointer group transform hover:scale-105 transition-transform duration-300">
                             <StyleCard 
                                 caption="Upload a Portrait"
                                 status="done"
                             />
                        </label>
                        <input id="file-upload" type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleImageUpload} />
                        <p className="mt-8 font-inter text-neutral-400 text-center max-w-xs text-base sm:text-lg">
                            Click the card to upload your photo and begin your world tour.
                        </p>
                    </motion.div>
                )}

                {appState === 'image-uploaded' && uploadedImage && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center gap-6"
                    >
                         <StyleCard 
                            imageUrl={uploadedImage} 
                            caption="Your Portrait" 
                            status="done"
                         />
                         <div className="flex flex-col sm:flex-row items-center gap-4 mt-4">
                            <button onClick={handleReset} className={secondaryButtonClasses}>
                                Change Photo
                            </button>
                            <button onClick={handleGenerateClick} className={primaryButtonClasses}>
                                Generate Styles
                            </button>
                         </div>
                    </motion.div>
                )}

                {(appState === 'generating' || appState === 'results-shown') && (
                     <>
                        <div className="w-full max-w-6xl flex-1 mt-4 p-4">
                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                {LOCATIONS.map(({ location }, index) => (
                                     <motion.div
                                        key={location}
                                        initial={{ opacity: 0, y: 50 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                     >
                                        <StyleCard
                                            caption={location}
                                            status={generatedImages[location]?.status || 'pending'}
                                            imageUrl={generatedImages[location]?.url}
                                            error={generatedImages[location]?.error}
                                            onRegenerate={handleRegenerateLocation}
                                            onDownload={handleDownloadIndividualImage}
                                        />
                                     </motion.div>
                                ))}
                            </div>
                        </div>
                         <div className="h-20 mt-4 flex items-center justify-center">
                            {allDone && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="flex flex-col sm:flex-row items-center gap-4"
                                >
                                    <button 
                                        onClick={handleDownloadAlbum} 
                                        disabled={isDownloading} 
                                        className={`${primaryButtonClasses} disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        {isDownloading ? 'Creating Album...' : 'Download Album'}
                                    </button>
                                    <button onClick={handleReset} className={secondaryButtonClasses}>
                                        Start Over
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </>
                )}
            </div>
            <Footer />
        </main>
    );
}

export default App;