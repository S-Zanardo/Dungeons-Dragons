const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// SECTION 1: RAZZA
file = file.replace(
  /<div className="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans border-b border-white\/5 pb-1 select-none">\s*Privilegi di razza: \{char.heritage \|\| "Razza"\}\s*<\/div>/,
  '<div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1"><span className="text-[10px] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">{char.heritage || "Razza"}</span></div><div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">Privilegi di razza: {char.heritage || "Razza"}</div>'
);

// SECTION 3: PERSONALIZZATI
file = file.replace(
  /\{isFilterActive\("personalizzato"\) && \(\s*<div className="flex flex-col gap-2">\s*<div className="text-\[9px\] uppercase tracking-wider text-yellow-600\/70 font-black font-sans border-b border-white\/5 pb-1 select-none">\s*Altri Privilegi & Tratti\s*<\/div>/,
  '{isFilterActive("personalizzato") && filteredCustomList.length > 0 && (<div className="flex flex-col gap-2"><div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1"><span className="text-[10px] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">Altri Privilegi & Tratti</span></div>'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
