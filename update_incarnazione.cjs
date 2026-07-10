const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// 1. Add incarnazione_slots to handleLongRest
file = file.replace(
  /army_of_shadow_used: false,/g,
  'army_of_shadow_used: false,\n        incarnazione_slots: undefined,'
);

// 2. Add isIncarnazione logic inside the privileges map
const isRecuperareEnergie = `                                      const isRecuperareEnergie =`;
const isIncarnazioneLogic = `                                      const isIncarnazione = (item.title || "").toLowerCase().trim() === "incarnazione dell'attacco";
                                      if (isIncarnazione) {
                                        const cosVal = Number(char.traits?.finesse !== undefined ? char.traits.finesse : computedCharacterTraits?.finesse) || 0;
                                        const maxSlots = Math.max(1, getDnDModifier(getDnDScore(cosVal)));
                                        const currentSlots = char.incarnazione_slots !== undefined ? char.incarnazione_slots : maxSlots;
                                        
                                        return (
                                          <div
                                            key={item.id}
                                            className="border border-white/5 hover:border-white/12 rounded-xl bg-white/[0.015] hover:bg-white/[0.035] transition-all overflow-hidden flex flex-col shrink-0"
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                                <div
                                                  className="flex items-center gap-1"
                                                  onClick={(e) =>
                                                    e.stopPropagation()
                                                  }
                                                >
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono mr-1">
                                                    Slot:
                                                  </span>
                                                  {[...Array(maxSlots)].map((_, i) => {
                                                    const isSpent =
                                                      i >= currentSlots;
                                                    return (
                                                      <div
                                                        key={i}
                                                        className={\`w-4 h-4 rounded-full border flex items-center justify-center cursor-default \${
                                                          isSpent ? "border-white/20" : "border-yellow-500"
                                                        }\`}
                                                      >
                                                        {!isSpent && (
                                                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                        )}
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={\`text-white/40 transition-transform shrink-0 \${isOpen ? "rotate-180 text-yellow-600" : ""}\`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                                {currentSlots > 0 && (
                                                  <button
                                                    onClick={() => update("incarnazione_slots", currentSlots - 1)}
                                                    className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all mt-1"
                                                  >
                                                    Attiva privilegio
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }
                                      
                                      const isRecuperareEnergie =`;

file = file.replace(isRecuperareEnergie, isIncarnazioneLogic);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
