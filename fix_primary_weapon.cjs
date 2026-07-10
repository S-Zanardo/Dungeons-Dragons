const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/setViewingEcho,\n  getWeaponModifiers,\n\}: any\) => \{/, 'setViewingEcho,\n  getWeaponModifiers,\n  primaryWeapon,\n}: any) => {');

file = file.replace(/setViewingEcho=\{setViewingEcho\}\n                        getWeaponModifiers=\{getWeaponModifiers\}/, 'setViewingEcho={setViewingEcho}\n                        getWeaponModifiers={getWeaponModifiers}\n                        primaryWeapon={primaryWeapon}');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
