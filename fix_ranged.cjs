const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `    const isRanged = properties.some((p: string) => p.trim().toLowerCase().includes("distanza"));
    const isMelee = properties.some((p: string) => p.trim().toLowerCase().includes("mischia")) || !isRanged;`;

const replacement = `    const typeStr = (w.type || w.originalCard?.raw?.type || "").toLowerCase();
    const isRanged = w.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
        const lower = p.trim().toLowerCase();
        return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
    });
    const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed isRanged logic");
