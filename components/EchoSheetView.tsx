import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload, Shield, ChevronDown } from 'lucide-react';

interface EchoSheetViewProps {
  selectedEcho?: number | "main" | null;
  char: any;
  setChar: any;
  onBack: () => void;
  isEditing?: boolean;
  onRollCharacteristic?: (attr: string, bonus: number) => void;
}

export const EchoSheetView: React.FC<EchoSheetViewProps> = ({
  selectedEcho,
  char,
  setChar,
  onBack,
  isEditing = false,
  onRollCharacteristic,
}) => {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  if (!char) return null;
  const { characteristics, ac, ...otherDetails } = char.echo_details || {};
  
  /* eslint-disable no-console */
  useEffect(() => {
    // console.log('EchoSheetView isEditing:', isEditing);
  }, [isEditing]);
  /* eslint-enable no-console */

  const handleUpdateDetail = (key: string, field: 'title' | 'description', value: string) => {
    setChar((p: any) => ({
      ...p,
      echo_details: {
        ...(p.echo_details || {}),
        [key]: { ...(p.echo_details?.[key] || {}), [field]: value },
      },
    }));
  };

  const handleUpdateScore = (attr: string, score: number) => {
    setChar((p: any) => ({
      ...p,
      echo_characteristics: {
        ...(p.echo_characteristics || {}),
        [attr]: {
          score,
          bonus: Math.floor((score - 10) / 2)
        }
      }
    }));
  };

  const attrs = ['Forza', 'Destrezza', 'Costituzione', 'Intelligenza', 'Saggezza', 'Carisma'];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full h-full bg-[#0a0a0a] flex flex-col overflow-hidden"
    >
      {/* Navigation Bar */}
      <nav className="relative h-[18px] xs:h-[22px] sm:h-6 shrink-0 flex items-center justify-center z-50">
        <button
          onClick={onBack}
          className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-white/40 hover:text-white transition-colors rounded-full hover:bg-white/5"
        >
          <ArrowLeft size={18} className="sm:w-5 sm:h-5" />
        </button>
        <h2 className="text-[10px] sm:text-[11px] font-bold text-yellow-600 uppercase tracking-widest font-cinzel leading-none">{selectedEcho === "main" ? "Scheda dell'Eco" : "Scheda dell'Ombra"}</h2>
      </nav>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto pt-3 max-w-md md:max-w-5xl lg:max-w-6xl mx-auto w-full flex flex-col gap-6 hide-scrollbar pr-1">

      <div className="relative w-full h-64 sm:h-80 min-h-[16rem] shrink-0 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center text-white/20 overflow-hidden group">
        {char.echo_image ? (
          <img src={char.echo_image} alt={selectedEcho === "main" ? "Eco" : "Ombra"} className="w-full h-full object-cover" />
        ) : (
          <Upload size={32} />
        )}
        
        {isEditing && (
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 cursor-pointer">
            <Upload size={32} className="text-white mb-2" />
            <span className="text-white text-sm font-bold uppercase tracking-wider">Carica Immagine</span>
            <input
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setChar((p: any) => ({ ...p, echo_image: reader.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
          </div>
        )}

        <div className="absolute bottom-0 right-0 w-12 h-14 sm:w-14 sm:h-16 flex items-center justify-center z-20">
            <Shield className="absolute inset-0 w-full h-full text-yellow-600/20 drop-shadow-lg" fill="#0a0a0a" />
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none pb-0.5 sm:pb-1">
              <span className="text-[6.5px] sm:text-[7.5px] text-yellow-600 uppercase tracking-widest font-black leading-none translate-y-[2px]">
                C.A.
              </span>
              <span className="font-cinzel font-bold text-sm sm:text-base text-white leading-none">
                {14 + (char.proficiency?.current || 2)}
              </span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {attrs.map((attr) => {
          const charData = char.echo_characteristics?.[attr] || { score: 10, bonus: 0 };
          return (
            <div 
              key={attr} 
              className={`bg-white/5 p-2 rounded-lg border border-white/5 text-center flex flex-col items-center justify-center relative min-h-[64px] sm:min-h-[76px] ${!isEditing ? 'cursor-pointer hover:bg-white/10 transition-colors' : ''}`}
              onClick={() => {
                if (!isEditing && onRollCharacteristic) {
                  onRollCharacteristic(attr, charData.bonus);
                }
              }}
            >
              <div className="absolute top-[4px] sm:top-[6px] left-0 right-0 flex items-center justify-center pointer-events-none">
                <span className="text-[7.5px] xs:text-[8px] sm:text-[9.2px] md:text-[10.2px] text-yellow-600 uppercase font-black tracking-wider text-center px-1 truncate max-w-full font-cinzel">
                  {attr}
                </span>
              </div>
              <input
                type="number"
                value={charData.score}
                onChange={(e) => handleUpdateScore(attr, parseInt(e.target.value) || 0)}
                readOnly={!isEditing}
                className={`text-xl sm:text-2xl text-white font-bold bg-transparent w-full text-center focus:outline-none leading-none mt-0.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${!isEditing ? 'cursor-pointer pointer-events-none' : 'cursor-text'}`}
              />
              <div className="absolute bottom-[4px] sm:bottom-[6px] left-0 right-0 flex items-center justify-center pointer-events-none">
                <span className="text-[10px] sm:text-xs text-white/60 leading-none">
                  {charData.bonus >= 0 ? `+${charData.bonus}` : charData.bonus}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        {Object.keys(otherDetails).map((key) => {
          const isOpen = expandedKeys[key];
          return (
            <div
              key={key}
              className="border border-white/5 hover:border-white/12 rounded-xl bg-white/[0.015] hover:bg-white/[0.035] transition-all overflow-hidden flex flex-col shrink-0"
            >
              <div 
                className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                onClick={() => setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }))}
              >
                <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                  {isEditing ? (
                    <input
                      type="text"
                      value={otherDetails[key].title}
                      onChange={(e) => handleUpdateDetail(key, 'title', e.target.value)}
                      className="w-full bg-transparent font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5 focus:outline-none cursor-text py-0 m-0 leading-none"
                    />
                  ) : (
                    <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5 leading-none">
                      {otherDetails[key].title}
                    </span>
                  )}
                </div>
                <ChevronDown
                  size={13}
                  className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                />
              </div>
              {isOpen && (
                <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                  <textarea
                    value={otherDetails[key].description}
                    onChange={(e) => {
                      handleUpdateDetail(key, 'description', e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = e.target.scrollHeight + 'px';
                    }}
                    readOnly={!isEditing}
                    className={`w-full bg-transparent text-white/70 focus:outline-none resize-none overflow-hidden ${!isEditing ? 'cursor-default' : 'cursor-text'}`}
                    rows={1}
                    placeholder="Descrizione..."
                    ref={(el) => {
                      if (el) {
                        el.style.height = 'auto';
                        el.style.height = el.scrollHeight + 'px';
                      }
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      </div>
    </motion.div>
  );
};

export default EchoSheetView;
