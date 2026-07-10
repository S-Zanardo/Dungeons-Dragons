const fs = require('fs');
let file = fs.readFileSync('components/EchoSheetView.tsx', 'utf8');

file = file.replace(/interface EchoSheetViewProps \{/, 'interface EchoSheetViewProps {\n  selectedEcho?: number | "main" | null;');
file = file.replace(/export const EchoSheetView: React\.FC<EchoSheetViewProps> = \(\{/, 'export const EchoSheetView: React.FC<EchoSheetViewProps> = ({\n  selectedEcho,');

const replacement = `<h2 className="text-[10px] sm:text-[11px] font-bold text-yellow-600 uppercase tracking-widest font-cinzel leading-none">{selectedEcho === "main" ? "Scheda dell\\'Eco" : "Scheda dell\\'Ombra"}</h2>`;
file = file.replace(/<h2 className="text-\[10px\] sm:text-\[11px\] font-bold text-yellow-600 uppercase tracking-widest font-cinzel leading-none">Scheda dell'Ombra<\/h2>/, replacement);

file = file.replace(/alt="Ombra"/, 'alt={selectedEcho === "main" ? "Eco" : "Ombra"}');

fs.writeFileSync('components/EchoSheetView.tsx', file, 'utf8');
