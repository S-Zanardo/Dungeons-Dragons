const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `      const properties = weapon?.properties || weapon?.originalCard?.raw?.properties || [];
      const isMelee = properties.includes("Mischia") || !properties.includes("Distanza");`;

const replacement = `      const rawProps = weapon?.properties || weapon?.originalCard?.raw?.properties || [];
      const properties = Array.isArray(rawProps) ? rawProps : (typeof rawProps === 'string' ? rawProps.split(',') : []);
      const typeStr = (weapon?.type || weapon?.originalCard?.raw?.type || "").toLowerCase();
      const isRanged = weapon?.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
          const lower = p.trim().toLowerCase();
          return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
      });
      const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed isMelee logic in DamageRollModal");
