const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const modalStr = `
        <AnimatePresence>
          {showManifestareEcoBlockedModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-[#0f0f0f] border border-red-500/30 rounded-2xl p-6 w-full max-w-sm flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0" />
                <div className="w-16 h-16 rounded-full bg-red-900/20 border border-red-500/30 flex items-center justify-center mb-4">
                  <X size={32} className="text-red-500" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white uppercase tracking-wider mb-2">Azione Non Consentita</h3>
                <p className="text-white/60 text-sm mb-6 leading-relaxed">
                  Non puoi attivare <span className="text-yellow-600 font-bold uppercase text-[10px] tracking-widest">Manifestare Eco</span> finché <span className="text-yellow-600 font-bold uppercase text-[10px] tracking-widest">Evoca esercito d'ombra</span> è attivo.
                </p>
                <button
                  onClick={() => setShowManifestareEcoBlockedModal(false)}
                  className="w-full py-3 bg-red-900/20 hover:bg-red-800/30 text-white font-cinzel font-bold uppercase tracking-widest text-sm border border-red-500/30 rounded-xl transition-all"
                >
                  Chiudi
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <FullScreenModal`;

file = file.replace(/        <FullScreenModal/, modalStr);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
