const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `                      {rangedWeapon ? (
                        <HorizontalWeaponCard`;
const replacement = `                      <div className="text-white text-xs">
                          {rangedWeapon && "Ranged Props: " + JSON.stringify(rangedWeapon.properties || rangedWeapon.originalCard?.raw?.properties) + " isRanged:" + ((rangedWeapon.properties || rangedWeapon.originalCard?.raw?.properties || []).some((p) => p.trim().toLowerCase().includes("distanza"))) + " attBon:" + getWeaponModifiers(rangedWeapon).attackBonus + " selected:" + JSON.stringify(Object.values(char.featureChoices || {}))}
                      </div>
                      {rangedWeapon ? (
                        <HorizontalWeaponCard`;

file = file.replace(target, replacement);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Added debug for ranged weapon");
