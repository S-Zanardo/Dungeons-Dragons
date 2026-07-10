const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(
  /class="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans block mb-1 mt-3 first:mt-0"/g,
  'class="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 mb-2 mt-3 block first:mt-0 select-none"'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
