import React, { useRef, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CardData } from '../types';
import { ChevronRight, ArrowLeft } from 'lucide-react';

interface SubclassListViewProps {
  classCards: CardData[];
  onSelectSubclass: (id: string, name: string) => void;
  onBack: () => void;
  initialScrollTop?: number;
  onScrollUpdate?: (scrollTop: number) => void;
}

const SubclassListView: React.FC<SubclassListViewProps> = ({ 
  classCards, 
  onSelectSubclass, 
  onBack,
  initialScrollTop = 0,
  onScrollUpdate
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startY = useRef(0);
  const scrollTop = useRef(0);
  const hasMoved = useRef(false);

  const allSubclasses = useMemo(() => {
    return classCards.flatMap(cls => 
      (cls.subclasses_overview || []).map(sub => ({
        ...sub,
        parentClassName: cls.name
      }))
    );
  }, [classCards]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = initialScrollTop;
    }
  }, []);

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
    const newScrollValue = scrollTop.current - walk;
    scrollRef.current.scrollTop = newScrollValue;
    if (onScrollUpdate) onScrollUpdate(newScrollValue);
  };

  const onMouseUp = () => {
    isDown.current = false;
    setTimeout(() => {
      hasMoved.current = false;
    }, 50);
  };

  const handleSelect = (id: string, name: string) => {
    if (!hasMoved.current) {
      onSelectSubclass(id, name);
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center bg-[#0a0a0a] overflow-hidden">
      <div className="w-full text-center z-10 shrink-0 pt-2 pb-1">
        <h3 className="text-white/40 font-cinzel text-[10px] uppercase tracking-[0.3em]">ARCHIVIO</h3>
        <h2 className="font-cinzel text-xl md:text-3xl font-bold text-gray-100 tracking-[0.1em] uppercase">
          INDICE <span className="text-yellow-600">SOTTOCLASSI</span>
        </h2>
      </div>

      <div 
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        className={`w-full flex flex-col items-center justify-start px-6 space-y-8 pb-4 overflow-y-auto scrollbar-hide select-none flex-grow
          ${isDown.current ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ touchAction: 'pan-y' }}
      >
        <div className="w-full max-w-md flex flex-col gap-5">
          {allSubclasses.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-white/20 font-cinzel text-xs uppercase tracking-widest italic">Nessuna sottoclasse caricata...</p>
            </div>
          ) : (
            allSubclasses.map((sub, index) => (
              <motion.div 
                key={`${sub.parentClassName}-${sub.name}-${index}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                onClick={() => handleSelect(sub.related_id, sub.name)}
                className="group relative w-full rounded-2xl border-2 border-yellow-700/30 hover:border-yellow-600/70 bg-white/[0.03] hover:bg-white/[0.07] transition-all cursor-pointer flex items-stretch overflow-hidden shadow-2xl active:scale-[0.98]"
              >
                <div className="w-1.5 bg-yellow-600/30 group-hover:bg-yellow-600 transition-colors shrink-0" />
                <div className="flex-grow p-5 flex flex-col">
                  <div className="flex justify-between items-start mb-1.5">
                    <span className="font-cinzel text-[10px] font-black text-yellow-600 uppercase tracking-[0.25em]">
                      {sub.parentClassName}
                    </span>
                    <div className="p-1 rounded-full bg-white/5 group-hover:bg-yellow-600/20 group-hover:translate-x-1 transition-all">
                      <ChevronRight className="text-white/10 group-hover:text-yellow-600" size={16} />
                    </div>
                  </div>
                  <h3 className="font-cinzel text-white group-hover:text-yellow-600 transition-colors uppercase tracking-widest text-lg font-bold mb-2">
                    {sub.name}
                  </h3>
                  <p className="text-[11px] md:text-xs text-white/30 group-hover:text-white/60 transition-colors font-sans leading-relaxed italic line-clamp-2">
                    {sub.description}
                  </p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out pointer-events-none" />
              </motion.div>
            ))
          )}
        </div>
      </div>

      <div className="w-full flex flex-col items-center justify-center gap-2 px-6 z-10 shrink-0 pb-4 pt-2">
        <button onClick={onBack} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">Indietro</button>
      </div>
    </div>
  );
};

export default SubclassListView;