const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `              characteristicMod={w ? getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0)) : 0}`;

const replacement = `              characteristicMod={
                w
                  ? item.label === "ARMA SECONDARIA"
                    ? (getWeaponModifiers(w).offhandModifierAllow
                        ? getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0))
                        : Math.min(0, getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0)))) + getWeaponModifiers(w).damageBonus
                    : getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0)) + getWeaponModifiers(w).damageBonus
                  : 0
              }`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed AccordionWeaponsList characteristicMod damageBonus");
