import { useState, useEffect } from 'react';
import bannerLogo from '../../assets/bannerlogo.PNG';

const LoadingScreen = ({ onFinished }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onFinished, 500); // Wait for fade out animation
        }, 2500); // Show for 2.5 seconds

        return () => clearTimeout(timer);
    }, [onFinished]);

    return (
        <div className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#0F172A] transition-opacity duration-500 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
            {/* Glossy background effects */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 blur-[150px] rounded-full -mr-64 -mt-64 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full -ml-64 -mb-64 animate-pulse"></div>

            <div className="relative text-center">
                <div className="relative group">
                    {/* Animated ring behind logo */}
                    <div className="absolute inset-0 bg-indigo-600/20 blur-2xl rounded-full scale-150 animate-pulse"></div>

                    <img
                        src={bannerLogo}
                        alt="Geo-Fenced Logo"
                        className="w-48 sm:w-64 h-auto object-contain relative z-10 animate-in zoom-in duration-1000 ease-out"
                    />
                </div>

                <div className="mt-12 flex flex-col items-center gap-3">
                    <div className="flex gap-1.5">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce"></div>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-10 left-0 right-0 text-center">
                <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-[0.5em] animate-in fade-in slide-in-from-bottom-4 duration-1000">
                    Initializing Admin Infrastructure
                </span>
            </div>
        </div>
    );
};

export default LoadingScreen;
