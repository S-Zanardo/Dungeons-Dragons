const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `                      <div className="text-white text-xs">
                          {rangedWeapon && "Ranged Props: " + JSON.stringify(rangedWeapon.properties || rangedWeapon.originalCard?.raw?.properties) + " isRanged:" + ((rangedWeapon.properties || rangedWeapon.originalCard?.raw?.properties || []).some((p) => p.trim().toLowerCase().includes("distanza"))) + " attBon:" + getWeaponModifiers(rangedWeapon).attackBonus + " selected:" + JSON.stringify(Object.values(char.featureChoices || {}))}
                      </div>`;

file = file.replace(target, "");

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Removed debug");
