const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

// Update AccordionWeaponsList signature
let target = `const AccordionWeaponsList = ({
  weapons,
  char,
  computedCharacterTraits,
  rollAttack,
  setWeaponForDamage,
  handleToggleWeaponMode,
  handleSetWeaponTrait,`;
let replacement = `const AccordionWeaponsList = ({
  weapons,
  char,
  computedCharacterTraits,
  rollAttack,
  setWeaponForDamage,
  handleToggleWeaponMode,
  handleSetWeaponTrait,
  getWeaponModifiers,`;
file = file.replace(target, replacement);

// Update AccordionWeaponsList usage in CharacterSheetView
target = `<AccordionWeaponsList
                weapons={weapons}
                char={char}
                computedCharacterTraits={computedCharacterTraits}
                rollAttack={rollAttack}
                setWeaponForDamage={setWeaponForDamage}
                handleToggleWeaponMode={handleToggleWeaponMode}
                handleSetWeaponTrait={handleSetWeaponTrait}
                toggleWeaponDurabilityState={toggleWeaponDurabilityState}
                setAmmo={setAmmo}
              />`;
replacement = `<AccordionWeaponsList
                weapons={weapons}
                char={char}
                computedCharacterTraits={computedCharacterTraits}
                rollAttack={rollAttack}
                setWeaponForDamage={setWeaponForDamage}
                handleToggleWeaponMode={handleToggleWeaponMode}
                handleSetWeaponTrait={handleSetWeaponTrait}
                toggleWeaponDurabilityState={toggleWeaponDurabilityState}
                setAmmo={setAmmo}
                getWeaponModifiers={getWeaponModifiers}
              />`;
file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Passed getWeaponModifiers to AccordionWeaponsList");
