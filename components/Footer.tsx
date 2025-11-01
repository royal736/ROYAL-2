/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const REMIX_IDEAS = [
    "to style different outfits.",
    "to create a professional headshot.",
    "to generate a travel lookbook.",
    "to design a custom magazine cover.",
    "to place yourself in different movie scenes.",
    "to create avatars for your social media.",
];

const Footer = () => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setIndex(prevIndex => (prevIndex + 1) % REMIX_IDEAS.length);
        }, 3500); // Change text every 3.5 seconds

        return () => clearInterval(intervalId);
    }, []);

    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-neutral-950/80 backdrop-blur-sm p-3 z-50 text-neutral-400 text-xs sm:text-sm border-t border-white/10 font-inter">
            <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center gap-2 sm:gap-4 px-4">
                {/* Left Side Info */}
                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-4 text-neutral-400">
                    <p>Powered by INFINITY GRAPHICS</p>
                    <span className="text-neutral-600 hidden sm:block" aria-hidden="true">|</span>
                    <p>
                        @ abhimanyu malik +91 9034680961
                    </p>
                </div>

                {/* Right Side Actions */}
                <div className="w-full sm:w-auto flex justify-center sm:justify-end items-center gap-4 sm:gap-6">
                    <div className="hidden lg:flex items-center gap-2 text-neutral-400 text-right min-w-0">
                        <span className="flex-shrink-0">Remix this app...</span>
                        <div className="relative w-64 h-5">
                            <AnimatePresence mode="wait">
                                <motion.span
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.4, ease: "easeInOut" }}
                                    className="absolute inset-0 font-semibold text-neutral-100 whitespace-nowrap text-left"
                                >
                                    {REMIX_IDEAS[index]}
                                </motion.span>
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4">
                        <a
                            href="https://aistudio.google.com/apps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-inter font-semibold text-sm text-center text-white bg-blue-600 py-2 px-3 rounded-md transform transition-transform duration-200 hover:scale-105 hover:bg-blue-500 shadow-md whitespace-nowrap"
                        >
                            Apps on AI Studio
                        </a>
                        <a
                            href="https://gemini.google.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-inter font-semibold text-sm text-center text-blue-400 bg-transparent border border-blue-400/50 py-2 px-3 rounded-md transform transition-transform duration-200 hover:scale-105 hover:bg-blue-400/10 whitespace-nowrap"
                        >
                            Chat with Gemini
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;