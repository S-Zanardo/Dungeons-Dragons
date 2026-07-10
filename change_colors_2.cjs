const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// Razza
file = file.replace(
  /<div className="flex items-center justify-between w-full shrink-0 border-b border-white\/5 pb-1.5 mt-2 mb-1"><span className="text-\[10px\] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">\{char.heritage \|\| "Razza"\}<\/span><\/div><div className="text-\[9px\] uppercase tracking-wider text-white\/70 font-black font-sans border-b border-white\/5 pb-1 select-none">Privilegi di razza: \{char.heritage \|\| "Razza"\}<\/div>/g,
  '<div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1"><span className="text-[10px] sm:text-xs font-black font-cinzel text-white uppercase tracking-widest">{char.heritage || "Razza"}</span></div><div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">Privilegi di razza: {char.heritage || "Razza"}</div>'
);

// Classe title
file = file.replace(
  /<span className="text-\[10px\] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">\s*\{className\}\s*<\/span>/g,
  '<span className="text-[10px] sm:text-xs font-black font-cinzel text-white uppercase tracking-widest">\n                                        {className}\n                                      </span>'
);

// Classe subtitle
file = file.replace(
  /<div className="text-\[9px\] uppercase tracking-wider text-white\/70 font-black font-sans border-b border-white\/5 pb-1 select-none">\s*Privilegi di Classe: \{className\} Livello \{level\}\s*<\/div>/g,
  '<div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">\n                                      Privilegi di Classe: {className} Livello {level}\n                                    </div>'
);

// Custom title
file = file.replace(
  /<span className="text-\[10px\] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">Altri Privilegi & Tratti<\/span>/g,
  '<span className="text-[10px] sm:text-xs font-black font-cinzel text-white uppercase tracking-widest">Altri Privilegi & Tratti</span>'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
