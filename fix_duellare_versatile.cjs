const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `    const isTwoHanded = properties.some((p: string) => p.trim().toLowerCase().includes("due mani"));`;

const replacement = `    const isTwoHandedProp = properties.some((p: string) => p.trim().toLowerCase().includes("due mani"));
    const isTwoHandedMode = char.weaponModes?.[w.id] || false;
    const isTwoHanded = isTwoHandedProp || isTwoHandedMode;`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed Duellare with versatile weapons");
