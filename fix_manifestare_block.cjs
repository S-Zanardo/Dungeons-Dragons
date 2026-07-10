const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// Add state
const stateTarget = `  const [showEchoAttackModal, setShowEchoAttackModal] = useState<boolean>(false);`;
const stateRep = `  const [showEchoAttackModal, setShowEchoAttackModal] = useState<boolean>(false);
  const [showManifestareEcoBlockedModal, setShowManifestareEcoBlockedModal] = useState<boolean>(false);`;
file = file.replace(stateTarget, stateRep);

// Modify onClick
const onClickTarget = `                                                  onClick={() => {
                                                    setChar((p: any) => ({
                                                      ...p,
                                                      manifestare_eco_active: !p.manifestare_eco_active,
                                                      main_echo: !p.manifestare_eco_active ? { ...(p.main_echo || {}), dead: false, counter: 1 } : p.main_echo
                                                    }));
                                                  }}`;

const onClickRep = `                                                  onClick={() => {
                                                    const isArmyActive = char.army_of_shadow_used && [0, 1, 2, 3].some(i => !char.customWeaponsBoxes?.[i]?.dead);
                                                    if (!char.manifestare_eco_active && isArmyActive) {
                                                      setShowManifestareEcoBlockedModal(true);
                                                    } else {
                                                      setChar((p: any) => ({
                                                        ...p,
                                                        manifestare_eco_active: !p.manifestare_eco_active,
                                                        main_echo: !p.manifestare_eco_active ? { ...(p.main_echo || {}), dead: false, counter: 1 } : p.main_echo
                                                      }));
                                                    }
                                                  }}`;
file = file.replace(onClickTarget, onClickRep);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
