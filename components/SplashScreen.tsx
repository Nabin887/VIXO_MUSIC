
import React, { useEffect, useState } from 'react';

const SplashScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onComplete, 500); // Wait for fade out
        }, 2500);
        return () => clearTimeout(timer);
    }, [onComplete]);

    if (!isVisible) return null;

    return (
        <div className={`fixed inset-0 z-[100] bg-[#010403] flex flex-col items-center justify-center transition-opacity duration-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
            <style>{`
                @keyframes vixo-glow {
                    0%, 100% { filter: drop-shadow(0 0 4px rgba(45, 255, 133, 0.24)); transform: translateY(0); }
                    50% { filter: drop-shadow(0 0 18px rgba(45, 255, 133, 0.72)); transform: translateY(-2px); }
                }
                @keyframes vixo-letter {
                    0%, 100% { transform: translateY(0) scale(1); color: #ffffff; }
                    40% { transform: translateY(-7px) scale(1.08); color: #43ff91; }
                }
                @keyframes vixo-mark-spin {
                    0% { transform: rotate(0deg) scale(1); }
                    50% { transform: rotate(180deg) scale(1.08); }
                    100% { transform: rotate(360deg) scale(1); }
                }
                .vixo-brand { animation: vixo-glow 2.8s ease-in-out infinite; }
                .vixo-brand-letter { animation: vixo-letter 1.8s ease-in-out infinite; display: inline-block; }
                .vixo-brand-letter:nth-child(2) { animation-delay: 120ms; }
                .vixo-brand-letter:nth-child(3) { animation-delay: 240ms; }
                .vixo-brand-letter:nth-child(4) { animation-delay: 360ms; }
                .vixo-mark { animation: vixo-mark-spin 6s linear infinite; }
            `}</style>
            <div className="relative mb-8">
                <div className="relative h-24 w-24 flex items-center justify-center">
                    <div className="vixo-mark absolute inset-0 rounded-[28px] border border-[#32ff8a]/70 bg-[#10351f] shadow-[0_0_44px_rgba(50,255,138,0.34)]"></div>
                    <div className="relative h-16 w-16 rounded-[20px] bg-[#28e978] flex items-center justify-center rotate-45">
                        <div className="h-10 w-10 border-l-[8px] border-b-[8px] border-[#02140a] -translate-y-1 -translate-x-1">
                            <span className="sr-only">VIXO</span>
                        </div>
                    </div>
                </div>
            </div>
            <h1 className="vixo-brand text-5xl font-black tracking-normal">
                <span className="vixo-brand-letter">V</span>
                <span className="vixo-brand-letter">I</span>
                <span className="vixo-brand-letter">X</span>
                <span className="vixo-brand-letter">O</span>
            </h1>
            <p className="text-[#82b894] text-sm uppercase tracking-[0.4em] mt-4 font-bold opacity-0 animate-in fade-in slide-in-from-bottom duration-1000 delay-500 fill-mode-forwards">Premium Audio</p>
        </div>
    );
};

export default SplashScreen;
