const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

const targetStr = "                  {/* Sub-colonna destra: una lista unica di tiri salvezza e abilità divisi solo dal nome caratteristica */}";
const endStr = "                  </div>\n                </div>\n              </motion.div>\n            )}";

const startIndex = code.indexOf(targetStr);
const endIndex = code.indexOf(endStr, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
  const newSubCol = `                  {/* Sub-colonna destra: una lista unica di tiri salvezza e abilità divisi solo dal nome caratteristica */}
                  <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl pt-[4px] pb-[4px] px-2.5 sm:pt-[5px] sm:pb-[5px] sm:px-3 flex flex-col select-none h-full overflow-hidden min-h-[0]">
                    {(() => {
                      const flattenedItems: any[] = [];
                      Object.keys(DND_CHARACTERISTICS).forEach((k) => {
                        const value = computedCharacterTraits[k];
                        const baseValue = char.traits[k];
                        const currentVal =
                          Number(baseValue !== undefined ? baseValue : value) ||
                          0;
                        const dndScore = getDnDScore(currentVal);
                        const dndMod = getDnDModifier(dndScore);
                        const charInfo = DND_CHARACTERISTICS[k];

                        // Divider
                        flattenedItems.push({
                          isDivider: true,
                          key: \`divider-\${k}\`,
                          name: charInfo.name,
                        });

                        const items = [
                          { name: "Tiro Salvezza", type: "salvezza" },
                          ...charInfo.skills.map((s) => ({
                            name: s,
                            type: "skill",
                          })),
                        ];

                        items.forEach((item, index) => {
                          flattenedItems.push({
                            isDivider: false,
                            key: \`item-\${k}-\${index}\`,
                            charKey: k,
                            charInfo,
                            item,
                            dndMod,
                          });
                        });
                      });

                      const itemTextSize = "text-[9px] xl:text-[9.5px]";
                      const itemPadding = "flex-1 px-1.5 flex items-center justify-between";

                      return flattenedItems.map((flatItem) => {
                        if (flatItem.isDivider) {
                          return (
                            <div
                              key={flatItem.key}
                              className="text-[8.5px] sm:text-[9.5px] md:text-[10px] tracking-wider text-yellow-600 font-cinzel font-black uppercase border-b border-white/5 pb-[1px] pt-[3px] first:pt-0 mb-[1px] select-none shrink-0"
                            >
                              {flatItem.name}
                            </div>
                          );
                        }

                        const { item, dndMod, charInfo } = flatItem;
                        const formattedMod = dndMod >= 0 ? \`+\${dndMod}\` : \`\${dndMod}\`;

                        return (
                          <div
                            key={flatItem.key}
                            onClick={() => {
                              if (!isEditMode && setDiceModal) {
                                setDiceModal({
                                  open: true,
                                  trait: \`\${charInfo.abbr} (\${item.name})\`,
                                  mod: dndMod,
                                });
                              }
                            }}
                            className={\`group flex items-center justify-between rounded-md border transition-all duration-200 min-h-[0] mb-[1px] last:mb-0 \${itemPadding} \${itemTextSize} \${
                              isEditMode
                                ? "bg-white/[0.01] border-white/5 cursor-default"
                                : "bg-white/[0.03] border-white/5 hover:border-yellow-600/30 hover:bg-yellow-600/[0.04] cursor-pointer"
                            }\`}
                          >
                            <div className="flex items-center gap-1.5 min-w-[0] h-full">
                              {item.type === "salvezza" ? (
                                <span className="w-[4.5px] h-[4.5px] rounded-full bg-yellow-600/70 group-hover:bg-yellow-600 shrink-0" />
                              ) : (
                                <div className="flex items-center gap-[3px] shrink-0">
                                  <span className="w-[4.5px] h-[4.5px] rounded-full bg-white/20 group-hover:bg-white/50 shrink-0" />
                                  <span className="w-[4.5px] h-[4.5px] rotate-45 bg-white/20 group-hover:bg-white/50 shrink-0" />
                                </div>
                              )}
                              <span
                                className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                                  isEditMode
                                    ? item.type === "salvezza"
                                      ? "text-yellow-600/30"
                                      : "text-white/20"
                                    : item.type === "salvezza"
                                      ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                                      : "text-white/80 group-hover:text-white"
                                }\`}
                              >
                                {item.name}
                              </span>
                            </div>
                            <span
                              className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                                isEditMode
                                  ? item.type === "salvezza"
                                    ? "text-yellow-600/30"
                                    : "text-white/20"
                                  : item.type === "salvezza"
                                    ? "text-yellow-600 group-hover:text-yellow-500"
                                    : "text-white/60 group-hover:text-white"
                              }\`}
                            >
                              {formattedMod}
                            </span>
                          </div>
                        );
                      });
                    })()}
`;
  code = code.substring(0, startIndex) + newSubCol + code.substring(endIndex);
  fs.writeFileSync('./components/CharacterSheetView.tsx', code);
  console.log("Updated unified list to flat list!");
} else {
  console.log("Indices not found", startIndex, endIndex);
}
