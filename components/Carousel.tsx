
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { CardData, Feature } from '../types';
import CardItem from './CardItem';

interface CarouselProps {
  cards: CardData[];
  onCardExpand: (card: CardData, feature?: Feature) => void;
  onCurrentChange?: (card: CardData) => void;
  enableLoop?: boolean;
  hideLevelBadge?: boolean;
  highlightActive?: boolean;
}

const Carousel: React.FC<CarouselProps> = ({ cards, onCardExpand, onCurrentChange, enableLoop = true, hideLevelBadge, highlightActive }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const isDragging = useRef(false);
  const dragDirection = useRef<'none' | 'horizontal' | 'vertical'>('none');
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerDimensions, setContainerDimensions] = useState({ width: 400, height: 600 });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerDimensions({ width: width || 400, height: height || 600 });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Compute scale multiplier based on actual available layout dimensions
  const scaleMultiplier = useMemo(() => {
    const targetCardHeight = isMobile ? 380 : 580;
    const targetCardWidth = isMobile ? 280 : 400;

    const maxAllowedHeight = containerDimensions.height - 30;
    const maxAllowedWidth = containerDimensions.width - 24;

    let multiplier = 1;

    if (maxAllowedHeight < targetCardHeight) {
      multiplier = Math.min(multiplier, maxAllowedHeight / targetCardHeight);
    }
    
    if (maxAllowedWidth < targetCardWidth) {
      multiplier = Math.min(multiplier, maxAllowedWidth / targetCardWidth);
    }

    return Math.max(0.4, multiplier);
  }, [containerDimensions, isMobile]);

  useEffect(() => {
    setCurrentIndex((prev) => {
      if (cards.length === 0) return 0;
      return prev >= cards.length ? cards.length - 1 : prev;
    });
  }, [cards.length]);

  useEffect(() => {
    if (cards.length > 0 && onCurrentChange) {
      onCurrentChange(cards[currentIndex]);
    }
  }, [currentIndex, cards, onCurrentChange]);

  const nextCard = useCallback(() => {
    setCurrentIndex((prev) => {
      if (!enableLoop && prev === cards.length - 1) return prev;
      return (prev + 1) % cards.length;
    });
  }, [cards.length, enableLoop]);

  const prevCard = useCallback(() => {
    setCurrentIndex((prev) => {
      if (!enableLoop && prev === 0) return prev;
      return (prev - 1 + cards.length) % cards.length;
    });
  }, [cards.length, enableLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prevCard();
      if (e.key === 'ArrowRight') nextCard();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextCard, prevCard]);

  if (cards.length === 0) return null;

  const getPosition = (index: number) => {
    if (index === currentIndex) return 'center';
    if (!enableLoop) {
      if (index === currentIndex - 1) return 'left';
      if (index === currentIndex + 1) return 'right';
      return 'hidden';
    }
    if (index === (currentIndex - 1 + cards.length) % cards.length) return 'left';
    if (index === (currentIndex + 1) % cards.length) return 'right';
    return 'hidden';
  };

  const handleCardClick = (index: number) => {
    // Se l'utente ha mosso il dito, non attiviamo lo zoom
    if (isDragging.current) return;
    
    const pos = getPosition(index);
    if (pos === 'center') {
      onCardExpand(cards[index]);
    } else if (pos === 'left') {
      prevCard();
    } else if (pos === 'right') {
      nextCard();
    }
  };

  const handlePanStart = () => {
    dragDirection.current = 'none';
  };

  const handlePan = (e: any, info: PanInfo) => {
    const dx = Math.abs(info.offset.x);
    const dy = Math.abs(info.offset.y);

    // Determiniamo la direzione del gesto se non ancora stabilita
    if (dragDirection.current === 'none') {
      if (dx > 5 || dy > 5) {
        dragDirection.current = dx > dy ? 'horizontal' : 'vertical';
      }
    }

    // Se il movimento è significativo, lo consideriamo un trascinamento (per bloccare il click)
    if (dx > 10 || dy > 10) {
      isDragging.current = true;
    }
  };

  const handlePanEnd = (e: any, info: PanInfo) => {
    // Agiamo sul carosello solo se il gesto era prevalentemente orizzontale
    if (dragDirection.current === 'horizontal') {
      const threshold = 50; 
      if (info.offset.x < -threshold) {
        nextCard();
      } else if (info.offset.x > threshold) {
        prevCard();
      }
    }
    
    // Reset dello stato
    setTimeout(() => {
      isDragging.current = false;
      dragDirection.current = 'none';
    }, 100);
  };

  return (
    <div ref={containerRef} className="relative flex flex-col items-center justify-center w-full h-full max-h-full overflow-hidden select-none">
      <motion.div 
        onPanStart={handlePanStart}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        className="relative w-full flex items-center justify-center h-full perspective-[1200px]"
        style={{ touchAction: 'pan-y' }}
      >
        {cards.map((card, index) => {
          const pos = getPosition(index);
          if (pos === 'hidden') return null;
          return (
            <CardItem
              key={card.id}
              card={card}
              position={pos}
              isMobile={isMobile}
              onClick={() => handleCardClick(index)}
              onFeatureSelect={(feature) => onCardExpand(card, feature)}
              hideLevelBadge={hideLevelBadge}
              highlightActive={highlightActive && index === currentIndex}
              scaleMultiplier={scaleMultiplier}
            />
          );
        })}
      </motion.div>
    </div>
  );
};

export default Carousel;
