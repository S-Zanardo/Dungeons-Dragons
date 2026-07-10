const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target1 = `  const [animDiceArr, setAnimDiceArr] = useState<number[]>([1]);
  const [animDice, setAnimDice] = useState({ d1: 1, d2: 1 });
  const [localIsCritical, setLocalIsCritical] = useState(false);
  const [gwfMessage, setGwfMessage] = useState<string | null>(null);`;

const replacement1 = `  const [animDiceArr, setAnimDiceArr] = useState<number[]>([1]);
  const [animDice, setAnimDice] = useState({ d1: 1, d2: 1 });
  const [localIsCritical, setLocalIsCritical] = useState(false);
  const [gwfMessage, setGwfMessage] = useState<string | null>(null);
  const [pendingGwfReroll, setPendingGwfReroll] = useState<any>(null);`;

file = file.replace(target1, replacement1);

const target2 = `      setRollResult(null);
      setIsRolling(false);
      setGwfMessage(null);`;

const replacement2 = `      setRollResult(null);
      setIsRolling(false);
      setGwfMessage(null);
      setPendingGwfReroll(null);`;

file = file.replace(target2, replacement2);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
