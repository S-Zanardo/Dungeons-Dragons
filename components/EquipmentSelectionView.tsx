
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { CardData, CardCategory, EquipmentSelections } from '../types';
import { fetchCardsByCategory } from '../services/githubService';
import EquipmentDetailCard from './EquipmentDetailCard';
import { RefreshCw, RotateCcw, Shield, Sword, X, ChevronDown, Package, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface EquipmentSelectionViewProps {
  selectedClass: CardData | null;
  selections: EquipmentSelections;
  onUpdate: (newSelections: EquipmentSelections) => void;
  stepIndex?: number;
  totalSteps?: number;
}

// Mappatura nomi classi -> Loadout Default (nomi item)
const DEFAULT_LOADOUTS: Record<string, { primary: string; secondary: string | null; armor: string }> = {
  'Bardo': { primary: 'Stocco', secondary: 'Stiletto', armor: 'Gambesone' },
  'Consacrato': { primary: 'Ascia Consacrata', secondary: 'Scudo Rotella', armor: 'Cotta di Maglia' },
  'Druido': { primary: 'Verga', secondary: 'Scudo Rotella', armor: 'Corazza di Cuoio' },
  'Fuorilegge': { primary: 'Pugnale', secondary: 'Stiletto', armor: 'Gambesone' },
  'Guardiano': { primary: 'Ascia da Battaglia', secondary: null, armor: 'Cotta di Maglia' },
  'Guerriero': { primary: 'Spada Lunga', secondary: null, armor: 'Cotta di Maglia' },
  'Mago': { primary: 'Bordone', secondary: null, armor: 'Corazza di Cuoio' },
  'Ranger': { primary: 'Arco Corto', secondary: null, armor: 'Corazza di Cuoio' },
  'Stregone': { primary: 'Bastone Gemello', secondary: null, armor: 'Gambesone' }
};

const POTION_OPTIONS = [
  "Pozione di Guarigione Minore",
  "Pozione di Recupero Minore"
];

const EquipmentSelectionView: React.FC<EquipmentSelectionViewProps> = ({ selectedClass, selections, onUpdate, stepIndex, totalSteps }) => {
  const [loading, setLoading] = useState(true);
  const [availableItems, setAvailableItems] = useState<{
    primary: CardData[];
    secondary: CardData[];
    ranged: CardData[];
    armor: CardData[];
    flavor: CardData[];
    backpack: CardData[];
  }>({ primary: [], secondary: [], ranged: [], armor: [], flavor: [], backpack: [] });
  
  const [selectionModalOpen, setSelectionModalOpen] = useState<'primary' | 'secondary' | 'ranged' | 'armor' | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. FETCH DATA
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [armi, armors, classItems, initialEq, currency] = await Promise.all([
          fetchCardsByCategory(CardCategory.ARMI_PRIMARIE), // this is remapped to Armi
          fetchCardsByCategory(CardCategory.ARMATURE_LIST),
          fetchCardsByCategory(CardCategory.OGGETTI_CLASSE),
          fetchCardsByCategory(CardCategory.EQUIPAGGIAMENTO_INIZIALE),
          fetchCardsByCategory(CardCategory.VALUTA)
        ]);
        
        const isDnd = true; // For now assuming D&D only

        // In D&D, "munizioni" means ranged slot. Others mean primary/secondary slots.
        const rangedWeapons = armi.filter(w => w.equipmentStats?.properties?.includes("munizioni"));
        const meleeWeapons = armi.filter(w => !w.equipmentStats?.properties?.includes("munizioni"));

        // Filtra Oggetti di Classe specifici per la classe selezionata
        const currentClassName = selectedClass?.name.toLowerCase() || '';
        const relevantFlavorItems = classItems.filter(item => {
          // Controlla se il nome della classe è nel campo cardClass, tags o description
          const itemClass = (item.cardClass || item.raw?.class || '').toLowerCase();
          return itemClass.includes(currentClassName);
        });

        // Filtra la valuta per mostrare solo "Manciata d'Oro"
        const filteredCurrency = currency.filter(c => c.name.toLowerCase().includes("manciata d'oro"));

        // Unisce Valuta filtrata e Equipaggiamento Iniziale
        const backpackItems = [...filteredCurrency, ...initialEq];

        setAvailableItems({
          primary: meleeWeapons,
          secondary: meleeWeapons,
          ranged: rangedWeapons,
          armor: armors,
          flavor: relevantFlavorItems,
          backpack: backpackItems
        });
      } catch (e) {
        console.error("Errore caricamento equipaggiamento", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedClass]);

  // 2. APPLY DEFAULT LOADOUT (PRE-FILL)
  useEffect(() => {
    // Applica default solo se stiamo caricando o se non c'è ancora nulla di selezionato
    if (loading || !selectedClass || selections.primary) return; 
    
    applyDefaultLoadout();
  }, [loading, selectedClass]);

  const applyDefaultLoadout = () => {
    if (!selectedClass) return;
    const loadout = DEFAULT_LOADOUTS[selectedClass.name] || DEFAULT_LOADOUTS['Guerriero']; // Fallback
    
    // Trova gli oggetti corrispondenti nel database scaricato
    const primary = availableItems.primary.find(i => i.name.toLowerCase().includes(loadout.primary.toLowerCase())) || null;
    const secondary = loadout.secondary ? availableItems.secondary.find(i => i.name.toLowerCase().includes(loadout.secondary!.toLowerCase())) : null;
    const armor = availableItems.armor.find(i => i.name.toLowerCase().includes(loadout.armor.toLowerCase())) || null;

    onUpdate({
      ...selections,
      primary,
      secondary,
      armor,
      // Reset Flavor e Potion se si ripristina
      flavorItem: null,
      potion: '' 
    });
  };

  const handleSelection = (type: 'primary' | 'secondary' | 'ranged' | 'armor', item: CardData) => {
    const newSelections = { ...selections, [type]: item };
    
    // Regola Mani: Se arma primaria è a 2 mani, resetta secondaria
    if (type === 'primary') {
      const isTwoHanded = item.equipmentStats?.properties?.includes?.("due mani") || (item.equipmentStats?.hands || 1) >= 2;
      if (isTwoHanded) {
        newSelections.secondary = null;
      }
    }

    onUpdate(newSelections);
    setSelectionModalOpen(null);
  };

  // Helpers
  const isPrimaryTwoHanded = selections.primary?.equipmentStats?.properties?.includes?.("due mani") || (selections.primary?.equipmentStats?.hands || 1) >= 2;
  
  // Check if current loadout is modified from default
  const isModified = (() => {
    if (!selectedClass) return false;
    const def = DEFAULT_LOADOUTS[selectedClass.name];
    if (!def) return false;

    const primaryDiff = !selections.primary?.name.toLowerCase().includes(def.primary.toLowerCase());
    const secondaryDiff = def.secondary 
      ? !selections.secondary?.name.toLowerCase().includes(def.secondary.toLowerCase()) 
      : selections.secondary !== null; // Se default è null, modificato se c'è qualcosa
    const armorDiff = !selections.armor?.name.toLowerCase().includes(def.armor.toLowerCase());

    return primaryDiff || secondaryDiff || armorDiff;
  })();

  return (
    <div ref={scrollRef} className="w-full h-full flex flex-col overflow-hidden select-none">
      
      {/* HEADER DINAMICO (NON PIU STICKY) */}
      <div className="w-full text-center z-10 shrink-0 pt-2 pb-1">
        {stepIndex !== undefined && totalSteps !== undefined && (
          <h3 className="text-white/40 font-cinzel text-[10px] uppercase tracking-[0.3em]">
            Fase {stepIndex + 1} di {totalSteps}
          </h3>
        )}
        <h2 className="font-cinzel text-2xl font-bold text-white uppercase tracking-widest">
          Scegli il tuo Equipaggiamento
        </h2>
        <div className="flex flex-col items-center gap-1 mt-1">
          <span className="text-white/40 font-cinzel text-[10px] tracking-wider">
            Classe: <span className="text-white font-bold">{selectedClass?.name}</span>
          </span>
          
          <AnimatePresence mode="wait">
            {!isModified ? (
               <motion.span 
                 key="label"
                 initial={{ opacity: 0 }} 
                 animate={{ opacity: 1 }} 
                 exit={{ opacity: 0 }} 
                 className="text-yellow-600/60 font-cinzel text-[10px] font-bold uppercase tracking-[0.3em]"
               >
                 Equipaggiamento Consigliato
               </motion.span>
            ) : (
               !loading && (
                <motion.button 
                   key="button"
                   initial={{ opacity: 0, scale: 0.9 }} 
                   animate={{ opacity: 1, scale: 1 }} 
                   exit={{ opacity: 0, scale: 0.9 }}
                   onClick={applyDefaultLoadout}
                   className="flex items-center gap-2 px-3 py-1 rounded-full border border-yellow-600/30 bg-yellow-900/10 text-yellow-600 font-cinzel text-[9px] uppercase tracking-widest hover:bg-yellow-900/20 transition-all active:scale-95 shadow-lg"
                 >
                   <RotateCcw size={10} /> Torna all'equipaggiamento consigliato
                 </motion.button>
               )
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex-grow w-full overflow-y-auto scrollbar-hide pb-20 px-4 md:px-0 pt-2">

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 opacity-50">
          <RefreshCw className="animate-spin text-yellow-600 mb-2" />
          <span className="text-xs font-cinzel text-white/30 uppercase tracking-widest">Recupero armamenti...</span>
        </div>
      ) : (
        <div className="w-full max-w-2xl mx-auto space-y-12">
          
          {/* SEZIONE 1: ARMI & ARMATURA */}
          <div className="space-y-6">
            <h3 className="font-cinzel text-white text-xs font-bold uppercase tracking-[0.25em] pl-2 border-l-2 border-yellow-600/30">Armi & Armatura</h3>
            
            <div className="grid grid-cols-1 gap-4">
              {/* PRIMARY WEAPON SLOT */}
              <div className="relative group">
                <label className="block text-[9px] font-bold text-yellow-600 uppercase tracking-widest mb-1.5 ml-1">Arma Primaria</label>
                {selections.primary ? (
                  <div onClick={() => setSelectionModalOpen('primary')}>
                    <EquipmentDetailCard item={selections.primary} isSelected={false} onSelect={() => {}} />
                    <div className="absolute top-8 right-4 text-xs text-white/20 group-hover:text-yellow-600 transition-colors uppercase font-bold tracking-widest text-[9px]">Sostituisci</div>
                  </div>
                ) : (
                   <div onClick={() => setSelectionModalOpen('primary')} className="w-full h-24 border border-dashed border-white/20 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
                     <span className="text-white/30 font-cinzel text-xs uppercase tracking-widest flex items-center gap-2"><Sword size={14}/> Seleziona Arma</span>
                   </div>
                )}
              </div>

              {/* SECONDARY & RANGED ROW */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 
                 {/* SECONDARY SLOT */}
                 <div className="relative group">
                    <label className="block text-[9px] font-bold text-yellow-600 uppercase tracking-widest mb-1.5 ml-1">Secondaria / Scudo</label>
                    {isPrimaryTwoHanded ? (
                      <div className="w-full h-full min-h-[100px] bg-black/40 border border-white/5 rounded-xl flex flex-col items-center justify-center p-4 opacity-50 cursor-not-allowed">
                        <Lock size={20} className="text-white/20 mb-2" />
                        <span className="text-white/30 font-cinzel text-[10px] uppercase tracking-widest text-center">Slot bloccato<br/>(Arma a 2 Mani)</span>
                      </div>
                    ) : selections.secondary ? (
                      <div onClick={() => setSelectionModalOpen('secondary')}>
                        <EquipmentDetailCard item={selections.secondary} isSelected={false} onSelect={() => {}} />
                        <div className="absolute top-8 right-4 text-xs text-white/20 group-hover:text-yellow-600 transition-colors uppercase font-bold tracking-widest text-[9px]">Sostituisci</div>
                      </div>
                    ) : (
                      <div onClick={() => setSelectionModalOpen('secondary')} className="w-full h-full min-h-[120px] border border-dashed border-white/20 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
                        <span className="text-white/30 font-cinzel text-xs uppercase tracking-widest flex items-center gap-2"><Shield size={14}/> Vuoto (Opzionale)</span>
                      </div>
                    )}
                 </div>

                 {/* RANGED SLOT */}
                 <div className="relative group">
                    <label className="block text-[9px] font-bold text-yellow-600 uppercase tracking-widest mb-1.5 ml-1">Arma a Distanza</label>
                    {selections.ranged ? (
                      <div onClick={() => setSelectionModalOpen('ranged')}>
                        <EquipmentDetailCard item={selections.ranged} isSelected={false} onSelect={() => {}} />
                        <div className="absolute top-8 right-4 text-xs text-white/20 group-hover:text-yellow-600 transition-colors uppercase font-bold tracking-widest text-[9px]">Sostituisci</div>
                      </div>
                    ) : (
                      <div onClick={() => setSelectionModalOpen('ranged')} className="w-full h-full min-h-[120px] border border-dashed border-white/20 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
                        <span className="text-white/30 font-cinzel text-xs uppercase tracking-widest flex items-center gap-2">🏹 Vuoto (Opzionale)</span>
                      </div>
                    )}
                 </div>
              </div>

              {/* ARMOR ROW */}
              <div className="relative group">
                <label className="block text-[9px] font-bold text-yellow-600 uppercase tracking-widest mb-1.5 ml-1">Armatura</label>
                {selections.armor ? (
                  <div onClick={() => setSelectionModalOpen('armor')}>
                    <EquipmentDetailCard item={selections.armor} isSelected={false} onSelect={() => {}} />
                    <div className="absolute top-8 right-4 text-xs text-white/20 group-hover:text-yellow-600 transition-colors uppercase font-bold tracking-widest text-[9px]">Sostituisci</div>
                  </div>
                ) : (
                   <div onClick={() => setSelectionModalOpen('armor')} className="w-full h-full min-h-[120px] border border-dashed border-white/20 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
                    <span className="text-white/30 font-cinzel text-xs uppercase tracking-widest flex items-center gap-2"><Shield size={14}/> Seleziona Armatura</span>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* SEZIONE 2: OGGETTI DI CLASSE (Flavor) */}
          <div className="space-y-6">
            <h3 className="font-cinzel text-white text-xs font-bold uppercase tracking-[0.25em] pl-2 border-l-2 border-purple-600/30">Oggetti di Classe</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {availableItems.flavor.length > 0 ? availableItems.flavor.map(item => (
                 <button
                   key={item.id}
                   onClick={() => onUpdate({ ...selections, flavorItem: item })}
                   className={`relative p-5 rounded-xl border-2 text-left transition-all flex flex-col h-full ${selections.flavorItem?.id === item.id ? 'bg-[#15101a] border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.2)] z-10 scale-[1.02]' : 'bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/5 opacity-60 hover:opacity-100'}`}
                 >
                   <div className="flex items-center justify-between mb-3">
                     <h4 className={`font-cinzel font-bold uppercase tracking-wider text-sm ${selections.flavorItem?.id === item.id ? 'text-purple-400' : 'text-gray-300'}`}>{item.name}</h4>
                     {selections.flavorItem?.id === item.id && <div className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />}
                   </div>
                   <p className="text-[11px] text-gray-400 font-sans leading-relaxed line-clamp-4">{item.description}</p>
                 </button>
               )) : (
                 <div className="col-span-2 text-center py-6 border border-dashed border-white/10 rounded-xl">
                   <p className="text-white/20 text-xs italic font-cinzel uppercase tracking-widest">Nessun oggetto specifico trovato per {selectedClass?.name}</p>
                 </div>
               )}
            </div>
          </div>

          {/* SEZIONE 3: INVENTARIO FISSO & POZIONE */}
          <div className="space-y-6 pb-8">
            <h3 className="font-cinzel text-white text-xs font-bold uppercase tracking-[0.25em] pl-2 border-l-2 border-white/30">Zaino & Risorse</h3>
            
            <div className="bg-white/[0.03] rounded-xl border border-white/10 p-6 flex flex-col gap-6">
              
              {/* Inventario Fisso (Dinamico) */}
              <div className="flex flex-col gap-2">
                 <label className="text-[9px] font-bold text-yellow-600 uppercase tracking-widest">Equipaggiamento Base</label>
                 <div className="flex flex-wrap gap-2">
                    {availableItems.backpack.length > 0 ? availableItems.backpack.map(item => (
                      <span key={item.id} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2 cursor-default">
                        <Package size={12} className="text-gray-600" /> {item.name}
                      </span>
                    )) : (
                      <span className="text-white/20 text-[10px] italic font-cinzel">Caricamento risorse...</span>
                    )}
                 </div>
              </div>

              <div className="w-full h-px bg-white/5" />

              {/* Selezione Pozione (Nuovo Stile: Bottoni Scelta Multipla) */}
              <div className="flex flex-col gap-3">
                 <label className="text-[9px] font-bold text-yellow-600 uppercase tracking-widest">Pozione Iniziale</label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                   {POTION_OPTIONS.map(option => {
                     const isSelected = selections.potion === option;
                     return (
                       <button
                         key={option}
                         onClick={() => onUpdate({...selections, potion: option})}
                         className={`p-4 rounded-xl border-2 transition-all font-cinzel text-[10px] md:text-xs font-bold uppercase tracking-widest ${
                           isSelected 
                           ? 'bg-[#15101a] border-yellow-600 text-yellow-600 shadow-[0_0_15px_rgba(234,179,8,0.2)]' 
                           : 'bg-white/[0.03] border-white/10 text-gray-500 hover:border-white/30 hover:text-gray-300'
                         }`}
                       >
                         {option}
                       </button>
                     );
                   })}
                 </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SELECTION MODAL (Drawer per mobile/desktop) */}
      <AnimatePresence>
        {selectionModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-8"
            onClick={() => setSelectionModalOpen(null)}
          >
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full max-w-lg bg-[#0f0f0f] border-t md:border border-white/10 rounded-t-3xl md:rounded-3xl h-[85vh] md:h-[700px] flex flex-col overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-5 border-b border-white/10 flex justify-between items-center shrink-0 bg-[#0f0f0f] z-10">
                <h3 className="font-cinzel text-yellow-600 uppercase tracking-widest text-sm font-bold">
                  {selectionModalOpen === 'primary' ? 'Seleziona Arma Primaria' : selectionModalOpen === 'secondary' ? 'Seleziona Secondaria' : selectionModalOpen === 'ranged' ? 'Seleziona Arma a Distanza' : 'Seleziona Armatura'}
                </h3>
                <button onClick={() => setSelectionModalOpen(null)} className="p-2 text-white/30 hover:text-white"><X size={20}/></button>
              </div>
              
              <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#0a0a0a]">
                {availableItems[selectionModalOpen].length > 0 ? availableItems[selectionModalOpen].map(item => (
                  <EquipmentDetailCard 
                    key={item.id} 
                    item={item} 
                    isSelected={selections[selectionModalOpen]?.id === item.id} 
                    onSelect={() => handleSelection(selectionModalOpen, item)} 
                  />
                )) : (
                  <div className="py-10 text-center text-white/20 font-cinzel text-xs uppercase">Nessun oggetto disponibile</div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>
    </div>
  );
};

export default EquipmentSelectionView;
