const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// formatDescHtml
file = file.replace(
  /'<strong class="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans border-b border-white\/5 pb-1 mb-2 mt-3 block first:mt-0 select-none">\$1<\/strong>'/g,
  "'<strong class=\"text-[9px] uppercase tracking-wider text-white/70 font-black font-sans border-b border-white/5 pb-1 mb-2 mt-3 block first:mt-0 select-none\">$1</strong>'"
);

// Stile di Combattimento
file = file.replace(
  /<strong class="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans border-b border-white\/5 pb-1 mb-2 mt-3 block first:mt-0 select-none">\$\{chosenOption\}<\/strong>/g,
  '<strong class="text-[9px] uppercase tracking-wider text-white/70 font-black font-sans border-b border-white/5 pb-1 mb-2 mt-3 block first:mt-0 select-none">${chosenOption}</strong>'
);

// Privilegi di Razza / className
// The user says: 
// - la scritta del nome della razza (example "Mezzorco") con lo stesso carattere, dimensione e colore della scritta "Privilegi & Tratti" -> wait, they said "lo stesso carattere, dimensione e colore della scritta privilegi & tratti" for the title.
// Ah, the title "Privilegi & Tratti" is: `text-[10px] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest`
// And for the subheaders they want white instead of gold. "le scritte appena inserite le voglio in bianco anzichè in oro"
// Let's re-read carefully: "le scritte appena inserite le voglio in bianco anzichè in oro" (the writings just inserted I want them in white instead of gold).
// The writings just inserted were:
// 1. The Heritage name (Mezzorco) - they explicitly asked it to be "stesso carattere, dimensione e colore della scritta privilegi & tratti" (which is gold, cinzel). Did I make it gold? Yes.
// Wait, the new prompt says "le scritte appena inserite le voglio in bianco anzichè in oro". They probably mean "Privilegi di razza: Razza", "Privilegi di Classe: Guerriero Livello 1", "Altri Privilegi & Tratti" (the small headers we inserted).
// Wait, let's check what I inserted. I inserted:
// `<div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">Privilegi di razza: ...</div>`
// Let's replace `text-yellow-600/70` with `text-white/70` in those `text-[9px]` elements.

file = file.replace(
  /className="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans border-b border-white\/5 pb-1 select-none"/g,
  'className="text-[9px] uppercase tracking-wider text-white/70 font-black font-sans border-b border-white/5 pb-1 select-none"'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
