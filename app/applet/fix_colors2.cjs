const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

code = code.replace(
  /className=\{`h-9 sm:h-10 shrink-0 w-full rounded-xl border bg-black\/40 flex items-center justify-center transition-all duration-300 overflow-hidden \$\{\n\s*isEditMode \? "border-yellow-600\/40" : "border-white\/5"\n\s*\}\`\}/g,
  'className={`h-9 sm:h-10 shrink-0 w-full rounded-xl border bg-black/40 flex items-center justify-center transition-all duration-300 overflow-hidden ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-sm"}`}'
);

code = code.replace(
  /className=\{`h-\[22px\] sm:h-\[26px\] md:h-\[28px\] w-full rounded-lg border bg-black\/40 flex items-center justify-center transition-all duration-300 overflow-hidden shrink-0 \$\{\n\s*isEditMode\n\s*\? "border-yellow-600\/40"\n\s*: "border-white\/5"\n\s*\}\`\}/g,
  'className={`h-[22px] sm:h-[26px] md:h-[28px] w-full rounded-lg border bg-black/40 flex items-center justify-center transition-all duration-300 overflow-hidden shrink-0 ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-sm"}`}'
);

fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log("Replaced colors");
