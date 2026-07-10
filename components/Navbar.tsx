import React, { useState } from 'react';
import { Menu, X, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CardCategory } from '../types';

interface NavbarProps {
  currentCategory: CardCategory;
  onCategoryChange: (cat: CardCategory) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onHomeClick: () => void;
  showMenu?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ 
  onCategoryChange, 
  onHomeClick,
  showMenu = false
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const DeckButton = ({ category, label }: { category: CardCategory, label: string }) => (
    <button
      onClick={() => {
        onCategoryChange(category);
        setIsMenuOpen(false);
      }}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left ${
        false // currentCategory logic removed for simplicity in menu display
          ? 'bg-yellow-900/20 text-yellow-600'
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <span className="font-cinzel text-sm uppercase tracking-wider">{label}</span>
    </button>
  );

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 h-16 bg-black/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4 md:px-8 shadow-2xl">
        <div className="flex items-center gap-2">
          {/* Home icon positioned on the far left */}
          <button
            onClick={onHomeClick}
            className="p-2 text-white/70 hover:text-yellow-600 transition-colors rounded-full hover:bg-white/5 flex items-center justify-center shrink-0"
            title="Home"
          >
            <Home size={22} />
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center">
          {showMenu && (
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-2 text-white/70 hover:text-yellow-600 transition-colors rounded-full hover:bg-white/5"
            >
              <Menu size={24} />
            </button>
          )}
        </div>

        <div className="w-10" />
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-[85%] max-w-sm bg-[#0d0d0d] z-[110] border-r border-white/10 shadow-2xl flex flex-col"
            >
              <div className="p-4 flex items-center justify-between border-b border-white/10 h-16">
                <span className="font-cinzel text-yellow-600 text-lg uppercase tracking-widest">Menu</span>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 text-white/50 hover:text-white"><X size={24} /></button>
              </div>

              <div className="flex-grow overflow-y-auto p-6 space-y-8">
                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] pl-4">Mazzi</h3>
                  <div className="flex flex-col gap-1">
                    <DeckButton category={CardCategory.ORIGINE} label="Razza" />
                    <DeckButton category={CardCategory.COMUNITA} label="Background" />
                    <DeckButton category={CardCategory.CLASSI} label="Classi" />
                    <DeckButton category={CardCategory.SOTTOCLASSI} label="Sottoclassi" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] pl-4">Equipaggiamento</h3>
                  <div className="flex flex-col gap-1">
                    <DeckButton category={CardCategory.ARMI_PRIMARIE} label="Armi Primarie" />
                    <DeckButton category={CardCategory.ARMI_SECONDARIE} label="Armi Secondarie & Scudi" />
                    <DeckButton category={CardCategory.ARMATURE_LIST} label="Armature" />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-white/10 text-center opacity-30 mt-auto">
                <p className="text-[10px] text-gray-400 font-cinzel tracking-widest uppercase">Companion v1.1</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;