const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(
  /'<strong class="text-white font-black tracking-wide">\$1<\/strong>'/g,
  "'<strong class=\"text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans block mb-1 mt-1.5\">$1</strong>'"
);

file = file.replace(
  /<strong class="text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-wider block mb-1 mt-1.5 font-cinzel">\$\{chosenOption\}<\/strong>/g,
  '<strong class="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans block mb-1 mt-1.5">${chosenOption}</strong>'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
