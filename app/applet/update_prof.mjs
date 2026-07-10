import fs from 'fs';
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

const profKey = "dndProficiencies";

const replacementSkillIcons = \`
                              {item.type === "salvezza" ? (
                                <span 
                                  onClick={(e) => {
                                    if (isEditMode) {
                                      e.stopPropagation();
                                      const currentSaves = char.dndProficiencies?.saves || [];
                                      const hasProf = currentSaves.includes(charKey);
                                      const newSaves = hasProf ? currentSaves.filter(k => k !== charKey) : [...currentSaves, charKey];
                                      updateDeep("dndProficiencies", "saves", newSaves);
                                    }
                                  }}
                                  className={\\\`w-[6px] h-[6px] rounded-full shrink-0 transition-all \\\${
                                    isEditMode ? "cursor-pointer hover:scale-125" : ""
                                  } \\\${
                                    char.dndProficiencies?.saves?.includes(charKey)
                                      ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                      : "bg-white/10 hover:bg-white/30"
                                  }\\\`} 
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
                                          newSkills = newSkills.filter(n => n !== item.name);
                                          newExp = newExp.filter(n => n !== item.name);
                                        } else {
                                          newSkills.push(item.name);
                                        }
                                        
                                        updateDeep("dndProficiencies", "skills", newSkills);
                                        updateDeep("dndProficiencies", "expertise", newExp);
                                      }
                                    }}
                                    className={\\\`w-[5px] h-[5px] rounded-full shrink-0 transition-all \\\${
                                      isEditMode ? "cursor-pointer hover:scale-125" : ""
                                    } \\\${
                                      char.dndProficiencies?.skills?.includes(item.name)
                                        ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                        : "bg-white/10 hover:bg-white/30"
                                    }\\\`} 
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
                                        
                                        if (!hasProf) return;
                                        
                                        const newExp = hasExp ? currentExp.filter(n => n !== item.name) : [...currentExp, item.name];
                                        updateDeep("dndProficiencies", "expertise", newExp);
                                      }
                                    }}
                                    className={\\\`w-[5px] h-[5px] rotate-45 shrink-0 transition-all \\\${
                                      isEditMode 
                                        ? char.dndProficiencies?.skills?.includes(item.name) 
                                          ? "cursor-pointer hover:scale-125" 
                                          : "cursor-not-allowed opacity-50" 
                                        : ""
                                    } \\\${
                                      char.dndProficiencies?.expertise?.includes(item.name)
                                        ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                        : "bg-white/10 hover:bg-white/30"
                                    }\\\`} 
                                  />
                                </div>
                              )}\`;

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
}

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
                        const formattedMod = actualMod >= 0 ? \\\`+\\\${actualMod}\\\` : \\\`\\\${actualMod}\\\`;\`;

if (code.includes(targetModCalc1)) {
    code = code.replace(targetModCalc1, replModCalc1);
}

// Ensure the first one (compact view) uses similar replacement but with slightly smaller sizes
const oldTarget2 = \`{item.type === "salvezza" ? (
                    <span className="w-[6px] h-[6px] sm:w-[8px] sm:h-[8px] rounded-full bg-yellow-600/70 group-hover:bg-yellow-600 shrink-0" />
                  ) : (
                    <div className="flex items-center gap-[4px] sm:gap-[5px] shrink-0">
                      <span className="w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full bg-white/20 group-hover:bg-white/50 shrink-0" />
                      <span className="w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rotate-45 bg-white/20 group-hover:bg-white/50 shrink-0" />
                    </div>
                  )}\`;

const repl2 = \`{item.type === "salvezza" ? (
                    <span onClick={(e) => { if (isEditMode) { e.stopPropagation(); const c = char.dndProficiencies?.saves || []; const h = c.includes(charKey); updateDeep("dndProficiencies", "saves", h ? c.filter(k => k !== charKey) : [...c, charKey]); } }}
                      className={\\\`w-[6px] h-[6px] sm:w-[8px] sm:h-[8px] rounded-full shrink-0 transition-all \\\${isEditMode ? "cursor-pointer hover:scale-125" : ""} \\\${char.dndProficiencies?.saves?.includes(charKey) ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]" : "bg-white/10 hover:bg-white/30"}\\\`} />
                  ) : (
                    <div className="flex items-center gap-[4px] sm:gap-[5px] shrink-0">
                      <span onClick={(e) => { if(isEditMode) { e.stopPropagation(); const c = char.dndProficiencies?.skills||[]; const he = char.dndProficiencies?.expertise||[]; const h = c.includes(item.name); updateDeep("dndProficiencies","skills", h ? c.filter(n=>n!==item.name) : [...c, item.name]); updateDeep("dndProficiencies","expertise", h ? he.filter(n=>n!==item.name) : he); } }}
                        className={\\\`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full shrink-0 transition-all \\\${isEditMode ? "cursor-pointer hover:scale-125" : ""} \\\${char.dndProficiencies?.skills?.includes(item.name) ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]" : "bg-white/10 hover:bg-white/30"}\\\`} />
                      <span onClick={(e)=> { if(isEditMode){ e.stopPropagation(); const c = char.dndProficiencies?.skills||[]; const he = char.dndProficiencies?.expertise||[]; if(!c.includes(item.name)) return; updateDeep("dndProficiencies","expertise", he.includes(item.name) ? he.filter(n=>n!==item.name) : [...he, item.name]); } }}
                        className={\\\`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rotate-45 shrink-0 transition-all \\\${isEditMode ? (char.dndProficiencies?.skills?.includes(item.name) ? "cursor-pointer hover:scale-125" : "cursor-not-allowed opacity-50") : ""} \\\${char.dndProficiencies?.expertise?.includes(item.name) ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]" : "bg-white/10 hover:bg-white/30"}\\\`} />
                    </div>
                  )}\`;

if (code.includes(oldTarget2)) {
    code = code.replace(oldTarget2, repl2);
}

fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log("Updated Proficiencies logic!");
