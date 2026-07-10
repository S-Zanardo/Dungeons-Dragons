const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(
    /\{\!isRolling && \(\s*<motion\.div\s*initial=\{\{ opacity: 0, scale: 0\.8 \}\}/g,
    '{!isRolling && rollResult && (\n              <motion.div\n                initial={{ opacity: 0, scale: 0.8 }}'
);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
