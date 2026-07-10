const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `                <div className={\`flex-1 flex flex-col justify-center items-center h-full min-w-0 z-20 px-2 \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "pointer-events-none" : ""}\`}>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mb-2 sm:mb-3">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-6 sm:pl-8">
                      <span className="text-[11px] xs:text-[12px] sm:text-[14px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full relative z-[5]">
                        Eco del cavaliere
                      </span>
                    </div>
                    <div className="shrink-0 flex items-center justify-center w-6 sm:w-8">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => ({
                              ...p,
                              manifestare_eco_active: false,
                              main_echo: { ...(p.main_echo || {}), dead: true }
                            }));
                          }
                        }}
                        className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                      >
                        <X size={14} className="sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mt-1 sm:mt-2">
                    <div className="flex-1 min-w-0 flex items-center justify-center gap-2 pl-6 sm:pl-8">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (primaryWeapon) {
                            rollAttack(primaryWeapon);
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9.5px] xs:text-[10px] sm:text-[11px] font-cinzel font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95 shadow-sm"
                      >
                        Attacco
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (primaryWeapon) {
                            setWeaponForDamage({ ...primaryWeapon, isEchoAttack: "main" });
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-red-900/20 hover:bg-red-800/30 text-white border border-red-500/20 rounded-lg font-cinzel font-bold uppercase tracking-widest text-[9.5px] xs:text-[10px] sm:text-[11px] transition-all active:scale-95 shadow-sm"
                      >
                        Danni
                      </button>
                    </div>
                  </div>
                </div>`;

const repStr = `                <div className={\`flex-1 flex flex-col justify-center items-center h-full min-w-0 z-20 px-2 \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "pointer-events-none" : ""}\`}>
                  <div className="flex flex-row items-center justify-center w-full min-w-0 gap-2 mb-2 sm:mb-3">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-6 sm:pl-8">
                      <span className="text-[9.5px] xs:text-[10px] sm:text-[12px] text-yellow-600 uppercase tracking-wider font-black text-center truncate w-full relative z-[5]">
                        Eco del cavaliere
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mt-1 sm:mt-2">
                    <div className="flex-1 min-w-0 flex items-center justify-center gap-2 pl-6 sm:pl-8">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (primaryWeapon) {
                            rollAttack(primaryWeapon);
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9.5px] xs:text-[10px] sm:text-[11px] font-cinzel font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95 shadow-sm"
                      >
                        Attacco
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (primaryWeapon) {
                            setWeaponForDamage({ ...primaryWeapon, isEchoAttack: "main" });
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-red-900/20 hover:bg-red-800/30 text-white border border-red-500/20 rounded-lg font-cinzel font-bold uppercase tracking-widest text-[9.5px] xs:text-[10px] sm:text-[11px] transition-all active:scale-95 shadow-sm"
                      >
                        Danni
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => ({
                              ...p,
                              manifestare_eco_active: false,
                              main_echo: { ...(p.main_echo || {}), dead: true }
                            }));
                          }
                        }}
                        className="w-[22.5px] h-[22.5px] xs:w-[26px] xs:h-[26px] sm:w-[30px] sm:h-[30px] shrink-0 bg-red-900/20 hover:bg-red-800/30 text-red-500 border border-red-500/20 rounded-lg flex items-center justify-center transition-all active:scale-95 shadow-sm"
                      >
                        <X size={14} className="sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                </div>`;

file = file.replace(targetStr, repStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
