const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `                                  : (char.dndArmorClass !== undefined ? char.dndArmorClass : 10) + fightingStyleAcBonus`;

const replacement = `                                  : (char.dndArmorClass ? char.dndArmorClass : 10) + fightingStyleAcBonus`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed AC zero logic");
