
import React, { useRef, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { CardCategory } from '../types';

interface ArchiveSelectionViewProps {
  onSelectCategory: (category: CardCategory) => void;
  initialScrollTop?: number;
  onScrollUpdate?: (scrollTop: number) => void;
}

const ArchiveSelectionView: React.FC<ArchiveSelectionViewProps> = ({ 
  onSelectCategory,
  initialScrollTop = 0,
  onScrollUpdate
}) => {
  const cardCategories = [
    { id: CardCategory.ORIGINE, label: 'Razza' },
    { id: CardCategory.COMUNITA, label: 'Background' },
    { id: CardCategory.CLASSI, label: 'Classi' },
    { id: CardCategory.SOTTOCLASSI, label: 'Sottoclassi' }
  ];

  const equipmentCategories = [
    { id: CardCategory.ARMI_PRIMARIE, label: 'Armi Primarie' },
    { id: CardCategory.ARMI_SECONDARIE, label: 'Armi Secondarie' },
    { id: CardCategory.ARMATURE_LIST, label: 'Armature' },
    { id: CardCategory.OGGETTI, label: 'Oggetti' }
  ];

  const scrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startY = useRef(0);
  const scrollTop = useRef(0);
  const hasMoved = useRef(false);

  // Ripristina lo scroll al caricamento del componente
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = initialScrollTop;
    }
  }, []); // Run once on mount

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDown.current = true;
    hasMoved.current = false;
    startY.current = e.pageY - scrollRef.current.offsetTop;
    scrollTop.current = scrollRef.current.scrollTop;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !scrollRef.current) return;
    const y = e.pageY - scrollRef.current.offsetTop;
    const walk = (y - startY.current) * 1.8;
    if (Math.abs(walk) > 5) hasMoved.current = true;
    
    const newScroll = scrollTop.current - walk;
    scrollRef.current.scrollTop = newScroll;
    
    // Aggiorna lo stato nel padre
    if (onScrollUpdate) {
      onScrollUpdate(newScroll);
    }
  };

  const onMouseUp = () => {
    isDown.current = false;
  };

  // Gestione dello scroll nativo (es. rotella del mouse o swipe touch)
  const handleNativeScroll = () => {
    if (scrollRef.current && onScrollUpdate) {
      onScrollUpdate(scrollRef.current.scrollTop);
    }
  };

  const handleSelect = (category: CardCategory) => {
    if (!hasMoved.current) {
      onSelectCategory(category);
    }
  };

  return (
    <div 
      ref={scrollRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onScroll={handleNativeScroll}
      className={`w-full h-full flex flex-col items-center justify-around px-6 py-8 overflow-y-auto scrollbar-hide select-none overscroll-contain touch-pan-y
        ${isDown.current ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ touchAction: 'pan-y' }}
    >
      {/* SEZIONE 1: GRIMORIO */}
      <div className="w-full max-w-md space-y-4 shrink-0">
        <div className="text-center pointer-events-none mb-2">
          <h2 className="font-cinzel text-xs font-bold text-white/30 tracking-[0.4em] uppercase">Compendio</h2>
          <h3 className="font-cinzel text-2xl font-bold text-gray-100 tracking-wider">ARCHIVIO MAZZI <span className="text-yellow-600">GRIMORIO</span></h3>
        </div>
        <div className="flex flex-col gap-3">
          {cardCategories.map((cat, index) => (
            <motion.div 
              key={cat.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleSelect(cat.id)}
              className="group relative w-full h-16 rounded-xl border-2 border-white/10 hover:border-white/30 bg-white/5 hover:bg-white/10 transition-all cursor-pointer flex items-center justify-between px-6 overflow-hidden shadow-lg active:scale-[0.98]"
            >
              <span className="font-cinzel text-gray-200 group-hover:text-white transition-colors uppercase tracking-wider text-base font-bold">{cat.label}</span>
              <div className="text-white/10 group-hover:text-white group-hover:translate-x-1 transition-all duration-300"><ChevronRight size={20} /></div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* SEZIONE 2: ARMERIA */}
      <div className="w-full max-w-md space-y-4 pt-4 border-t border-white/5 shrink-0">
        <div className="text-center pointer-events-none mb-2">
          <h2 className="font-cinzel text-xs font-bold text-white/30 tracking-[0.4em] uppercase">Inventario</h2>
          <h3 className="font-cinzel text-2xl font-bold text-gray-100 tracking-wider">ARMERIA & <span className="text-yellow-600">EQUIPAGGIAMENTI</span></h3>
        </div>
        <div className="flex flex-col gap-3">
          {equipmentCategories.map((cat, index) => (
            <motion.div 
              key={cat.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleSelect(cat.id)}
              className="group relative w-full h-16 rounded-xl border-2 border-white/10 hover:border-white/30 bg-white/5 hover:bg-white/10 transition-all cursor-pointer flex items-center justify-between px-6 overflow-hidden shadow-lg active:scale-[0.98]"
            >
              <span className="font-cinzel text-gray-200 group-hover:text-white transition-colors uppercase tracking-wider text-base font-bold">{cat.label}</span>
              <div className="text-white/10 group-hover:text-white group-hover:translate-x-1 transition-all duration-300"><ChevronRight size={20} /></div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ArchiveSelectionView;
