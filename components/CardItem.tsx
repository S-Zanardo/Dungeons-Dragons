
import React, { useRef } from 'react';
import { motion, Variants } from 'framer-motion';
import { CardData, CardCategory, Feature } from '../types';
import { getImageUrl } from '../services/githubService';
import { ImageOff } from 'lucide-react';

interface CardItemProps {
  card: CardData;
  position: 'left' | 'center' | 'right' | 'hidden';
  isMobile?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  onFeatureSelect?: (feature: Feature) => void;
  hideLevelBadge?: boolean;
  highlightActive?: boolean;
  staticMode?: boolean;
  scaleMultiplier?: number;
}

const CardItem: React.FC<CardItemProps> = ({ card, position, isMobile, onClick, onFeatureSelect, hideLevelBadge, highlightActive, staticMode, scaleMultiplier = 1 }) => {
  const isClassCard = card.type === CardCategory.CLASSI;
  const isCentered = position === 'center';
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startY = useRef(0);
  const scrollTop = useRef(0);
  const movedInside = useRef(false);

  const variants: Variants = {
    center: { x: '0%', scale: scaleMultiplier, zIndex: 30, opacity: 1, filter: 'none', rotateY: 0 },
    left: { x: isMobile ? `-${72 * scaleMultiplier}%` : `-${62 * scaleMultiplier}%`, scale: (isMobile ? 0.85 : 0.8) * scaleMultiplier, zIndex: 10, opacity: 0.4, filter: 'blur(6px)', rotateY: 20 },
    right: { x: isMobile ? `${72 * scaleMultiplier}%` : `${62 * scaleMultiplier}%`, scale: (isMobile ? 0.85 : 0.8) * scaleMultiplier, zIndex: 10, opacity: 0.4, filter: 'blur(6px)', rotateY: -20 },
    hidden: { x: '0%', scale: 0.5 * scaleMultiplier, zIndex: 0, opacity: 0, filter: 'blur(10px)' }
  };

  const formatText = (text: string | undefined) => {
    if (!text) return null;
    // Logica di parsing grassetto: Keyword seguita da due punti
    const parts = text.split(':');
    if (parts.length > 1) {
      return (
        <span>
          <strong className="font-black text-inherit">{parts[0]}:</strong>
          {parts.slice(1).join(':')}
        </span>
      );
    }
    return text;
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!isClassCard || !scrollRef.current) return;
    isDown.current = true;
    movedInside.current = false;
    startY.current = e.pageY - scrollRef.current.offsetTop;
    scrollTop.current = scrollRef.current.scrollTop;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !scrollRef.current) return;
    const y = e.pageY - scrollRef.current.offsetTop;
    const walk = (y - startY.current) * 1.5; 
    if (Math.abs(walk) > 5) {
      movedInside.current = true;
    }
    scrollRef.current.scrollTop = scrollTop.current - walk;
  };

  const onMouseUp = () => {
    isDown.current = false;
  };

  const handleFeatureClick = (e: React.MouseEvent, feature: Feature) => {
    if (isCentered && onFeatureSelect && !movedInside.current) {
      e.stopPropagation();
      onFeatureSelect(feature);
    }
  };

  const renderClassContent = () => (
    <div className="w-full h-full flex flex-col bg-[#0a0a0a] rounded-xl relative overflow-hidden p-1 shadow-inner">
      <div 
        ref={scrollRef}
        className="flex-grow flex flex-col space-y-6 overflow-y-auto scrollbar-hide text-center px-7 py-4 z-10 overscroll-contain bg-[#0a0a0a] text-white cursor-default"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <div className="flex flex-col items-center pt-2">
          <h2 className="font-cinzel text-4xl md:text-5xl font-black text-white uppercase tracking-tighter leading-none mb-1 text-center">
            {card.name}
          </h2>
          <div className="w-full text-center z-20 my-1 pb-2">
            <div className="text-[12px] sm:text-[13px] uppercase tracking-[0.3em] font-black text-yellow-600/90 leading-relaxed truncate px-1">
              {card.domainsDisplay || 'DOMINI'}
            </div>
          </div>
        </div>

        <div className="space-y-3 pointer-events-none mt-4 mb-2">
           <p className="text-white text-[13px] md:text-[14px] leading-relaxed italic font-light text-center px-2">
             {formatText(card.description || `Classe ${card.name}.`)}
           </p>
        </div>

        <div className="w-full h-px" />

        {card.classFeatures.map((f, i) => (
          <div 
            key={i} 
            className="text-center space-y-3"
          >
            <div className="w-full flex items-center justify-center gap-2 md:gap-3">
              <div className="h-[1.5px] flex-1 bg-gradient-to-l from-yellow-600 via-yellow-600/80 to-transparent" />
              <span className="font-cinzel text-xs md:text-sm font-black uppercase tracking-[0.25em] text-white leading-tight mb-[-2px] text-center max-w-[150px] md:max-w-[200px] break-words shrink-0">{f.name}</span>
              <div className="h-[1.5px] flex-1 bg-gradient-to-r from-yellow-600 via-yellow-600/80 to-transparent" />
            </div>
            <p className="text-white text-xs md:text-[13px] leading-relaxed font-light px-2 text-center">{formatText(f.description)}</p>
          </div>
        ))}

        {card.hopeFeature && (
          <div 
            className="text-center space-y-3 mt-4"
          >
            <div className="w-full flex items-center justify-center gap-2 md:gap-3">
              <div className="h-[1.5px] flex-1 bg-gradient-to-l from-yellow-600 via-yellow-600/80 to-transparent" />
              <span className="font-cinzel text-xs md:text-sm font-black uppercase tracking-[0.25em] text-white leading-tight mb-[-2px] text-center max-w-[150px] md:max-w-[200px] break-words shrink-0">{card.hopeFeature.name}</span>
              <div className="h-[1.5px] flex-1 bg-gradient-to-r from-yellow-600 via-yellow-600/80 to-transparent" />
            </div>
            <div className="w-full flex justify-center">
              <p className="text-yellow-600/90 font-black text-[9px] uppercase tracking-widest text-center">
                costo {card.hopeFeature.cost} punti Speranza
              </p>
            </div>
            <p className="text-white font-light text-xs md:text-[13px] leading-relaxed italic px-2 text-center">{formatText(card.hopeFeature.description)}</p>
          </div>
        )}

        <div className="h-12" />
      </div>
    </div>
  );

  // Badge Livello per le sottoclassi
  const showLevelBadge = card.type === CardCategory.SOTTOCLASSI && !hideLevelBadge;
  const levelText = card.level_unlock ? `LIVELLO ${card.level_unlock}` : (card.cardLevel ? `LIVELLO ${card.cardLevel}` : '');

  let wrapperClasses = 'rounded-lg border-white/5 bg-[#0a0a0a] p-1';
  if (isCentered) {
    wrapperClasses = `rounded-2xl bg-[#0a0a0a] p-1 ${highlightActive ? 'border-yellow-400 ring-[3px] ring-yellow-400/50 shadow-[0_0_30px_rgba(250,204,21,0.6)]' : 'border-white/20'}`;
  }
  if (isClassCard) {
    if (isCentered && highlightActive) {
      wrapperClasses = `rounded-2xl bg-[#0a0a0a] border-yellow-400 ring-[3px] ring-yellow-400/50 shadow-[0_0_30px_rgba(250,204,21,0.6)]`;
    } else if (isCentered) {
        wrapperClasses = `rounded-2xl bg-[#0a0a0a] border-yellow-600/60 ring-[3px] ring-yellow-600/20 shadow-[0_30px_60px_rgba(0,0,0,0.5)]`;
    } else {
      wrapperClasses = `rounded-lg bg-[#0a0a0a] border-yellow-600/60 ring-[3px] ring-yellow-600/20 shadow-[0_30px_60px_rgba(0,0,0,0.5)]`;
    }
  }

  const InnerContent = (
    <div className={`relative w-full h-full overflow-hidden shadow-2xl border transition-all ${wrapperClasses}`}>
      
      {showLevelBadge && levelText && (
        <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-black/60 backdrop-blur-md border border-yellow-600/30 rounded-full pointer-events-none shadow-xl">
          <span className="font-cinzel text-[10px] font-bold text-yellow-600 uppercase tracking-widest">{levelText}</span>
        </div>
      )}

      {isClassCard ? renderClassContent() : (
        <div className={`w-full h-full flex flex-col relative pointer-events-none overflow-hidden ${isCentered ? 'rounded-xl' : 'rounded-lg'}`}>
          <img 
            src={getImageUrl(card.imageFilename)} 
            alt={card.name} 
            className="w-full h-full object-contain" 
            onError={(e) => (e.currentTarget.style.display = 'none')} 
          />
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-900 -z-10">
            <ImageOff className="text-white/5" size={48} />
          </div>
        </div>
      )}
    </div>
  );

  if (staticMode) {
    return (
      <div 
        className="absolute w-[280px] h-[380px] md:w-[400px] md:h-[580px] cursor-pointer" 
        style={{ perspective: '1200px', userSelect: 'none', WebkitUserSelect: 'none', transform: `scale(${scaleMultiplier})` }} 
        onClick={(e) => { 
          if (!movedInside.current && onClick) {
            onClick(e as any); 
          }
        }}
      >
        {InnerContent}
      </div>
    );
  }

  return (
    <motion.div 
      initial={position} animate={position} variants={variants} 
      className="absolute w-[280px] h-[380px] md:w-[400px] md:h-[580px] cursor-pointer" 
      style={{ perspective: '1200px', userSelect: 'none', WebkitUserSelect: 'none' }} 
      onClick={(e) => { 
        if (!movedInside.current && onClick) {
          onClick(e as any); 
        }
      }}
    >
      {InnerContent}
    </motion.div>
  );
};

export default CardItem;
