
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Sparkles, X } from 'lucide-react';
import { CardData, CardCategory, Feature } from '../types';
import { getImageUrl } from '../services/githubService';
import CardItem from './CardItem';

interface FullScreenModalProps {
  card: CardData | null;
  feature?: Feature | null;
  onClose: () => void;
}

const FullScreenModal: React.FC<FullScreenModalProps> = ({ card, feature, onClose }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startY = useRef(0);
  const scrollTop = useRef(0);

  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    if (!card) return;
    const handleResize = () => {
      const isMobileScreen = window.innerWidth < 768;
      const targetHeight = isMobileScreen ? 380 * 1.1 : 580 * 1.25;
      const margin = 50; 
      const availableHeight = window.innerHeight - margin;
      
      const targetWidth = isMobileScreen ? 280 * 1.1 : 400 * 1.25;
      const availableWidth = window.innerWidth - margin;

      let factor = 1;
      if (availableHeight < targetHeight) {
        factor = Math.min(factor, availableHeight / targetHeight);
      }
      if (availableWidth < targetWidth) {
        factor = Math.min(factor, availableWidth / targetWidth);
      }
      setZoomScale(Math.max(0.4, factor));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [card]);

  if (!card) return null;
  const isClassCard = card.type === CardCategory.CLASSI;

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDown.current = true;
    startY.current = e.pageY - scrollRef.current.offsetTop;
    scrollTop.current = scrollRef.current.scrollTop;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !scrollRef.current) return;
    const y = e.pageY - scrollRef.current.offsetTop;
    const walk = (y - startY.current) * 1.5;
    scrollRef.current.scrollTop = scrollTop.current - walk;
  };

  const onMouseUp = () => {
    isDown.current = false;
  };

  const renderFeatureZoom = (f: Feature) => {
    const isHope = f.cost !== undefined;
    
    return (
      <div 
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        className={`w-[95vw] md:w-[800px] max-h-[90vh] bg-[#0d0d0d] border-2 ${isHope ? 'border-pink-900/50' : 'border-yellow-700/50'} rounded-[3rem] p-8 md:p-16 relative shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-y-auto scrollbar-hide cursor-default pointer-events-auto select-none
          ${isDown.current ? 'cursor-grabbing' : 'cursor-default'}`}
        style={{ touchAction: 'pan-y' }}
      >
        <button onClick={onClose} className="absolute top-8 right-8 p-3 bg-white/5 rounded-full text-white/50 hover:text-white transition-all z-20">
          <X size={24} />
        </button>

        <div className={`absolute top-0 right-0 w-64 h-64 blur-[100px] opacity-10 rounded-full ${isHope ? 'bg-pink-600' : 'bg-yellow-600'}`} />
        
        <div className="flex flex-col items-center text-center space-y-10 relative z-10">
          <div className="flex items-center gap-3">
             <div className={`h-px w-8 ${isHope ? 'bg-pink-900/50' : 'bg-yellow-900/50'}`} />
             <span className="text-white/20 font-cinzel text-[10px] uppercase tracking-[0.4em] font-bold">{card.name}</span>
             <div className={`h-px w-8 ${isHope ? 'bg-pink-900/50' : 'bg-yellow-900/50'}`} />
          </div>

          <div className="space-y-4">
             <h2 className={`${isHope ? 'text-pink-400' : 'text-yellow-600'} font-cinzel text-4xl md:text-6xl font-bold tracking-tight leading-tight`}>
               {f.name}
             </h2>
             {isHope && (
               <div className="inline-block px-5 py-2 bg-pink-900/20 border border-pink-500/30 rounded-full">
                 <span className="text-pink-400 font-cinzel text-xs font-bold tracking-[0.2em] uppercase">Costo: {f.cost} Speranza</span>
               </div>
             )}
          </div>

          <div className={`w-16 h-1 ${isHope ? 'bg-pink-600/30' : 'bg-yellow-600/30'} rounded-full`} />

          <p className="text-gray-300 font-light leading-relaxed text-xl md:text-3xl font-sans italic opacity-95 text-center max-w-2xl">
            {f.description}
          </p>

          <div className="pt-10 opacity-10">
            {isHope ? <Sparkles size={80} className="text-pink-500" /> : <Shield size={80} className="text-yellow-600" />}
          </div>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl cursor-pointer" 
        onClick={onClose}
      >
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          exit={{ scale: 0.9, opacity: 0 }} 
          className="relative z-10 flex items-center justify-center p-4 w-full h-full pointer-events-none"
        >
          {feature ? (
            renderFeatureZoom(feature)
          ) : isClassCard ? (
            <div className="relative pointer-events-auto flex items-center justify-center w-[280px] h-[380px] md:w-[400px] md:h-[580px]" onClick={onClose}>
               <div className="absolute w-[280px] h-[380px] md:w-[400px] md:h-[580px] scale-110 md:scale-125 transition-transform" onClick={onClose}>
                 <CardItem card={card} position="center" hideLevelBadge={true} staticMode={true} scaleMultiplier={zoomScale} />
               </div>
            </div>
          ) : (
            <div className="shadow-2xl rounded-3xl overflow-hidden border-2 border-yellow-700/50 bg-[#0a0a0a] flex items-center justify-center pointer-events-auto" onClick={onClose}>
              <img 
                src={getImageUrl(card.imageFilename)} 
                alt={card.name} 
                className="block w-auto h-auto max-w-[90vw] max-h-[90vh] object-contain select-none pointer-events-none" 
                onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x600?text=Immagine+Perduta')}
              />
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FullScreenModal;
