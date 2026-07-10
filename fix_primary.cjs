const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/  setViewingEcho,\n\}: any\) => \{/, '  setViewingEcho,\n  primaryWeapon,\n}: any) => {');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
