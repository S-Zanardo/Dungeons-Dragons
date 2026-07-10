const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `                                        const chosenOption = char.featureChoices?.[item.choiceKey];
                                        if (chosenOption) {
                                          if (item.title === "Spirito Totemico (Scelta)") {
                                            let prefix = "di ";
                                            const lower = chosenOption.toLowerCase();
                                            if (lower === "orso" || lower === "aquila" || lower === "alce") prefix = "dell'";
                                            else if (lower === "lupo" || lower === "cinghiale") prefix = "del ";
                                            else if (lower === "tigre" || lower === "pantera") prefix = "della ";
                                            
                                            displayTitle = \`Spirito Totemico \${prefix}\${chosenOption}\`;
                                            titleColor = "text-white";
                                            
                                            if (!isEditMode) {
                                              const optDetails = item.options.find((o: any) => o.name === chosenOption);
                                              if (optDetails) {
                                                displayDesc = optDetails.description;
                                                displayOptions = null;
                                              }
                                            }
                                          } else {
                                            displayTitle = item.title.replace("(Scelta)", \`(\${chosenOption})\`);
                                            titleColor = "text-yellow-600";
                                          }
                                        } else {
                                          displayTitle = item.title.replace("(Scelta)", "(Fai la tua scelta)");
                                        }`;

const replacement = `                                        const chosenOption = char.featureChoices?.[item.choiceKey];
                                        if (chosenOption) {
                                          if (item.title === "Spirito Totemico (Scelta)") {
                                            let prefix = "di ";
                                            const lower = chosenOption.toLowerCase();
                                            if (lower === "orso" || lower === "aquila" || lower === "alce") prefix = "dell'";
                                            else if (lower === "lupo" || lower === "cinghiale") prefix = "del ";
                                            else if (lower === "tigre" || lower === "pantera") prefix = "della ";
                                            
                                            displayTitle = \`Spirito Totemico \${prefix}\${chosenOption}\`;
                                            titleColor = "text-white";
                                            
                                            if (!isEditMode) {
                                              const optDetails = item.options.find((o: any) => o.name === chosenOption);
                                              if (optDetails) {
                                                displayDesc = optDetails.description;
                                                displayOptions = null;
                                              }
                                            }
                                          } else if (item.title === "Stile di Combattimento (Scelta)") {
                                            displayTitle = "Stile di Combattimento";
                                            titleColor = "text-white";
                                            
                                            if (!isEditMode) {
                                              const optDetails = item.options.find((o: any) => o.name === chosenOption);
                                              if (optDetails) {
                                                displayDesc = \`<strong class="text-yellow-500 font-bold tracking-wide block mb-1 text-[11px] uppercase">\${chosenOption}</strong>\${optDetails.description}\`;
                                                displayOptions = null;
                                              }
                                            }
                                          } else {
                                            displayTitle = item.title.replace("(Scelta)", \`(\${chosenOption})\`);
                                            titleColor = "text-yellow-600";
                                          }
                                        } else {
                                          if (item.title === "Stile di Combattimento (Scelta)") {
                                            displayTitle = "Stile di Combattimento";
                                          } else {
                                            displayTitle = item.title.replace("(Scelta)", "(Fai la tua scelta)");
                                          }
                                        }`;

file = file.replace(target, replacement);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
