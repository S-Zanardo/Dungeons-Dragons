const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `        <DamageRollModal
          isOpen={!!weaponForDamage}
          onClose={() => setWeaponForDamage(null)}
          weapon={weaponForDamage}`;

const replacement = `        <DamageRollModal
          isOpen={!!weaponForDamage}
          onClose={() => setWeaponForDamage(null)}
          weapon={weaponForDamage}
          char={char}
          fetchedFightingStyles={fetchedFightingStyles}`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Added char and fetchedFightingStyles to DamageRollModal");
