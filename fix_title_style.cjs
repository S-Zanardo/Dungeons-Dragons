const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(
  /\<strong class=\"text-yellow-500 font-bold tracking-wide block mb-1 text-\[11px\] uppercase\"\>\$\{chosenOption\}\<\/strong\>/g,
  '<strong class="text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-wider block mb-1 mt-1.5">${chosenOption}</strong>'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
