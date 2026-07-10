const fs = require('fs');
let file = fs.readFileSync('components/EchoSheetView.tsx', 'utf8');

const targetStr = `<input
                type="number"
                value={char.echo_ac || 10}
                onChange={(e) => setChar((p: any) => ({ ...p, echo_ac: parseInt(e.target.value) || 0 }))}
                readOnly={!isEditing}
                className={\`w-8 bg-transparent text-center font-cinzel font-bold text-sm sm:text-base text-white focus:outline-none pointer-events-auto leading-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none \${!isEditing ? 'cursor-default' : 'cursor-text'}\`}
              />`;

const repStr = `<span className="font-cinzel font-bold text-sm sm:text-base text-white leading-none">
                {14 + (char.proficiency?.current || 2)}
              </span>`;

file = file.replace(targetStr, repStr);
fs.writeFileSync('components/EchoSheetView.tsx', file, 'utf8');
