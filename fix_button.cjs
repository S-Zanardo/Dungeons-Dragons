const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetBtn = `<button
                                                  onClick={() => update("manifestare_eco_active", !char.manifestare_eco_active)}
                                                  className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all mt-1"
                                                >`;

const replaceBtn = `<button
                                                  onClick={() => {
                                                    setChar((p: any) => ({
                                                      ...p,
                                                      manifestare_eco_active: !p.manifestare_eco_active,
                                                      main_echo: !p.manifestare_eco_active ? { ...(p.main_echo || {}), dead: false, counter: 1 } : p.main_echo
                                                    }));
                                                  }}
                                                  className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all mt-1"
                                                >`;

file = file.replace(targetBtn, replaceBtn);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
