const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = 'displayDesc = `<strong class="text-[9px] uppercase tracking-wider text-white/70 font-black font-sans border-b border-white/5 pb-1 mb-2 mt-3 block first:mt-0 select-none">${chosenOption}</strong>${optDetails.description}`;';
const repStr = 'displayDesc = `<strong class="text-[9.5px] sm:text-[10px] uppercase tracking-widest text-white font-black font-sans border-b border-white/10 pb-1 block mb-1 mt-2 first:mt-0 select-none">${chosenOption}</strong>${optDetails.description}`;';

if (file.includes(targetStr)) {
  file = file.replace(targetStr, repStr);
  fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
} else {
  console.log("NOT FOUND");
}
