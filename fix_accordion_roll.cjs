const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `              onRollDamage={() => setWeaponForDamage(w)}`;

const replacement = `              onRollDamage={() => setWeaponForDamage(item.label === "ARMA SECONDARIA" ? {...w, isSecondary: true} : w)}`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed AccordionWeaponsList onRollDamage isSecondary");
