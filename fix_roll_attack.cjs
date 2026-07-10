const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/rollAttack = \(w: Weapon, isEchoAttack: boolean = false\) => \{/, 'rollAttack = (w: Weapon, isEchoAttack: any = false) => {');

const traitRep = 'trait: isEchoAttack ? (isEchoAttack === "main" ? `Attacco Eco` : `Attacco Ombra`) : (REVERSE_TRAIT_MAP[w.trait] || w.trait),';
file = file.replace(/trait: isEchoAttack \? \`Attacco Echo\` : \(REVERSE_TRAIT_MAP\[w\.trait\] \|\| w\.trait\),/, traitRep);

const weaponNameRep = `weaponName: isEchoAttack ? (isEchoAttack === "main" ? "dell'Eco" : "dell'Ombra") : w.name,`;
file = file.replace(/weaponName: isEchoAttack \? "dell'Echo" : w\.name,/, weaponNameRep);

file = file.replace(/rollAttack\(primaryWeapon, true\);/, 'rollAttack(primaryWeapon, selectedEcho !== null ? selectedEcho : true);');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
