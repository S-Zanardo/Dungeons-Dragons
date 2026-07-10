const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target1 = `        {gwfMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="text-center mb-4 px-4 py-2 bg-yellow-600/20 border border-yellow-600/50 rounded-xl"
            >
              <span className="text-xs sm:text-sm font-bold text-yellow-500">{gwfMessage}</span>
            </motion.div>
        )}`;
const replacement1 = ``;
file = file.replace(target1, replacement1);

const target2 = `        {!rollResult && !isRolling && !gwfMessage ? (`;
const replacement2 = `        {!rollResult && !isRolling && !pendingGwfReroll ? (`;
file = file.replace(target2, replacement2);

const target3 = `                  {rollResult.rawModifiers !== 0
                    ? \`, Extra: \${rollResult.rawModifiers > 0 ? "+" + rollResult.rawModifiers : rollResult.rawModifiers}\`
                    : ""}
                  )
                </div>
              </motion.div>
            )}
          </div>
        )}
        {!isRolling && (
          <button
            onClick={onClose}`;

const replacement3 = `                  {rollResult.rawModifiers !== 0
                    ? \`, Extra: \${rollResult.rawModifiers > 0 ? "+" + rollResult.rawModifiers : rollResult.rawModifiers}\`
                    : ""}
                  )
                </div>
                
                {pendingGwfReroll && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex flex-col items-center">
                    <div className="text-[10px] sm:text-xs font-bold text-yellow-500 uppercase tracking-widest text-center mb-4">
                      Privilegio Combattimento con Armi Possenti: Puoi rilanciare gli 1 e i 2
                    </div>
                    <div className="flex gap-4 w-full">
                      <button 
                        onClick={handleKeepResult}
                        className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white font-cinzel font-bold rounded-xl text-xs uppercase tracking-widest transition-all"
                      >
                        Tieni Risultato
                      </button>
                      <button 
                        onClick={handleGwfReroll}
                        className="flex-1 py-3 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-xl text-xs uppercase tracking-widest transition-all"
                      >
                        Rilancia Dadi
                      </button>
                    </div>
                  </motion.div>
                )}
                
              </motion.div>
            )}
          </div>
        )}
        {!isRolling && !pendingGwfReroll && (
          <button
            onClick={onClose}`;

file = file.replace(target3, replacement3);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
