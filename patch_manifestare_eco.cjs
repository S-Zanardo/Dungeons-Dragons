const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetPrivStr = `                                            className={\`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl \${
                                              char.manifestare_eco_active
                                                ? "border-red-500/40 bg-red-950/[0.03] hover:border-red-500/60"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }\`}`;

const replacementPrivStr = `                                            className={\`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl \${
                                              char.manifestare_eco_active
                                                ? "border-blue-500/40 bg-blue-950/[0.1] hover:border-blue-500/60"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }\`}`;

file = file.replace(targetPrivStr, replacementPrivStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
