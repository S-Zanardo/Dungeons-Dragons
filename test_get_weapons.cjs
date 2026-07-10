const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `    const activeWeapons = char.weapons?.filter((weapon: any) => weapon.activeSlot === "primary" || weapon.activeSlot === "secondary") || [];`;

const replacement = `    const activeWeapons = char.weapons?.filter((weapon: any) => {
        if (weapon.activeSlot !== "primary" && weapon.activeSlot !== "secondary") return false;
        const cat = (weapon.category || weapon.originalCard?.raw?.category || "").toLowerCase();
        const typeStr = (weapon.type || weapon.originalCard?.raw?.type || "").toLowerCase();
        const wName = (weapon.name || "").toLowerCase();
        if (cat.includes("scudo") || typeStr.includes("scudo") || wName.includes("scudo")) return false;
        return true;
    }) || [];`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed activeWeapons in getWeaponModifiers");
