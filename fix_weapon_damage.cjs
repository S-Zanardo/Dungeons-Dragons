const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/setWeaponForDamage\(primaryWeapon\);/, 'setWeaponForDamage({ ...primaryWeapon, isEchoAttack: "main" });');
file = file.replace(/isEchoAttack: true,/, 'isEchoAttack: selectedEcho !== null ? selectedEcho : true,');

const rep = `{weapon.isEchoAttack ? (weapon.isEchoAttack === "main" ? "dell'Eco" : "dell'Ombra") : weapon.name}`;
file = file.replace(/\{weapon\.isEchoAttack \? "dell'Echo" : weapon\.name\}/, rep);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
