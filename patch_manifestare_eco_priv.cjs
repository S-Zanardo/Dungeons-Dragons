const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const isIncarnazioneRegex = /const isIncarnazione = \(item\.title \|\| ""\)\.toLowerCase\(\)\.trim\(\) === "incarnazione dell'attacco";/g;

const manifestareEcoLogic = `
                                      const isManifestareEco = (item.title || "").toLowerCase().trim() === "manifestare eco";
                                      if (isManifestareEco) {
                                        return (
                                          <div
                                            key={item.id}
                                            className={\`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl \${
                                              char.manifestare_eco_active
                                                ? "border-red-500/40 bg-red-950/[0.03] hover:border-red-500/60"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }\`}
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
                                                <div className="flex items-center gap-1">
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono">
                                                    {char.manifestare_eco_active ? "Attivo" : "Pronto"}
                                                  </span>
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
                                                <button
                                                  onClick={() => update("manifestare_eco_active", !char.manifestare_eco_active)}
                                                  className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all mt-1"
                                                >
                                                  {char.manifestare_eco_active ? "Disattiva privilegio" : "Attiva privilegio"}
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      const isIncarnazione = (item.title || "").toLowerCase().trim() === "incarnazione dell'attacco";`;

file = file.replace(isIncarnazioneRegex, manifestareEcoLogic);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
