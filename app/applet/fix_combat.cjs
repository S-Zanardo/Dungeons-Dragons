const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

// 1. Remove isEditMode text-yellow dimming
const oldName = `className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                      isEditMode
                        ? item.type === "salvezza"
                          ? "text-yellow-600/30"
                          : "text-white/20"
                        : item.type === "salvezza"
                          ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                          : "text-white/80 group-hover:text-white"
                    }\`}`;

const newName = `className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                      item.type === "salvezza"
                        ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                        : "text-white/80 group-hover:text-white"
                    }\`}`;

const oldMod = `className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                    isEditMode
                      ? item.type === "salvezza"
                        ? "text-yellow-600/30"
                        : "text-white/20"
                      : item.type === "salvezza"
                        ? "text-yellow-600 group-hover:text-yellow-500"
                        : "text-white/60 group-hover:text-white"
                  }\`}`;

const newMod = `className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                    item.type === "salvezza"
                      ? "text-yellow-600 group-hover:text-yellow-500"
                      : "text-white/60 group-hover:text-white"
                  }\`}`;

code = code.replace(oldName, newName);
code = code.replace(oldMod, newMod);

// 2. Extract Vitalità E Spirito from combat and put it in Colonna Centrale
const hpSectionStart = code.lastIndexOf('{/* SINISTRA: Statistiche Vitali */}');
const hpSectionEnd = code.lastIndexOf('{/* DESTRA: Equipaggiamento Offensivo/Difensivo */}');

if (hpSectionStart !== -1 && hpSectionEnd !== -1) {
    const hpSection = code.slice(hpSectionStart, hpSectionEnd);
    
    // Now replace Colonna Centrale
    const colCentraleStr = `{/* COLONNA CENTRALE - Placeholder */}
                <div className="flex flex-col gap-3 h-[50vh] md:h-full w-full min-h-0 bg-white/[0.02] border border-white/5 rounded-2xl items-center justify-center">
                  <span className="text-white/30 text-[10px] font-cinzel uppercase tracking-widest font-bold">Colonna Centrale (Lavori in Corso)</span>
                </div>`;
                
    const newColCentrale = `{/* COLONNA CENTRALE */}
                <div className="flex flex-col h-[70vh] md:h-full w-full min-h-0 border border-white/5 bg-black/40 rounded-2xl overflow-y-auto hide-scrollbar">
                  <div className="flex flex-col gap-4 p-4">
` + hpSection.replace('{/* SINISTRA: Statistiche Vitali */}', '').trim() + `
                  </div>
                </div>`;
                
    code = code.replace(colCentraleStr, newColCentrale);
    
    // And remove hp section from combat tab
    const combatTabStart = code.lastIndexOf(\`{activeTab === "combat" && (\`, hpSectionStart);
    const combatTabEndStr = \`</motion.div>
            )\`;
    const combatTabEnd = code.indexOf(combatTabEndStr, hpSectionEnd);

    if (combatTabStart !== -1 && combatTabEnd !== -1) {
        // rebuild the combat tab as single column without hpSection and without bg-[#0a0a0a]
        const oldCombatTab = code.slice(combatTabStart, combatTabEnd + combatTabEndStr.length);
        
        let newCombatTab = oldCombatTab.replace(hpSection, '');
        newCombatTab = newCombatTab.replace('grid grid-cols-1 lg:grid-cols-2 gap-5', 'space-y-6');
        newCombatTab = newCombatTab.replace('{/* DESTRA: Equipaggiamento Offensivo/Difensivo */}\\n                <div className="flex flex-col gap-4">', '<div className="space-y-4">');
        
        // Remove bg-[#0a0a0a] to revert to empty dark look or simple bg-white/[0.02] 
        newCombatTab = newCombatTab.split('bg-[#0a0a0a]').join('bg-white/[0.02]');
        
        code = code.replace(oldCombatTab, newCombatTab);
    } else {
        console.log("Could not find combat tab boundaries");
    }
} else {
    console.log("Could not find hp section boundaries");
}

fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log('Script completed.');
