const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// Privilege box color
file = file.replace(/border-blue-500\/40 bg-blue-950\/\[0\.1\] hover:border-blue-500\/60/g, 'border-cyan-500/25 bg-cyan-950/[0.015] hover:border-cyan-500/40');

// Shield box main echo color
file = file.replace(/bg-blue-950\/\[0\.1\] border-blue-500\/40 shadow-\[0_0_15px_rgba\(59,130,246,0\.1\)\]/g, 'bg-cyan-950/[0.015] border-cyan-500/25 shadow-[0_0_15px_rgba(6,182,212,0.1)]');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
