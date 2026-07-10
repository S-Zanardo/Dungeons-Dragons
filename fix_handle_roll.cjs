const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `  const handleRoll = () => {
    setIsRolling(true);
    const interval = setInterval(() => {
      let faces =
        weapon?.damageDiceFace ||
        (effDamageRows.length > 0
          ? parseInt(effDamageRows[0].die.replace(/[dD]/, "")) || 10
          : 10);
      setAnimDiceArr((prev) =>
        prev.map(() => Math.floor(Math.random() * faces) + 1),
      );
      setAnimDice({
        d1: Math.floor(Math.random() * faces) + 1,
        d2: Math.floor(Math.random() * faces) + 1,
      });
    }, 80);

    setTimeout(() => {
      clearInterval(interval);
      let rawTotal = 0;
      let totalMod = 0;
      let faces = 8;
      let d1 = 1,
        d2 = 1,
        isAdvantageRoll = false;
      let finalDice: number[] = [];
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
      }
      const activeRageBonus = isRaging ? rageDamageBonus : 0;
      const finalModifiers = totalMod + characteristicMod + activeRageBonus;
      setRollResult({
        total: rawTotal + finalModifiers,
        baseTotal: rawTotal,
        modifiers: finalModifiers,
        rawModifiers: totalMod,
        characteristicMod,
        activeRageBonus,
        isAdvantageRoll,
        d1,
        d2,
        finalDice,
      });
      setIsRolling(false);
      if (isCritical && onCriticalConsumed) {
        onCriticalConsumed();
      }
    }, 1000);
  };`;

const replacement = `  const handleRoll = () => {
    setIsRolling(true);
    setGwfMessage(null);
    const interval = setInterval(() => {
      let faces =
        weapon?.damageDiceFace ||
        (effDamageRows.length > 0
          ? parseInt(effDamageRows[0].die.replace(/[dD]/, "")) || 10
          : 10);
      setAnimDiceArr((prev) =>
        prev.map(() => Math.floor(Math.random() * faces) + 1),
      );
      setAnimDice({
        d1: Math.floor(Math.random() * faces) + 1,
        d2: Math.floor(Math.random() * faces) + 1,
      });
    }, 80);

    setTimeout(() => {
      clearInterval(interval);
      let totalMod = 0;
      let faces = 8;
      let isAdvantageRoll = false;

      let initialD1 = 1, initialD2 = 1;
      let initialFinalDice: number[] = [];
      let finalFacesArray: number[] = [];

      if (hasAdvantage) {
        faces = weapon?.damageDiceFace || 8;
        totalMod = weapon?.damageFlatBonus || 0;
        isAdvantageRoll = true;
        initialD1 = Math.floor(Math.random() * faces) + 1;
        initialD2 = Math.floor(Math.random() * faces) + 1;
      } else {
        effDamageRows.forEach((r: any) => {
          totalMod += (r.mod || 0) + (r.mod2 || 0);
        });
        effDamageRows.forEach((r: any) => {
          const f = parseInt(r.die.replace(/[dD]/, "")) || 0;
          const count = r.count || 0;
          for (let i = 0; i < count; i++) {
            const roll = Math.floor(Math.random() * f) + 1;
            initialFinalDice.push(roll);
            finalFacesArray.push(f);
          }
        });
      }

      const needsReroll = hasGreatWeaponFighting && (
          hasAdvantage 
             ? (initialD1 === 1 || initialD1 === 2 || initialD2 === 1 || initialD2 === 2)
             : initialFinalDice.some(v => v === 1 || v === 2)
      );

      const finalizeRoll = (d1: number, d2: number, finalDice: number[]) => {
          let rawTotal = hasAdvantage ? Math.max(d1, d2) : finalDice.reduce((acc, v) => acc + v, 0);
          const activeRageBonus = isRaging ? rageDamageBonus : 0;
          const finalModifiers = totalMod + characteristicMod + activeRageBonus;
          
          setRollResult({
            total: rawTotal + finalModifiers,
            baseTotal: rawTotal,
            modifiers: finalModifiers,
            rawModifiers: totalMod,
            characteristicMod,
            activeRageBonus,
            isAdvantageRoll,
            d1,
            d2,
            finalDice,
          });
          setIsRolling(false);
          setGwfMessage(null);
          if (isCritical && onCriticalConsumed) {
            onCriticalConsumed();
          }
      };

      if (needsReroll) {
         setGwfMessage("Privilegio Combattimento con Armi Possenti: Rilancio Dado Automatico");
         setAnimDice({ d1: initialD1, d2: initialD2 });
         setAnimDiceArr(initialFinalDice);
         setIsRolling(false);
         
         setTimeout(() => {
             setIsRolling(true);
             const rerollInterval = setInterval(() => {
                  if (hasAdvantage) {
                     setAnimDice({
                         d1: (initialD1 === 1 || initialD1 === 2) ? Math.floor(Math.random() * faces) + 1 : initialD1,
                         d2: (initialD2 === 1 || initialD2 === 2) ? Math.floor(Math.random() * faces) + 1 : initialD2,
                     });
                  } else {
                     setAnimDiceArr(prev => prev.map((v, i) => {
                         if (initialFinalDice[i] === 1 || initialFinalDice[i] === 2) {
                             return Math.floor(Math.random() * finalFacesArray[i]) + 1;
                         }
                         return v;
                     }));
                  }
             }, 80);
             
             setTimeout(() => {
                 clearInterval(rerollInterval);
                 
                 let finalD1 = initialD1;
                 let finalD2 = initialD2;
                 let finalDiceArray = [...initialFinalDice];
                 
                 if (hasAdvantage) {
                     if (initialD1 === 1 || initialD1 === 2) finalD1 = Math.floor(Math.random() * faces) + 1;
                     if (initialD2 === 1 || initialD2 === 2) finalD2 = Math.floor(Math.random() * faces) + 1;
                 } else {
                     finalDiceArray = initialFinalDice.map((v, i) => {
                         if (v === 1 || v === 2) {
                             return Math.floor(Math.random() * finalFacesArray[i]) + 1;
                         }
                         return v;
                     });
                 }
                 
                 finalizeRoll(finalD1, finalD2, finalDiceArray);
             }, 1000);
         }, 1500);
      } else {
         finalizeRoll(initialD1, initialD2, initialFinalDice);
      }
    }, 1000);
  };`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
