
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { CardCategory, CardData } from '../types';
import { fetchCardsByCategory } from '../services/githubService';
import EquipmentDetailCard from './EquipmentDetailCard';

interface EquipmentListViewProps {
  category: CardCategory;
  onBack: () => void;
}

const EquipmentListView: React.FC<EquipmentListViewProps> = ({ category, onBack }) => {
  const [items, setItems] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startY = useRef(0);
  const scrollTop = useRef(0);
  const hasMoved = useRef(false);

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
    scrollRef.current.scrollTop = scrollTop.current - walk;
  };

  const onMouseUp = () => {
    isDown.current = false;
    // Reset differito per permettere agli eventi di click di essere catturati correttamente
    setTimeout(() => {
      hasMoved.current = false;
    }, 50);
  };

  useEffect(() => {
    const loadItems = async () => {
      setLoading(true);
      try {
        const data = await fetchCardsByCategory(category);
        setItems(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    loadItems();
  }, [category]);

  const title = (() => {
    const catLower = category.toLowerCase();
    if (catLower.includes('primarie')) return 'ARMI PRIMARIE';
    if (catLower.includes('secondarie')) return 'ARMI SECONDARIE';
    if (catLower.includes('armature')) return 'ARMATURE';
    return 'EQUIPAGGIAMENTO';
  })();

  return (
    <div className="w-full h-full flex flex-col items-center overflow-hidden bg-[#0a0a0a]">
      <div className="w-full text-center z-10 shrink-0 pt-2 pb-1">
        <h3 className="text-white/40 font-cinzel text-[10px] uppercase tracking-[0.3em]">ARCHIVIO</h3>
        <h2 className="font-cinzel text-xl md:text-3xl font-bold text-gray-100 tracking-[0.1em] uppercase">{title}</h2>
      </div>

      <div 
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        className={`w-full max-w-5xl flex-grow overflow-y-auto scrollbar-hide pb-4 px-4 sm:px-6 select-none overscroll-contain touch-pan-y
          ${isDown.current ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ touchAction: 'pan-y' }}
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="animate-spin text-yellow-600" />
            <span className="text-[10px] font-cinzel text-white/20 uppercase tracking-widest">Apertura Casse...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key="items-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <EquipmentDetailCard key={item.id} item={item} isSelected={false} onSelect={() => {}} isDisabled={hasMoved.current} />
              ))}
              {items.length === 0 && (
                 <div className="text-center py-20 text-white/10 font-cinzel text-xs uppercase tracking-widest italic">Nessun oggetto trovato in questo rango</div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <div className="w-full flex flex-col items-center justify-center gap-2 px-6 z-10 shrink-0 pb-4 pt-2">
        <button onClick={onBack} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">Indietro</button>
      </div>
    </div>
  );
};

export default EquipmentListView;
