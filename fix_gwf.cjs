const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target1 = `  if (!isOpen || !weapon || effDamageRows.length === 0) return null;`;

const replacement1 = `  const hasGreatWeaponFighting = useMemo(() => {
    if (!weapon || !char?.featureChoices || !fetchedFightingStyles) return false;
    const selectedStyles = Object.values(char.featureChoices || {});
    const gwfStyle = fetchedFightingStyles.find((style: any) => 
      selectedStyles.includes(style.name) && (style.id === "DD_STYLE_GREAT_WEAPON_FIGHTING" || style.name === "Combattimento con Armi Possenti")
    );
    if (!gwfStyle) return false;

    const rawProps = weapon.properties || weapon.originalCard?.raw?.properties || [];
    const properties = Array.isArray(rawProps) ? rawProps : (typeof rawProps === 'string' ? rawProps.split(',') : []);
    const typeStr = (weapon.type || weapon.originalCard?.raw?.type || "").toLowerCase();
    
    const isRanged = weapon.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
        const lower = p.trim().toLowerCase();
        return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
    });
    const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));
    
    const isTwoHandedProp = properties.some((p: string) => p.trim().toLowerCase().includes("due mani"));
    const isVersatileProp = properties.some((p: string) => p.trim().toLowerCase().includes("versatile"));
    const isTwoHandedMode = char.weaponModes?.[weapon.id] || false;
    const isTwoHanded = isTwoHandedProp || (isVersatileProp && isTwoHandedMode);

    return isMelee && isTwoHanded;
  }, [weapon, char, fetchedFightingStyles]);

  if (!isOpen || !weapon || effDamageRows.length === 0) return null;`;

file = file.replace(target1, replacement1);

const target2 = `      let finalDice: number[] = [];
      if (hasAdvantage) {
        faces = weapon?.damageDiceFace || 8;
        totalMod = weapon?.damageFlatBonus || 0;
        isAdvantageRoll = true;
        d1 = Math.floor(Math.random() * faces) + 1;
        d2 = Math.floor(Math.random() * faces) + 1;
        rawTotal = Math.max(d1, d2);
      } else {
        effDamageRows.forEach((r: any) => {
          totalMod += (r.mod || 0) + (r.mod2 || 0);
        });
        effDamageRows.forEach((r: any) => {
          const f = parseInt(r.die.replace(/[dD]/, "")) || 0;
          const count = r.count || 0;
          for (let i = 0; i < count; i++) {
            const roll = Math.floor(Math.random() * f) + 1;
            finalDice.push(roll);
            rawTotal += roll;
          }
        });
      }`;

const replacement2 = `      let finalDice: number[] = [];
      if (hasAdvantage) {
        faces = weapon?.damageDiceFace || 8;
        totalMod = weapon?.damageFlatBonus || 0;
        isAdvantageRoll = true;
        d1 = Math.floor(Math.random() * faces) + 1;
        if (hasGreatWeaponFighting && (d1 === 1 || d1 === 2)) d1 = Math.floor(Math.random() * faces) + 1;
        d2 = Math.floor(Math.random() * faces) + 1;
        if (hasGreatWeaponFighting && (d2 === 1 || d2 === 2)) d2 = Math.floor(Math.random() * faces) + 1;
        rawTotal = Math.max(d1, d2);
      } else {
        effDamageRows.forEach((r: any) => {
          totalMod += (r.mod || 0) + (r.mod2 || 0);
        });
        effDamageRows.forEach((r: any) => {
          const f = parseInt(r.die.replace(/[dD]/, "")) || 0;
          const count = r.count || 0;
          for (let i = 0; i < count; i++) {
            let roll = Math.floor(Math.random() * f) + 1;
            if (hasGreatWeaponFighting && (roll === 1 || roll === 2)) {
                roll = Math.floor(Math.random() * f) + 1;
            }
            finalDice.push(roll);
            rawTotal += roll;
          }
        });
      }`;

file = file.replace(target2, replacement2);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
console.log("Fixed GWF damage logic");
