import React, { useState, useEffect } from 'react';
import { CutscenePanel } from '../game/StoryConfig';

interface CutsceneProps {
    panels: CutscenePanel[];
    onComplete: () => void;
}

const Cutscene: React.FC<CutsceneProps> = ({ panels, onComplete }) => {
    const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState('');
    const [isTyping, setIsTyping] = useState(true);

    const currentPanel = panels[currentPanelIndex];

    useEffect(() => {
        if (!currentPanel) return;

        setDisplayedText('');
        setIsTyping(true);

        let charIndex = 0;
        const typeInterval = setInterval(() => {
            if (charIndex < currentPanel.text.length) {
                setDisplayedText((prev) => prev + currentPanel.text.charAt(charIndex));
                charIndex++;
            } else {
                setIsTyping(false);
                clearInterval(typeInterval);
            }
        }, 30); // 30ms per char

        return () => clearInterval(typeInterval);
    }, [currentPanelIndex, currentPanel]);

    const handleNext = () => {
        if (isTyping) {
            // Skip typing
            setDisplayedText(currentPanel.text);
            setIsTyping(false);
        } else {
            // Next panel
            if (currentPanelIndex < panels.length - 1) {
                setCurrentPanelIndex((prev) => prev + 1);
            } else {
                onComplete();
            }
        }
    };

    if (!currentPanel) return null;

    const alignClass = currentPanel.align === 'right' ? 'justify-end text-right' : currentPanel.align === 'center' ? 'justify-center text-center' : 'justify-start text-left';
    
    // Manga-style rendering
    return (
        <div 
            className="absolute inset-0 z-50 bg-slate-900 bg-opacity-95 flex flex-col items-center justify-center p-8 cursor-pointer"
            onClick={handleNext}
        >
            <div className="w-full max-w-4xl border-4 border-white bg-black p-2 relative shadow-2xl overflow-hidden">
                {/* Panel Graphic Background */}
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #333 2px, transparent 2px)', backgroundSize: '10px 10px' }}></div>
                
                <div className={`flex w-full items-end ${currentPanel.align === 'right' ? 'flex-row-reverse' : 'flex-row'} p-8 min-h-[300px] relative z-10`}>
                    
                    {/* Portrait Placeholder based on type */}
                    {currentPanel.imageType && (
                        <div className={`w-32 h-32 md:w-48 md:h-48 border-4 border-white shrink-0 ${currentPanel.align === 'right' ? 'ml-8' : 'mr-8'} ${currentPanel.align === 'center' ? 'mx-auto' : ''} bg-slate-800 flex items-center justify-center`}>
                            {currentPanel.imageType === 'hero' && <div className="w-20 h-20 rounded-full bg-green-500 shadow-[0_0_20px_#2ecc71]"></div>}
                            {currentPanel.imageType === 'commander' && <div className="w-20 h-20 rounded-sm bg-blue-500 shadow-[0_0_20px_#3498db]"><div className="w-full h-1 bg-white mt-4"></div></div>}
                            {currentPanel.imageType === 'monster' && <div className="w-20 h-20 rotate-45 bg-red-600 shadow-[0_0_30px_#e74c3c]"></div>}
                            {currentPanel.imageType === 'alert' && <div className="text-red-500 text-6xl font-bold">!</div>}
                        </div>
                    )}

                    {/* Dialogue Box */}
                    <div className={`flex flex-col flex-grow ${currentPanel.align === 'center' ? 'items-center' : ''}`}>
                        {currentPanel.speaker && (
                            <div className="bg-white text-black font-bold uppercase tracking-widest px-4 py-2 text-sm md:text-xl inline-block mb-2 self-start" style={{ alignSelf: currentPanel.align === 'right' ? 'flex-end' : currentPanel.align === 'center' ? 'center' : 'flex-start' }}>
                                {currentPanel.speaker}
                            </div>
                        )}
                        <div className="bg-white text-black p-6 border-4 border-black text-lg md:text-2xl font-bold font-mono min-h-[120px] shadow-[8px_8px_0_0_rgba(255,255,255,0.3)]">
                            {displayedText}
                            {!isTyping && <span className="animate-pulse ml-2">▼</span>}
                        </div>
                    </div>
                </div>
            </div>
            
            <p className="text-white mt-8 text-sm opacity-50 uppercase tracking-widest animate-pulse">Click to Continue</p>
        </div>
    );
};

export default Cutscene;
