const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

console.log(file.includes('char.manifestare_eco_active'));
