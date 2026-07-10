import React, { useEffect, useState } from 'react';
import { Plus, Library, User, X, Shield, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface HomeViewProps {
  onOpenArchive: () => void;
  onStartCreation: (slotIndex: number) => void;
  onLoadCharacter: (slotIndex: number, characterData: any) => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onOpenArchive, onStartCreation, onLoadCharacter }) => {
  const [slots, setSlots] = useState<any[]>(Array(5).fill(null));
  const [deleteConfirmIndex, setDeleteConfirmIndex] = useState<number | null>(null);

  useEffect(() => {
    const savedSlots = JSON.parse(localStorage.getItem('dh_companion_slots') || '[]');
    const newSlots = [...Array(5)].map((_, i) => savedSlots[i] || null);
    setSlots(newSlots);
  }, []);

  const handleSlotClick = (index: number) => {
    if (slots[index]) {
      onLoadCharacter(index, slots[index]);
    } else {
      onStartCreation(index);
    }
  };

  const confirmDelete = (index: number) => {
    const savedSlots = JSON.parse(localStorage.getItem('dh_companion_slots') || '[]');
    
    // Remove the item at index
    savedSlots.splice(index, 1);
    // Add null at the end to maintain 5 slots
    savedSlots.push(null);
    
    localStorage.setItem('dh_companion_slots', JSON.stringify(savedSlots));
    
    // Update state similarly
    const newSlots = [...slots];
    newSlots.splice(index, 1);
    newSlots.push(null);
    
    setSlots(newSlots);
    setDeleteConfirmIndex(null);
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-[#0a0a0a] relative overflow-hidden p-6">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[20%] w-[60vw] h-[60vw] bg-yellow-900/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[10%] w-[40vw] h-[40vw] bg-blue-900/5 blur-[120px] rounded-full" />
      </div>

      <div className="z-10 flex flex-col items-center w-full h-full justify-around max-w-4xl py-8">
        
        {/* Title Section */}
        <div className="text-center space-y-1 shrink-0">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="font-cinzel text-3xl md:text-5xl font-bold text-gray-100 tracking-wider">
              D&D COMPANION
            </h1>
            <h2 className="font-cinzel text-xs md:text-sm text-yellow-600 tracking-[0.3em] uppercase mt-1">
              Dungeons & Dragons
            </h2>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="flex items-center justify-center gap-3 mt-2"
          >
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-white/30" />
            <p className="text-white/40 text-[10px] md:text-xs font-cinzel tracking-widest italic">
              Forgia la tua leggenda
            </p>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-white/30" />
          </motion.div>
        </div>

        {/* Character Slots List - Vertical Layout */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full max-w-md flex flex-col gap-2.5 overflow-y-auto max-h-[50vh] scrollbar-hide pr-1 shrink-0"
        >
          {slots.map((char, index) => (
            <div 
              key={index}
              onClick={() => handleSlotClick(index)}
              className={`group relative w-full h-16 md:h-20 rounded-xl border transition-all cursor-pointer flex items-center justify-between px-6 overflow-hidden ${
                char 
                ? 'bg-white/10 border-white/20 hover:border-yellow-600/50 hover:bg-white/15' 
                : 'bg-white/5 border-dashed border-white/10 hover:border-yellow-600/50 hover:bg-white/10'
              }`}
            >
              {/* Left Side: Icon & Text */}
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden transition-colors flex items-center justify-center shrink-0 ${char ? 'bg-yellow-600/20' : 'bg-black/20 group-hover:bg-yellow-600/20'}`}>
                  {char && char.charImg ? (
                    <img src={char.charImg} className="w-full h-full object-cover" />
                  ) : (
                    <User size={20} className={`transition-colors ${char ? 'text-yellow-600' : 'text-white/20 group-hover:text-yellow-600'}`} />
                  )}
                </div>
                <div className="flex flex-col">
                  <span className={`font-cinzel transition-colors uppercase tracking-wider text-[10px] md:text-xs font-bold ${char ? 'text-white' : 'text-white/30 group-hover:text-yellow-600/90'}`}>
                    {char ? char.name : `Slot Personaggio ${index + 1}`}
                  </span>
                  <span className="text-[9px] text-white/20 group-hover:text-white/40 transition-colors font-sans italic">
                    {char ? `${char.heritage || "Nessuna Razza"} • ${char.classes[0]?.name || "Nessuna Classe"}` : 'Vuoto'}
                  </span>
                </div>
              </div>

              {/* Right Side: Action Icon */}
              <div className="flex items-center gap-2">
                {char ? (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteConfirmIndex(index);
                    }}
                    className="p-2 text-white/20 hover:text-red-500 transition-all hover:scale-110 active:scale-90"
                  >
                    <X size={18} />
                  </button>
                ) : (
                  <div className="text-white/10 group-hover:text-yellow-600 group-hover:scale-110 transition-all duration-300">
                    <Plus size={18} />
                  </div>
                )}
              </div>

              {/* Hover Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
            </div>
          ))}
        </motion.div>

        {/* Action Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          onClick={onOpenArchive}
          className="group relative px-8 py-3 bg-gradient-to-r from-yellow-900/20 to-yellow-800/20 border border-yellow-600/30 hover:border-yellow-600 rounded-full flex items-center gap-3 transition-all hover:bg-yellow-900/30 shrink-0"
        >
          <Library className="text-yellow-600 group-hover:text-yellow-600 transition-colors" size={18} />
          <span className="font-cinzel text-xs md:text-sm font-bold text-gray-300 tracking-wider group-hover:text-white">
            Accedi all'Archivio Carte
          </span>
        </motion.button>

      </div>

      {/* Footer Decoration */}
      <div className="absolute bottom-4 md:bottom-6 text-white/10 text-[9px] font-cinzel tracking-[0.5em] uppercase text-center w-full">
        v1.1 • Unofficial Tool
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmIndex !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmIndex(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 20 }} 
              className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
              <h2 className="font-cinzel text-xl text-yellow-600 mb-6 text-center tracking-widest uppercase flex flex-col gap-1">
                <span>SICURO DI VOLER CANCELLARE</span>
                <span className="text-white block mt-1">{slots[deleteConfirmIndex]?.name}?</span>
              </h2>
              
              <div className="flex flex-col w-full gap-3 mt-2">
                <button 
                  onClick={() => confirmDelete(deleteConfirmIndex)}
                  className="w-full py-4 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-2xl text-base uppercase tracking-widest shadow-[0_10px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95"
                >
                  Cancella
                </button>
                <button 
                  onClick={() => setDeleteConfirmIndex(null)}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-cinzel font-bold tracking-widest text-base rounded-2xl border border-white/10 transition-all uppercase"
                >
                  Annulla
                </button>
                <button 
                  onClick={() => setDeleteConfirmIndex(null)}
                  className="mt-6 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
                >
                  Chiudi Finestra
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomeView;