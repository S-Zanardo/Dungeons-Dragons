const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const acTarget1 = `{isEditMode ? (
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
                    )}`;

const acRep1 = `<span className="font-cinzel font-bold text-[11px] xs:text-[14px] sm:text-[16px] text-white drop-shadow-md">
                        {14 + (char.proficiency?.current || 2)}
                      </span>`;

file = file.replace(acTarget1, acRep1);

const acTarget2 = `{isEditMode ? (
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
                    )}`;

const acRep2 = `<span className="font-cinzel font-bold text-[8px] xs:text-[9px] sm:text-[11px] text-white drop-shadow-md">
                        {14 + (char.proficiency?.current || 2)}
                      </span>`;

file = file.replace(acTarget2, acRep2);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
