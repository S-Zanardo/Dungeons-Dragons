const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

// 1. Text color for characteristic names
code = code.replace(
  'className="text-[8.5px] sm:text-[9.5px] md:text-[10px] tracking-wider text-yellow-600 font-cinzel font-black uppercase border-b border-white/5 pb-[1px] pt-[3px] first:pt-0 mb-[1px] select-none shrink-0"',
  'className="text-[8.5px] sm:text-[9.5px] md:text-[10px] tracking-wider text-white/40 font-cinzel font-black uppercase border-b border-white/5 pb-[1px] pt-[3px] first:pt-0 mb-[1px] select-none shrink-0"'
);

// 2. Larger indicators and more spacing
const oldIndicators = `{item.type === "salvezza" ? (
                                <span className="w-[4.5px] h-[4.5px] rounded-full bg-yellow-600/70 group-hover:bg-yellow-600 shrink-0" />
                              ) : (
                                <div className="flex items-center gap-[3px] shrink-0">
                                  <span className="w-[4.5px] h-[4.5px] rounded-full bg-white/20 group-hover:bg-white/50 shrink-0" />
                                  <span className="w-[4.5px] h-[4.5px] rotate-45 bg-white/20 group-hover:bg-white/50 shrink-0" />
                                </div>
                              )}`;

const newIndicators = `{item.type === "salvezza" ? (
                                <span className="w-[6px] h-[6px] rounded-full bg-yellow-600/70 group-hover:bg-yellow-600 shrink-0" />
                              ) : (
                                <div className="flex items-center gap-[5px] shrink-0">
                                  <span className="w-[5px] h-[5px] rounded-full bg-white/20 group-hover:bg-white/50 shrink-0" />
                                  <span className="w-[5px] h-[5px] rotate-45 bg-white/20 group-hover:bg-white/50 shrink-0" />
                                </div>
                              )}`;

code = code.replace(oldIndicators, newIndicators);

// 3. Add the two missing columns at the end of activeTab === "sheet"
const endOfSheet = `                    })()}
                  </div>
                </div>
              </motion.div>
            )}`;

const newEndOfSheet = `                    })()}
                  </div>
                </div>
                {/* COLONNA CENTRALE - Placeholder */}
                <div className="flex flex-col gap-3 h-[50vh] md:h-full w-full min-h-0 bg-white/[0.02] border border-white/5 rounded-2xl items-center justify-center">
                  <span className="text-white/30 text-[10px] font-cinzel uppercase tracking-widest font-bold">Colonna Centrale (In Lavorazione)</span>
                </div>
                {/* COLONNA DESTRA - Placeholder */}
                <div className="flex flex-col gap-3 h-[50vh] md:h-full w-full min-h-0 bg-white/[0.02] border border-white/5 rounded-2xl items-center justify-center">
                  <span className="text-white/30 text-[10px] font-cinzel uppercase tracking-widest font-bold">Colonna Destra (In Lavorazione)</span>
                </div>
              </motion.div>
            )}`;

code = code.replace(endOfSheet, newEndOfSheet);

fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log("Visuals updated!");
