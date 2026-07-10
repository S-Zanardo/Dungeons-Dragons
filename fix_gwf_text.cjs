const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `                    <div className="text-[10px] sm:text-[11px] font-bold text-yellow-600 uppercase tracking-wider text-center mb-4 font-cinzel">
                      <span className="block mb-1">Privilegio Combattimento con Armi Possenti:</span>
                      <span className="block">puoi decidere di rilanciare i dadi di danno con risultato 1 o 2.</span>
                    </div>`;
                    
const replacement = `                    <div className="font-cinzel font-bold text-yellow-600 uppercase tracking-wider text-center mb-4 leading-tight">
                      <span className="block text-[9.5px] sm:text-[11px] mb-1">Privilegio Combattimento con Armi Possenti:</span>
                      <span className="block text-[8.5px] sm:text-[10px]">puoi decidere di rilanciare i dadi di danno con risultato 1 o 2.</span>
                    </div>`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
