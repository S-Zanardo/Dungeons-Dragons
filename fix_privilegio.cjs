const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/Privilegio d’Ombra/, '{selectedEchoIndex === "main" ? "Privilegio dell\\'Eco" : "Privilegio d\\'Ombra"}');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
