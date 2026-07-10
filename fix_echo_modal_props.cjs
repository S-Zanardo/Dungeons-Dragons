const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/char\.customWeaponsBoxes\?\.\[selectedEcho\]\?\.title \|\| \`Echo \(\$\{selectedEcho \+ 1\}\)\`/, 'char.customWeaponsBoxes?.[selectedEcho]?.title || `Ombra (${selectedEcho + 1})`');

file = file.replace(/subtitle="Azioni dell'Ombra"/, 'subtitle={selectedEcho === "main" ? "Azioni dell\\'Eco" : "Azioni dell\\'Ombra"}');

file = file.replace(/alert\("Nessuna arma principale impostata per l'attacco dell'Ombra!"\);/, 'alert(`Nessuna arma principale impostata per l\\'attacco ${selectedEcho === "main" ? "dell\\'Eco" : "dell\\'Ombra"}!`);');
file = file.replace(/alert\("Nessuna arma principale impostata per il danno dell'Ombra!"\);/, 'alert(`Nessuna arma principale impostata per il danno ${selectedEcho === "main" ? "dell\\'Eco" : "dell\\'Ombra"}!`);');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
