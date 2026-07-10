const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(
  '  Guerriero: ["Campione", "Maestro di Battaglia", "Cavaliere Mistico"],',
  '  Guerriero: ["Campione", "Maestro di Battaglia", "Cavaliere Mistico", "Cavaliere dell\'Eco"],'
);

const fetchSubclassTarget = `        (char.classes || []).forEach((c: any) => {
          if (c.name === "Barbaro" && c.subclass) {
             const url = \`https://raw.githubusercontent.com/S-Zanardo/D-D/main/Cammino_Barbaro/\${encodeURIComponent(c.subclass)}?t=\` + Date.now();
             subclassFetchPromises.push(fetch(url).catch(() => null));
             subclassInfos.push({ className: c.name, subclass: c.subclass, index: subclassFetchPromises.length - 1 });
          }
        });`;

const fetchSubclassReplacement = `        (char.classes || []).forEach((c: any) => {
          if (c.name === "Barbaro" && c.subclass) {
             const url = \`https://raw.githubusercontent.com/S-Zanardo/D-D/main/Cammino_Barbaro/\${encodeURIComponent(c.subclass)}?t=\` + Date.now();
             subclassFetchPromises.push(fetch(url).catch(() => null));
             subclassInfos.push({ className: c.name, subclass: c.subclass, index: subclassFetchPromises.length - 1 });
          }
          if (c.name === "Guerriero" && c.subclass) {
             let fileName = c.subclass;
             if (c.subclass === "Cavaliere dell'Eco") fileName = "Echo Knight";
             const url = \`https://raw.githubusercontent.com/S-Zanardo/D-D/main/Archetipo_Marziale/\${encodeURIComponent(fileName)}?t=\` + Date.now();
             subclassFetchPromises.push(fetch(url).catch(() => null));
             subclassInfos.push({ className: c.name, subclass: c.subclass, index: subclassFetchPromises.length - 1 });
          }
        });`;

file = file.replace(fetchSubclassTarget, fetchSubclassReplacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
