const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `            <div className="flex flex-col gap-1 w-full min-w-0">
              <div
                className={\`rounded-xl border bg-black/40 flex items-center h-[38px] xs:h-[46px] sm:h-[54px] pl-1 sm:pl-1.5 pr-1 relative transition-all duration-300 min-w-0 \${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-lg"} \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "opacity-50 grayscale" : ""}\`}
              >
                {/* Shield on the left */}
                <div 
                  className="relative h-[28px] xs:h-[34px] sm:h-[40px] w-[28px] xs:w-[34px] sm:w-[40px] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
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
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[5px] xs:text-[6px] sm:text-[7px] text-yellow-600 uppercase tracking-widest font-black -mt-0.5 sm:-mt-1">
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
                        className="w-full bg-transparent text-center font-cinzel font-bold text-[8px] xs:text-[9px] sm:text-[11px] text-white focus:outline-none pointer-events-auto"
                        placeholder="10"
                        onFocus={(e) => e.target.select()}
                      />
                    ) : (
                      <span className="font-cinzel font-bold text-[8px] xs:text-[9px] sm:text-[11px] text-white drop-shadow-md">
                        {char.echo_ac || "-"}
                      </span>
                    )}
                  </div>
                </div>
                <div className={\`flex-1 flex flex-col justify-start items-center h-full pt-1.5 sm:pt-2 min-w-0 z-20 px-1 \${(!char.manifestare_eco_active || isDead) && !isEditMode ? "pointer-events-none" : ""}\`}>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-1">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-5 sm:pl-6">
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
                          className="w-full bg-transparent text-center text-[7px] xs:text-[8px] sm:text-[9px] text-yellow-600 uppercase tracking-widest font-black focus:outline-none"
                          placeholder="Eco"
                          onFocus={(e) => e.target.select()}
                        />
                      ) : (
                        <span className="text-[7px] xs:text-[8px] sm:text-[9px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full relative z-[5]">
                          {title}
                        </span>
                      )}
                    </div>
                    <div className="shrink-0 flex items-center justify-center w-5 sm:w-6">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => {
                              const newEcho = { ...(p.main_echo || { title: "Eco", dead: false, counter: 1 }) };
                              newEcho.counter = newEcho.counter !== 0 ? 0 : 1;
                              newEcho.dead = newEcho.counter === 0;
                              // Also deactivate manifestare_eco_active if it dies
                              return { ...p, main_echo: newEcho, manifestare_eco_active: newEcho.dead ? false : p.manifestare_eco_active };
                            });
                          }
                        }}
                        className={\`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border cursor-pointer flex items-center justify-center transition-colors \${char.main_echo?.counter !== 0 ? "border-yellow-500 bg-yellow-500/20" : "border-white/20 bg-black/40 hover:border-white/40"}\`}
                      >
                        {char.main_echo?.counter !== 0 ? <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-yellow-500" /> : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-1 mt-0.5 sm:mt-1">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-5 sm:pl-6">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEcho("main");
                          setShowEchoAttackModal(true);
                        }}
                        className="w-full max-w-[90%] mx-auto text-[6px] xs:text-[7px] sm:text-[8px] bg-white/10 hover:bg-white/20 text-white uppercase tracking-widest font-bold py-0.5 rounded transition-all"
                      >
                        Attacco
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>`;

const replaceStr = `            <div className="flex flex-col gap-1 w-full min-w-0">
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

file = file.replace(targetStr, replaceStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
