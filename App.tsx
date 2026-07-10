import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { CardData, CardCategory, Feature, TRAIT_DEFINITIONS, TraitType, TraitDefinition, EquipmentSelections } from './types';
import { fetchCardsByCategory } from './services/githubService';
import Carousel from './components/Carousel';
import FullScreenModal from './components/FullScreenModal';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import ArchiveSelectionView from './components/ArchiveSelectionView';
import SubclassListView from './components/SubclassListView';
import EquipmentListView from './components/EquipmentListView';
import EquipmentSelectionView from './components/EquipmentSelectionView';
import CharacterSheetView from './components/CharacterSheetView';
import { Loader2, ArrowLeft, Info, X, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type ViewState = 'HOME' | 'ARCHIVE_SELECT' | 'SUBCLASS_LIST' | 'ARCHIVE_CAROUSEL' | 'CHARACTER_WIZARD' | 'EQUIPMENT_LIST' | 'CHARACTER_SHEET';

const WIZARD_STEPS = [
  { category: CardCategory.ORIGINE, title: "Scegli la Razza" },
  { category: CardCategory.COMUNITA, title: "Scegli il Background" },
  { category: CardCategory.CLASSI, title: "Scegli la Classe" },
  { category: CardCategory.SOTTOCLASSI, title: "Scegli la Sottoclasse" },
  { id: 'TRAITS', title: "Assegna i Tratti" },
  { id: 'EXPERIENCES', title: "Definisci le Esperienze" },
  { id: 'EQUIPMENT', title: "Equipaggiamento" }
];

const STANDARD_ARRAY = [+2, +1, +1, 0, 0, -1];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('HOME');
  const [category, setCategory] = useState<CardCategory>(CardCategory.ORIGINE);
  const [selectedSubclassName, setSelectedSubclassName] = useState<string | null>(null);
  const [wizardStepIndex, setWizardStepIndex] = useState(0);
  const [wizardSelections, setWizardSelections] = useState<{[key: number]: CardData | null}>({});
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);
  const [loadedCharacterData, setLoadedCharacterData] = useState<any>(null);
  
  const [traits, setTraits] = useState<Record<string, number>>({ 'Agilità': 0, 'Forza': 0, 'Astuzia': 0, 'Istinto': 0, 'Presenza': 0, 'Conoscenza': 0 });
  const [traitsModified, setTraitsModified] = useState(false);
  const [activeTraitInfo, setActiveTraitInfo] = useState<TraitDefinition | null>(null);

  const [exp1, setExp1] = useState('');
  const [exp2, setExp2] = useState('');

  const [equipmentSelections, setEquipmentSelections] = useState<EquipmentSelections>({
    primary: null,
    secondary: null,
    ranged: null,
    armor: null,
    flavorItem: null,
    potion: ''
  });

  const [currentFocusedCard, setCurrentFocusedCard] = useState<CardData | null>(null);
  const [cards, setCards] = useState<CardData[]>([]);
  const [indexCards, setIndexCards] = useState<CardData[]>([]); 
  
  const [subclassListScrollTop, setSubclassListScrollTop] = useState(0); 
  const [archiveScrollTop, setArchiveScrollTop] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);

  const wizardScrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startY = useRef(0);
  const scrollTop = useRef(0);
  const hasMoved = useRef(false);

  const onWizardMouseDown = (e: React.MouseEvent) => {
    if (!wizardScrollRef.current) return;
    isDown.current = true;
    hasMoved.current = false;
    startY.current = e.pageY - wizardScrollRef.current.offsetTop;
    scrollTop.current = wizardScrollRef.current.scrollTop;
  };

  const onWizardMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !wizardScrollRef.current) return;
    const y = e.pageY - wizardScrollRef.current.offsetTop;
    const walk = (y - startY.current) * 1.5;
    if (Math.abs(walk) > 5) hasMoved.current = true;
    wizardScrollRef.current.scrollTop = scrollTop.current - walk;
  };

  const onWizardMouseUp = () => {
    isDown.current = false;
    setTimeout(() => {
      hasMoved.current = false;
    }, 50);
  };

  const resetCreationState = useCallback(() => {
    setWizardStepIndex(0);
    setWizardSelections({});
    setTraits({ 'Agilità': 0, 'Forza': 0, 'Astuzia': 0, 'Istinto': 0, 'Presenza': 0, 'Conoscenza': 0 });
    setTraitsModified(false);
    setExp1('');
    setExp2('');
    setEquipmentSelections({ primary: null, secondary: null, armor: null, flavorItem: null, potion: '' });
    setActiveSlotIndex(null);
    setLoadedCharacterData(null);
  }, []);

  const updateTrait = useCallback((trait: string, delta: number) => {
    setTraits(prev => ({
      ...prev,
      [trait]: prev[trait] + delta
    }));
    setTraitsModified(true);
  }, []);

  const handleFinalizeCharacter = useCallback(() => {
    if (hasMoved.current) return;
    setCurrentView('CHARACTER_SHEET');
  }, []);

  const loadCards = useCallback(async (targetCategory: CardCategory) => {
    setLoading(true);
    try {
      const data = await fetchCardsByCategory(targetCategory);
      setCards(data);
      return data;
    } catch (err) {
      setError(true);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const handleArchiveCategorySelect = async (newCategory: CardCategory) => {
    setCategory(newCategory);
    if (newCategory === CardCategory.SOTTOCLASSI) {
      setCurrentView('SUBCLASS_LIST');
      setLoading(true);
      try {
        const data = await fetchCardsByCategory(CardCategory.CLASSI);
        setIndexCards(data);
      } catch (err) { setError(true); }
      finally { setLoading(false); }
    } else if (newCategory.includes('Rango')) {
      setCurrentView('EQUIPMENT_LIST');
    } else {
      setCurrentView('ARCHIVE_CAROUSEL');
      await loadCards(newCategory);
    }
  };

  const handleSubclassSelect = async (subclassId: string, subclassName: string) => {
    setSelectedSubclassName(subclassName);
    setCategory(CardCategory.SOTTOCLASSI);
    setLoading(true);
    try {
      const allSubclassCards = await fetchCardsByCategory(CardCategory.SOTTOCLASSI);
      const filtered = allSubclassCards.filter(c => 
        c.parent_subclass_id === subclassId || 
        c.cardSubclass === subclassName
      );
      filtered.sort((a, b) => (a.level_unlock || 0) - (b.level_unlock || 0));
      setCards(filtered);
      setCurrentView('ARCHIVE_CAROUSEL');
    } catch (err) { setError(true); }
    finally { setLoading(false); }
  };

  const isWizard = currentView === 'CHARACTER_WIZARD';
  const currentStep = WIZARD_STEPS[wizardStepIndex];
  const isTraitStep = isWizard && currentStep.id === 'TRAITS';
  const isExpStep = isWizard && currentStep.id === 'EXPERIENCES';
  const isEquipmentStep = isWizard && currentStep.id === 'EQUIPMENT';

  const chosenOrigin = wizardSelections[0];
  const chosenClass = wizardSelections[2];

  const experienceBonus = useMemo(() => {
    let base = 2;
    const originData = chosenOrigin?.raw || {};
    if (originData.passive_bonus?.target === "experience") {
      base += (originData.passive_bonus.value || 0);
    }
    return base;
  }, [chosenOrigin]);

  const filteredCards = useMemo(() => {
    let result = [...cards];
    if (isWizard && currentStep.category === CardCategory.SOTTOCLASSI) {
      const chosenClass = wizardSelections[2];
      if (chosenClass) {
        result = result.filter(c => {
          const cardClass = (c.cardClass || '').toLowerCase().trim();
          const targetClass = chosenClass.name.toLowerCase().trim();
          return cardClass.includes(targetClass) && (c.level_unlock === 1 || c.cardLevel === 1);
        });
      }
    }
    return result;
  }, [cards, isWizard, wizardStepIndex, wizardSelections]);

  const isRecommendedTraits = useCallback(() => {
    if (!chosenClass || !chosenClass.recommended_traits) return false;
    
    const recommended: Record<string, number> = { 'Agilità': 0, 'Forza': 0, 'Astuzia': 0, 'Istinto': 0, 'Presenza': 0, 'Conoscenza': 0 };
    Object.keys(chosenClass.recommended_traits).forEach(k => {
      const matchingTrait = TRAIT_DEFINITIONS.find(td => td.type.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(td.type.toLowerCase()));
      if (matchingTrait) recommended[matchingTrait.type] = chosenClass.recommended_traits![k];
    });

    return Object.keys(traits).every(key => traits[key] === recommended[key]);
  }, [chosenClass, traits]);

  const validateTraits = () => {
    const values = (Object.values(traits) as number[]).sort((a, b) => b - a);
    const required = [...STANDARD_ARRAY].sort((a, b) => b - a);
    return JSON.stringify(values) === JSON.stringify(required);
  };

  const resetTraits = useCallback(() => {
    if (chosenClass && chosenClass.recommended_traits) {
      setTraits(prev => {
        const newTraits: Record<string, number> = { ...prev };
        Object.keys(chosenClass.recommended_traits!).forEach(k => {
          const matchingTrait = TRAIT_DEFINITIONS.find(td => td.type.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(td.type.toLowerCase()));
          if (matchingTrait) newTraits[matchingTrait.type] = chosenClass.recommended_traits![k];
        });
        return newTraits;
      });
      setTraitsModified(false);
    }
  }, [chosenClass]);

  useEffect(() => { if (isTraitStep && !traitsModified) resetTraits(); }, [isTraitStep, chosenClass, resetTraits, traitsModified]);

  const handleBackStep = () => {
    if (hasMoved.current) return;
    if (wizardStepIndex > 0) {
      setWizardStepIndex(wizardStepIndex - 1);
      if (WIZARD_STEPS[wizardStepIndex - 1]?.category) loadCards(WIZARD_STEPS[wizardStepIndex - 1].category);
    } else {
      resetCreationState();
      setCurrentView('HOME');
    }
  };

  const canFinalizeEquipment = () => {
    return equipmentSelections.primary && equipmentSelections.armor && equipmentSelections.potion;
  };

  const isArchiveSection = ['ARCHIVE_SELECT', 'SUBCLASS_LIST', 'ARCHIVE_CAROUSEL', 'EQUIPMENT_LIST'].includes(currentView);

  return (
    <div className="app-container">
      {currentView !== 'HOME' && currentView !== 'CHARACTER_SHEET' && (
        <Navbar 
          currentCategory={isWizard ? CardCategory.CLASSI : category} 
          onCategoryChange={handleArchiveCategorySelect} 
          searchTerm=""
          onSearchChange={() => {}} 
          onHomeClick={() => { resetCreationState(); setCurrentView('HOME'); }} 
          showMenu={isArchiveSection}
        />
      )}
      <main className={`flex-grow relative w-full h-full flex flex-col items-center overflow-hidden ${currentView === 'HOME' || currentView === 'CHARACTER_SHEET' ? '' : 'pt-16'}`}>
        {currentView === 'HOME' && (
          <HomeView 
            onOpenArchive={() => setCurrentView('ARCHIVE_SELECT')} 
            onStartCreation={(slot) => { 
              resetCreationState(); 
              setActiveSlotIndex(slot);
              setCurrentView('CHARACTER_SHEET'); 
            }} 
            onLoadCharacter={(slot, data) => {
              setActiveSlotIndex(slot);
              setLoadedCharacterData(data);
              setCurrentView('CHARACTER_SHEET');
            }}
          />
        )}
        
        {currentView === 'ARCHIVE_SELECT' && (
          <ArchiveSelectionView 
            onSelectCategory={handleArchiveCategorySelect} 
            initialScrollTop={archiveScrollTop}
            onScrollUpdate={setArchiveScrollTop}
          />
        )}
        
        {currentView === 'SUBCLASS_LIST' && <SubclassListView classCards={indexCards} onSelectSubclass={handleSubclassSelect} onBack={() => setCurrentView('ARCHIVE_SELECT')} initialScrollTop={subclassListScrollTop} onScrollUpdate={setSubclassListScrollTop} />}
        {currentView === 'EQUIPMENT_LIST' && <EquipmentListView category={category} onBack={() => setCurrentView('ARCHIVE_SELECT')} />}

        {currentView === 'CHARACTER_SHEET' && (
          <CharacterSheetView 
            traits={traits}
            selections={wizardSelections}
            equipment={equipmentSelections}
            experiences={{ exp1, exp2 }}
            slotIndex={activeSlotIndex ?? 0}
            initialData={loadedCharacterData}
            onBack={() => { resetCreationState(); setCurrentView('HOME'); }}
          />
        )}
        
        {isTraitStep ? (
           <div className="w-full h-full flex flex-col items-center overflow-hidden">
            <div className="w-full pt-2 pb-1 text-center z-10 shrink-0">
              <h3 className="text-white/40 font-cinzel text-[10px] uppercase tracking-[0.3em]">Fase {wizardStepIndex + 1} di {WIZARD_STEPS.length}</h3>
              <h2 className="text-white font-cinzel text-2xl tracking-[0.2em] uppercase font-bold">{currentStep.title}</h2>
            </div>
            
            <div className="flex-grow w-full max-w-lg flex flex-col items-center px-4 overflow-hidden select-none">
              
              <div className="w-full flex items-center justify-center h-8 shrink-0">
                <AnimatePresence mode="wait">
                  {isRecommendedTraits() ? (
                    <motion.span 
                      key="recommended"
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="text-yellow-600/60 font-cinzel text-xs font-bold uppercase tracking-[0.3em]"
                    >
                      Tratti Consigliati
                    </motion.span>
                  ) : validateTraits() ? (
                    <motion.span 
                      key="custom"
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="text-yellow-600/60 font-cinzel text-xs font-bold uppercase tracking-[0.3em]"
                    >
                      Tratti Personalizzati
                    </motion.span>
                  ) : (
                    <motion.span 
                      key="error"
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="text-red-500 font-cinzel text-[10px] font-bold uppercase tracking-[0.1em]"
                    >
                      Distribuzione Errata: Usa +2, +1, +1, 0, 0, -1
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-2 gap-2 w-full flex-grow min-h-0 mb-1">
                {TRAIT_DEFINITIONS.map(trait => (
                  <div key={trait.type} className="bg-white/[0.03] border border-white/10 rounded-2xl p-2 flex flex-col items-center relative shadow-lg group transition-all hover:border-white/30 h-full justify-between">
                    <h4 className="text-white/80 font-cinzel text-[9px] tracking-[0.2em] font-black uppercase mb-0.5 shrink-0">{trait.label}</h4>
                    
                    <div className="flex items-center justify-center gap-1 w-full shrink-0 my-auto">
                      <button 
                        onClick={() => updateTrait(trait.type, -1)} 
                        className="w-10 h-10 flex items-center justify-center rounded-full text-white/20 hover:text-white transition-colors"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      
                      <span className="text-2xl md:text-3xl font-black text-yellow-600 w-10 text-center drop-shadow-[0_0_10px_rgba(202,138,4,0.3)]">
                        {(traits[trait.type] as number) >= 0 ? '+' : ''}{traits[trait.type]}
                      </span>
                      
                      <button 
                        onClick={() => updateTrait(trait.type, 1)} 
                        className="w-10 h-10 flex items-center justify-center rounded-full text-white/20 hover:text-white transition-colors"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-0.5 w-full text-center shrink-0 pb-2">
                       {trait.description.split(',').map((line, i) => (
                         <span key={i} className="text-[9px] text-white/40 font-cinzel uppercase tracking-wider leading-tight block w-full">{line.trim()}</span>
                       ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="w-full flex items-center justify-center shrink-0 h-6">
                <AnimatePresence mode="wait">
                  {isRecommendedTraits() ? (
                    <motion.div 
                      key="valid"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="text-white/40 font-cinzel text-[10px] uppercase tracking-widest"
                    >
                      Distribuzione dati corretti
                    </motion.div>
                  ) : (
                    <motion.button 
                      key="restore"
                      initial={{ opacity: 0, scale: 0.9 }} 
                      animate={{ opacity: 1, scale: 1 }} 
                      exit={{ opacity: 0, scale: 0.9 }}
                      onClick={resetTraits} 
                      className="flex items-center gap-2 px-4 py-1 rounded-full border border-white/10 bg-white/[0.03] text-white font-cinzel text-[9px] uppercase tracking-widest hover:bg-white/10 transition-all shadow-lg"
                    >
                      <RotateCcw size={10} /> Ripristina tratti consigliati
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="w-full flex flex-col items-center justify-center gap-2 px-6 z-10 shrink-0 pb-4 pt-2">
               <button 
                onClick={() => setWizardStepIndex(wizardStepIndex + 1)} 
                disabled={!validateTraits()} 
                className={`px-12 py-3 rounded-full font-cinzel text-xs font-bold tracking-[0.2em] shadow-[0_10px_30px_rgba(0,0,0,0.5)] active:scale-95 transition-all uppercase ${validateTraits() ? 'bg-yellow-600 text-white' : 'bg-white/5 text-white/20'}`}
               >
                 CONFERMA SCELTA
               </button>
               <button onClick={handleBackStep} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">
                 Indietro
               </button>
            </div>
          </div>
        ) : isExpStep ? (
           <div className="w-full h-full flex flex-col items-center overflow-hidden">
             <div className="w-full pt-2 pb-1 text-center z-10 shrink-0">
              <h3 className="text-white/40 font-cinzel text-[10px] uppercase tracking-[0.3em]">Fase {wizardStepIndex + 1} di {WIZARD_STEPS.length}</h3>
              <h2 className="text-white font-cinzel text-2xl md:text-3xl tracking-[0.2em] uppercase font-bold">{currentStep.title}</h2>
            </div>
            <div 
              ref={wizardScrollRef}
              onMouseDown={onWizardMouseDown}
              onMouseMove={onWizardMouseMove}
              onMouseUp={onWizardMouseUp}
              onMouseLeave={onWizardMouseUp}
              className={`flex-grow w-full max-w-lg px-6 flex flex-col space-y-8 py-8 overflow-y-auto scrollbar-hide select-none overscroll-contain touch-pan-y
                ${isDown.current ? 'cursor-grabbing' : 'cursor-grab'}`}
              style={{ touchAction: 'pan-y' }}
            >
              <div className="space-y-4">
                <label className="text-yellow-600/60 font-cinzel text-[10px] tracking-widest uppercase">Esperienza 1</label>
                <div className="relative flex items-center">
                  <input type="text" value={exp1} onChange={(e) => setExp1(e.target.value)} placeholder="es. Veterano della Legione" className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-white/30 transition-all font-sans pr-16" />
                  <div className="absolute right-4 px-3 py-1 bg-yellow-600 text-white font-black text-sm rounded-lg shadow-lg">+{experienceBonus}</div>
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-yellow-600/60 font-cinzel text-[10px] tracking-widest uppercase">Esperienza 2</label>
                <div className="relative flex items-center">
                  <input type="text" value={exp2} onChange={(e) => setExp2(e.target.value)} placeholder="es. Ladro Pentito" className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-white/30 transition-all font-sans pr-16" />
                  <div className="absolute right-4 px-3 py-1 bg-yellow-600 text-white font-black text-sm rounded-lg shadow-lg">+{experienceBonus}</div>
                </div>
              </div>
            </div>
            <div className="w-full flex flex-col items-center justify-center gap-2 px-6 z-10 shrink-0 pb-4 pt-2">
               <button onClick={() => setWizardStepIndex(wizardStepIndex + 1)} disabled={!exp1 || !exp2} className={`px-12 py-3 rounded-full font-cinzel text-xs font-bold tracking-[0.2em] shadow-[0_10px_30px_rgba(0,0,0,0.5)] active:scale-95 transition-all uppercase ${exp1 && exp2 ? 'bg-yellow-600 text-white' : 'bg-white/5 text-white/20'}`}>CONFERMA SCELTA</button>
               <button onClick={handleBackStep} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">Indietro</button>
            </div>
          </div>
        ) : isEquipmentStep ? (
          <div className="w-full h-full flex flex-col items-center overflow-hidden">
            <EquipmentSelectionView 
              selectedClass={chosenClass}
              selections={equipmentSelections}
              onUpdate={setEquipmentSelections}
              stepIndex={wizardStepIndex}
              totalSteps={WIZARD_STEPS.length}
            />
            <div className="w-full flex flex-col items-center justify-center gap-2 px-6 z-10 shrink-0 pb-4 pt-2 bg-[#0a0a0a] border-t border-white/5">
               <button onClick={handleFinalizeCharacter} disabled={!canFinalizeEquipment()} className={`px-12 py-3 rounded-full font-cinzel text-xs font-bold tracking-[0.2em] shadow-[0_10px_30px_rgba(0,0,0,0.5)] active:scale-95 transition-all uppercase ${canFinalizeEquipment() ? 'bg-yellow-600 text-white' : 'bg-white/5 text-white/20'}`}>FINALIZZA E SALVA</button>
               <button onClick={handleBackStep} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">Indietro</button>
            </div>
          </div>
        ) : (currentView === 'ARCHIVE_CAROUSEL' || isWizard) && (
          <div className="w-full h-full flex flex-col items-center overflow-hidden">
            {loading ? <div className="flex-grow flex flex-col items-center justify-center gap-4"><Loader2 className="animate-spin text-yellow-600" size={48} /><p className="text-white/40 font-cinzel text-xs uppercase tracking-widest">Caricamento...</p></div> : 
              <>
                <div className={`w-full text-center z-10 shrink-0 pt-2 pb-1`}>
                  <h3 className="text-white/40 font-cinzel text-[10px] uppercase tracking-[0.3em]">{isWizard ? `Fase ${wizardStepIndex + 1} di ${WIZARD_STEPS.length}` : 'ARCHIVIO'}</h3>
                  <h2 className={`text-white font-cinzel tracking-[0.2em] uppercase font-bold ${isWizard ? 'text-xl md:text-3xl' : 'text-2xl md:text-3xl'}`}>{isWizard ? currentStep.title : (category === CardCategory.SOTTOCLASSI ? selectedSubclassName : category)}</h2>
                </div>
                
                <div className="flex-grow w-full flex items-center justify-center min-h-0 relative z-0">
                  <Carousel 
                    cards={filteredCards} 
                    onCardExpand={(card, feat) => { setSelectedCard(card); setSelectedFeature(feat); }} 
                    onCurrentChange={setCurrentFocusedCard} 
                    enableLoop={isWizard && currentStep.category === CardCategory.SOTTOCLASSI ? false : true} 
                  />
                </div>
                
                <div className={`w-full flex flex-col items-center justify-center gap-2 px-6 z-10 shrink-0 pb-4 pt-2`}>
                  {isWizard ? <>
                      <button onClick={() => { if (!hasMoved.current && currentFocusedCard) { setWizardSelections({...wizardSelections, [wizardStepIndex]: currentFocusedCard}); const nextStep = wizardStepIndex + 1; if (nextStep < WIZARD_STEPS.length) { setWizardStepIndex(nextStep); if (WIZARD_STEPS[nextStep]?.category) loadCards(WIZARD_STEPS[nextStep].category); } } }} className={`px-12 py-3 rounded-full font-cinzel text-xs font-bold tracking-[0.2em] shadow-[0_10px_30px_rgba(0,0,0,0.5)] active:scale-95 transition-all uppercase ${currentFocusedCard ? 'bg-yellow-600 text-white' : 'bg-white/5 text-white/20'}`} disabled={!currentFocusedCard}>CONFERMA SCELTA</button>
                      <button onClick={handleBackStep} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">Indietro</button>
                    </> : <button onClick={() => { if (category === CardCategory.SOTTOCLASSI) setCurrentView('SUBCLASS_LIST'); else setCurrentView('ARCHIVE_SELECT'); }} className="text-white/30 text-[9px] font-cinzel tracking-widest uppercase py-1">Indietro</button>
                  }
                </div>
              </>
            }
          </div>
        )}
      </main>
      <FullScreenModal card={selectedCard} feature={selectedFeature} onClose={() => { setSelectedCard(null); setSelectedFeature(null); }} />
      <AnimatePresence>{activeTraitInfo && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md p-6" onClick={() => setActiveTraitInfo(null)}><motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-[#111] border border-white/10 rounded-[2.5rem] p-8 w-full max-w-xs text-center relative shadow-2xl" onClick={(e) => e.stopPropagation()}><button onClick={() => setActiveTraitInfo(null)} className="absolute top-4 right-4 text-white/20"><X size={24}/></button><h5 className="text-white font-cinzel text-xl mb-4 tracking-widest uppercase">{activeTraitInfo.label}</h5><p className="text-white/70 font-sans italic">{activeTraitInfo.description}</p></motion.div></motion.div>}</AnimatePresence>
    </div>
  );
};

export default App;