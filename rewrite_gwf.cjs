const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target1 = `  const [animDice, setAnimDice] = useState({ d1: 1, d2: 1 });
  const [localIsCritical, setLocalIsCritical] = useState(false);`;

const replacement1 = `  const [animDice, setAnimDice] = useState({ d1: 1, d2: 1 });
  const [localIsCritical, setLocalIsCritical] = useState(false);
  const [gwfMessage, setGwfMessage] = useState<string | null>(null);`;

file = file.replace(target1, replacement1);

const target2 = `      setLocalIsCritical(isCritical);
      setRollResult(null);
      setIsRolling(false);`;

const replacement2 = `      setLocalIsCritical(isCritical);
      setRollResult(null);
      setIsRolling(false);
      setGwfMessage(null);`;

file = file.replace(target2, replacement2);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
