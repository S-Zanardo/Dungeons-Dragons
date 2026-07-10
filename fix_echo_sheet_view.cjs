const fs = require('fs');
let file = fs.readFileSync('components/EchoSheetView.tsx', 'utf8');

file = file.replace(/selectedEcho,\n  selectedEcho,/, 'selectedEcho,');
file = file.replace(/selectedEcho\?: number \| "main" \| null;\n  selectedEcho\?: number \| "main" \| null;/, 'selectedEcho?: number | "main" | null;');

fs.writeFileSync('components/EchoSheetView.tsx', file, 'utf8');
