const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `            <div className="flex flex-col gap-1 w-full min-w-0">
              <div
                className={\`rounded-xl border bg-black/40 flex items-center h-[80px] xs:h-[96px] sm:h-[116px] pl-3 sm:pl-4 pr-3 relative transition-all duration-300 min-w-0 \${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-lg"} \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "opacity-50 grayscale" : ""}\`}
              >
                {/* Shield on the left */}
                <div 
                  className="relative h-[48px] xs:h-[58px] sm:h-[70px] w-[48px] xs:w-[58px] sm:w-[70px] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => setViewingEcho(true)}
                >
                  <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 w-full h-full transition-all duration-300 pointer-events-none"
                    preserveAspectRatio="none"
                    fill={
                      isEditMode
                        ? "rgba(202, 138, 4, 0.02)"
                        : "rgba(0, 0, 0, 0.4)"
                    }
                  >
                    <path
                      d="M 50 2 L 98 12 L 98 60 C 98 85 50 98 50 98 C 50 98 2 85 2 60 L 2 12 Z"
                      stroke={
                        isEditMode
                          ? "rgba(202, 138, 4, 0.3)"
                          : "rgba(255, 255, 255, 0.1)"
                      }
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[7px] xs:text-[8px] sm:text-[10px] text-yellow-600 uppercase tracking-widest font-black -mt-0.5 sm:-mt-1">
                      C.A.
                    </span>
                    {isEditMode ? (
                      <input
                        type="number"
                        value={char.echo_ac || ""}
                        onChange={(e) => {
                          if (setChar) {
                            setChar((p: any) => ({
                              ...p,
                              echo_ac: parseInt(e.target.value) || 0,
                            }));
                          }
                        }}
                        className="w-full bg-transparent text-center font-cinzel font-bold text-[11px] xs:text-[14px] sm:text-[16px] text-white focus:outline-none pointer-events-auto"
                        placeholder="10"
                        onFocus={(e) => e.target.select()}
                      />
                    ) : (
                      <span className="font-cinzel font-bold text-[11px] xs:text-[14px] sm:text-[16px] text-white drop-shadow-md">
                        {char.echo_ac || "-"}
                      </span>
                    )}
                  </div>
                </div>
                <div className={\`flex-1 flex flex-col justify-center items-center h-full min-w-0 z-20 px-2 \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "pointer-events-none" : ""}\`}>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mb-2 sm:mb-3">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-6 sm:pl-8">
                      {isEditMode ? (
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => {
                            if (setChar) {
                              setChar((p: any) => {
                                const newEcho = { ...(p.main_echo || { title: "Eco", dead: false, counter: 1 }) };
                                newEcho.title = e.target.value;
                                return { ...p, main_echo: newEcho };
                              });
                            }
                          }}
                          className="w-full bg-transparent text-center text-[11px] xs:text-[12px] sm:text-[14px] text-yellow-600 uppercase tracking-widest font-black focus:outline-none"
                          placeholder="Eco"
                          onFocus={(e) => e.target.select()}
                        />
                      ) : (
                        <span className="text-[11px] xs:text-[12px] sm:text-[14px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full relative z-[5]">
                          {title}
                        </span>
                      )}
                    </div>
                    <div className="shrink-0 flex items-center justify-center w-6 sm:w-8">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => {
                              const newEcho = { ...(p.main_echo || { title: "Eco", dead: false, counter: 1 }) };
                              newEcho.counter = newEcho.counter !== 0 ? 0 : 1;
                              newEcho.dead = newEcho.counter === 0;
                              return { ...p, main_echo: newEcho, manifestare_eco_active: newEcho.dead ? false : p.manifestare_eco_active };
                            });
                          }
                        }}
                        className={\`w-4 h-4 sm:w-5 sm:h-5 rounded-full border cursor-pointer flex items-center justify-center transition-colors \${char.main_echo?.counter !== 0 ? "border-yellow-500 bg-yellow-500/20" : "border-white/20 bg-black/40 hover:border-white/40"}\`}
                      >
                        {char.main_echo?.counter !== 0 ? <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500" /> : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mt-1 sm:mt-2">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-6 sm:pl-8">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEcho("main");
                          setShowEchoAttackModal(true);
                        }}
                        className="w-full max-w-[80%] mx-auto text-[8px] xs:text-[9px] sm:text-[11px] py-1.5 sm:py-2 bg-white/10 hover:bg-white/20 text-white uppercase tracking-widest font-bold rounded-lg border border-white/10 transition-all shadow-sm active:scale-95"
                      >
                        Attacco
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>`;

const replacementStr = `            <div className="flex flex-col gap-1 w-full min-w-0">
              <div
                className={\`rounded-xl border flex items-center h-[80px] xs:h-[96px] sm:h-[116px] pl-3 sm:pl-4 pr-3 relative transition-all duration-300 min-w-0 \${char.manifestare_eco_active && !isDead ? "bg-blue-950/[0.1] border-blue-500/40 shadow-[0_0_15px_rgba(59,130,246,0.1)]" : "bg-black/40 border-white/10 shadow-lg"} \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "opacity-50 grayscale" : ""}\`}
              >
                {/* Shield on the left */}
                <div 
                  className="relative h-[48px] xs:h-[58px] sm:h-[70px] w-[48px] xs:w-[58px] sm:w-[70px] flex items-center justify-center shrink-0"
                >
                  <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 w-full h-full transition-all duration-300 pointer-events-none"
                    preserveAspectRatio="none"
                    fill={
                      isEditMode
                        ? "rgba(202, 138, 4, 0.02)"
                        : "rgba(0, 0, 0, 0.4)"
                    }
                  >
                    <path
                      d="M 50 2 L 98 12 L 98 60 C 98 85 50 98 50 98 C 50 98 2 85 2 60 L 2 12 Z"
                      stroke={
                        isEditMode
                          ? "rgba(202, 138, 4, 0.3)"
                          : "rgba(255, 255, 255, 0.1)"
                      }
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[7px] xs:text-[8px] sm:text-[10px] text-yellow-600 uppercase tracking-widest font-black -mt-0.5 sm:-mt-1">
                      C.A.
                    </span>
                    {isEditMode ? (
                      <input
                        type="number"
                        value={char.echo_ac || ""}
                        onChange={(e) => {
                          if (setChar) {
                            setChar((p: any) => ({
                              ...p,
                              echo_ac: parseInt(e.target.value) || 0,
                            }));
                          }
                        }}
                        className="w-full bg-transparent text-center font-cinzel font-bold text-[11px] xs:text-[14px] sm:text-[16px] text-white focus:outline-none pointer-events-auto"
                        placeholder="10"
                        onFocus={(e) => e.target.select()}
                      />
                    ) : (
                      <span className="font-cinzel font-bold text-[11px] xs:text-[14px] sm:text-[16px] text-white drop-shadow-md">
                        {char.echo_ac || "-"}
                      </span>
                    )}
                  </div>
                </div>
                <div className={\`flex-1 flex flex-col justify-center items-center h-full min-w-0 z-20 px-2 \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "pointer-events-none" : ""}\`}>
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
                            setWeaponForDamage(primaryWeapon);
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-red-900/20 hover:bg-red-800/30 text-white border border-red-500/20 rounded-lg font-cinzel font-bold uppercase tracking-widest text-[9.5px] xs:text-[10px] sm:text-[11px] transition-all active:scale-95 shadow-sm"
                      >
                        Danni
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>`;

file = file.replace(targetStr, replacementStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
