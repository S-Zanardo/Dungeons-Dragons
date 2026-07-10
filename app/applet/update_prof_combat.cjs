const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

// 1. Add logic to Handle clicking proficiency/expertise
// We need to inject variables to track proficiencies and a toggle function
// We'll put it near the other destructures, let's say near `const char = ...`
const profKey = "dndProficiencies"; // We use this key in the char object

// 2. Here is what the icons should look like:
// If salvezza: round indicator. Clickable in edit mode to toggle save proficiency.
// If skill: round indicator (proficiency) and rhombus (expertise).
// Expertise can only be toggled if proficiency is already active.

const replacementSkillIcons = `
                              {item.type === "salvezza" ? (
                                <span 
                                  onClick={(e) => {
                                    if (isEditMode) {
                                      e.stopPropagation();
                                      const currentSaves = char.dndProficiencies?.saves || [];
                                      const hasProf = currentSaves.includes(charKey);
                                      const newSaves = hasProf ? currentSaves.filter((k: string) => k !== charKey) : [...currentSaves, charKey];
                                      updateDeep("dndProficiencies", "saves", newSaves);
                                    }
                                  }}
                                  className={\`w-[6px] h-[6px] rounded-full shrink-0 transition-all \${
                                    isEditMode ? "cursor-pointer hover:scale-125" : ""
                                  } \${
                                    char.dndProficiencies?.saves?.includes(charKey)
                                      ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                      : "bg-white/10 hover:bg-white/30"
                                  }\`} 
                                />
                              ) : (
                                <div className="flex items-center gap-[5.5px] shrink-0">
                                  {/* Proficiency Circle */}
                                  <span 
                                    onClick={(e) => {
                                      if (isEditMode) {
                                        e.stopPropagation();
                                        const currentSkills = char.dndProficiencies?.skills || [];
                                        const currentExp = char.dndProficiencies?.expertise || [];
                                        const hasProf = currentSkills.includes(item.name);
                                        
                                        let newSkills = [...currentSkills];
                                        let newExp = [...currentExp];
                                        
                                        if (hasProf) {
                                          newSkills = newSkills.filter((n: string) => n !== item.name);
                                          newExp = newExp.filter((n: string) => n !== item.name); // removing prof also removes expertise
                                        } else {
                                          newSkills.push(item.name);
                                        }
                                        
                                        updateDeep("dndProficiencies", "skills", newSkills);
                                        updateDeep("dndProficiencies", "expertise", newExp);
                                      }
                                    }}
                                    className={\`w-[5px] h-[5px] rounded-full shrink-0 transition-all \${
                                      isEditMode ? "cursor-pointer hover:scale-125" : ""
                                    } \${
                                      char.dndProficiencies?.skills?.includes(item.name)
                                        ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                        : "bg-white/10 hover:bg-white/30"
                                    }\`} 
                                  />
                                  {/* Expertise Rhombus */}
                                  <span 
                                    onClick={(e) => {
                                      if (isEditMode) {
                                        e.stopPropagation();
                                        const currentSkills = char.dndProficiencies?.skills || [];
                                        const currentExp = char.dndProficiencies?.expertise || [];
                                        const hasProf = currentSkills.includes(item.name);
                                        const hasExp = currentExp.includes(item.name);
                                        
                                        if (!hasProf) return; // Cannot have expertise without proficiency
                                        
                                        const newExp = hasExp ? currentExp.filter((n: string) => n !== item.name) : [...currentExp, item.name];
                                        updateDeep("dndProficiencies", "expertise", newExp);
                                      }
                                    }}
                                    className={\`w-[5px] h-[5px] rotate-45 shrink-0 transition-all \${
                                      isEditMode 
                                        ? char.dndProficiencies?.skills?.includes(item.name) 
                                          ? "cursor-pointer hover:scale-125" 
                                          : "cursor-not-allowed opacity-50" 
                                        : ""
                                    } \${
                                      char.dndProficiencies?.expertise?.includes(item.name)
                                        ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                        : "bg-white/10 hover:bg-white/30"
                                    }\`} 
                                  />
                                </div>
                              )}
`;

const oldTarget1 = \`{item.type === "salvezza" ? (
                                <span className="w-[6px] h-[6px] rounded-full bg-yellow-600/70 group-hover:bg-yellow-600 shrink-0" />
                              ) : (
                                <div className="flex items-center gap-[5.5px] shrink-0">
                                  <span className="w-[5px] h-[5px] rounded-full bg-white/20 group-hover:bg-white/50 shrink-0" />
                                  <span className="w-[5px] h-[5px] rotate-45 bg-white/20 group-hover:bg-white/50 shrink-0" />
                                </div>
                              )}\`;

if(code.includes(oldTarget1)) {
    code = code.replace(oldTarget1, replacementSkillIcons);
} else {
    console.log("Could not find oldTarget1");
}

// Ensure the first (compact view) uses the identical replacement but maybe with smaller sizes
// But for now, I will modify the modifier calculation as well.
// If proficient: add char.proficiency.current. 
// If expertise: add char.proficiency.current * 2.

// We need to find where \`formattedMod\` is calculated.
const targetModCalc1 = \`const formattedMod = dndMod >= 0 ? \\\`+\\\${dndMod}\\\` : \\\`\\\${dndMod}\\\`;\`;

const replModCalc1 = \`let actualMod = dndMod;
                        if (item.type === "salvezza" && char.dndProficiencies?.saves?.includes(charKey)) {
                           actualMod += (char.proficiency?.current || 2);
                        } else if (item.type === "skill") {
                           if (char.dndProficiencies?.skills?.includes(item.name)) {
                              actualMod += (char.proficiency?.current || 2);
                           }
                           if (char.dndProficiencies?.expertise?.includes(item.name)) {
                              actualMod += (char.proficiency?.current || 2);
                           }
                        }
                        const formattedMod = actualMod >= 0 ? \\\`+\\\${actualMod}\\\` : \\\`\\\${actualMod}\\\`;
\`;

if (code.includes(targetModCalc1)) {
    code = code.replace(targetModCalc1, replModCalc1);
} else {
    console.log("Could not find targetModCalc1");
}

fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log("Update done for proficiencies.");
