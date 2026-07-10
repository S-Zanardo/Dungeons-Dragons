const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(
  /class="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans block mb-1 mt-1.5"/g,
  'class="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans block mb-1 mt-3 first:mt-0"'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
