/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

type ImageStatus = 'pending' | 'done' | 'error';

interface StyleCardProps {
    imageUrl?: string;
    caption: string;
    status: ImageStatus;
    error?: string;
    onRegenerate?: (caption: string) => void;
    onDownload?: (caption: string) => void;
}

const LoadingSpinner = () => (
    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
        <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const ErrorDisplay = ({ error }: { error?: string }) => (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/50 p-4 text-center text-white">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm font-semibold">Generation Failed</p>
        <p className="text-xs mt-1 opacity-80">{error}</p>
    </div>
);

const Placeholder = ({ caption }: { caption: string }) => {
    const isUploadCard = caption === "Upload a Portrait";

    // The futuristic upload card
    if (isUploadCard) {
        return (
            <div className="futuristic-upload-bg flex flex-col items-center justify-center h-full p-4 relative overflow-hidden">
                {/* Corner Brackets for effect */}
                <div className="absolute top-2 left-2 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-cyan-400/50 group-hover:border-cyan-400 transition-colors duration-300"></div>
                <div className="absolute top-2 right-2 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-cyan-400/50 group-hover:border-cyan-400 transition-colors duration-300"></div>
                <div className="absolute bottom-2 left-2 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-cyan-400/50 group-hover:border-cyan-400 transition-colors duration-300"></div>
                <div className="absolute bottom-2 right-2 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-cyan-400/50 group-hover:border-cyan-400 transition-colors duration-300"></div>
                
                <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 sm:h-16 sm:w-16 mb-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                       <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l-3.75 3.75M12 9.75l3.75 3.75m-7.5 4.5V18a2.25 2.25 0 002.25 2.25h10.5A2.25 2.25 0 0019.5 18v-1.75" />
                    </svg>
                </motion.div>
                <span className="font-semibold text-base sm:text-lg uppercase tracking-widest text-cyan-400 text-shadow-cyan text-center">{caption}</span>
            </div>
        );
    }
    
    // Original placeholder for generated images
    return (
        <div className="flex flex-col items-center justify-center h-full text-neutral-400 group-hover:text-neutral-300 transition-colors duration-300 bg-neutral-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="font-semibold text-lg">{caption}</span>
        </div>
    );
};


const StyleCard: React.FC<StyleCardProps> = ({ imageUrl, caption, status, error, onRegenerate, onDownload }) => {
    const [isImageLoaded, setIsImageLoaded] = useState(false);

    useEffect(() => {
        if (status !== 'done' || !imageUrl) {
            setIsImageLoaded(false);
        }
    }, [imageUrl, status]);


    return (
        <div className="bg-neutral-800 group aspect-[3/4] w-full max-w-sm rounded-lg shadow-lg overflow-hidden relative font-inter">
            <AnimatePresence>
                {status === 'done' && imageUrl ? (
                     <motion.img
                        key={imageUrl}
                        src={imageUrl}
                        alt={caption}
                        onLoad={() => setIsImageLoaded(true)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isImageLoaded ? 1 : 0 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <Placeholder caption={caption} />
                )}
            </AnimatePresence>

            {/* Overlay for caption and controls */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex flex-col justify-end p-4">
                <h3 className="text-white text-xl sm:text-2xl font-playfair font-bold drop-shadow-md">{caption}</h3>
            </div>
            
            {/* Action buttons on hover/focus */}
            {status === 'done' && imageUrl && (
                <div className={cn(
                    "absolute top-3 right-3 z-10 flex flex-col gap-2 transition-opacity duration-300",
                    "sm:opacity-0 sm:group-hover:opacity-100", // Invisible on desktop unless hovered
                )}>
                    {onDownload && (
                        <button
                            onClick={() => onDownload(caption)}
                            className="p-2 bg-black/60 rounded-full text-white hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white"
                            aria-label={`Download image for ${caption}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                        </button>
                    )}
                    {onRegenerate && (
                        <button
                            onClick={() => onRegenerate(caption)}
                            className="p-2 bg-black/60 rounded-full text-white hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white"
                            aria-label={`Regenerate image for ${caption}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.899 2.186l-1.42.71a5.002 5.002 0 00-8.479-1.554H10a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm12 14a1 1 0 01-1-1v-2.101a7.002 7.002 0 01-11.899-2.186l1.42-.71a5.002 5.002 0 008.479 1.554H10a1 1 0 110-2h6a1 1 0 011 1v6a1 1 0 01-1 1z" clipRule="evenodd" />
                            </svg>
                        </button>
                    )}
                </div>
            )}


            <AnimatePresence>
                {status === 'pending' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><LoadingSpinner /></motion.div>}
                {status === 'error' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ErrorDisplay error={error} /></motion.div>}
            </AnimatePresence>
        </div>
    );
};

export default StyleCard;