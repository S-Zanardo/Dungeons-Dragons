const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const lines = file.split('\n');
let startIndex = -1;
let endIndex = -1;

for (let i = 2350; i < 2400; i++) {
    if (lines[i] && lines[i].includes('const handleRoll = () => {')) {
        startIndex = i;
        break;
    }
}

if (startIndex !== -1) {
    let openBraces = 0;
    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i];
        for (let j = 0; j < line.length; j++) {
            if (line[j] === '{') openBraces++;
            else if (line[j] === '}') {
                openBraces--;
                if (openBraces === 0) {
                    endIndex = i;
                    break;
                }
            }
        }
        if (endIndex !== -1) break;
    }
}

console.log('startIndex:', startIndex, 'endIndex:', endIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const replacement = `  const handleRoll = () => {
    setIsRolling(true);
    setGwfMessage(null);
    setPendingGwfReroll(null);
    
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
         let rawTotal = hasAdvantage ? Math.max(initialD1, initialD2) : initialFinalDice.reduce((acc, v) => acc + v, 0);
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
            d1: initialD1,
            d2: initialD2,
            finalDice: initialFinalDice,
         });
         setPendingGwfReroll({
             initialD1,
             initialD2,
             initialFinalDice,
             faces,
             finalFacesArray,
             totalMod,
             characteristicMod,
             activeRageBonus,
             isAdvantageRoll
         });
         setIsRolling(false);
      } else {
         finalizeRoll(initialD1, initialD2, initialFinalDice);
      }
    }, 1000);
  };
  
  const handleKeepResult = () => {
      setPendingGwfReroll(null);
      if (isCritical && onCriticalConsumed) {
         onCriticalConsumed();
      }
  };
  
  const handleGwfReroll = () => {
      if (!pendingGwfReroll) return;
      
      const { initialD1, initialD2, initialFinalDice, faces, finalFacesArray, totalMod, characteristicMod, activeRageBonus, isAdvantageRoll } = pendingGwfReroll;
      setIsRolling(true);
      setPendingGwfReroll(null);
      
      const rerollInterval = setInterval(() => {
          if (isAdvantageRoll) {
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
         
         if (isAdvantageRoll) {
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
         
         let rawTotal = isAdvantageRoll ? Math.max(finalD1, finalD2) : finalDiceArray.reduce((acc, v) => acc + v, 0);
         const finalModifiers = totalMod + characteristicMod + activeRageBonus;
         
         setRollResult({
            total: rawTotal + finalModifiers,
            baseTotal: rawTotal,
            modifiers: finalModifiers,
            rawModifiers: totalMod,
            characteristicMod,
            activeRageBonus,
            isAdvantageRoll,
            d1: finalD1,
            d2: finalD2,
            finalDice: finalDiceArray,
         });
         setIsRolling(false);
         if (isCritical && onCriticalConsumed) {
            onCriticalConsumed();
         }
      }, 1000);
  };`;

    const newLines = [
        ...lines.slice(0, startIndex),
        replacement,
        ...lines.slice(endIndex + 1)
    ];

    fs.writeFileSync('components/CharacterSheetView.tsx', newLines.join('\n'), 'utf8');
    console.log('Replaced handleRoll successfully');
}
