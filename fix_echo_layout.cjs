const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `                  <div className="flex flex-row items-center justify-center w-full min-w-0 gap-2 mb-2 sm:mb-3">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-6 sm:pl-8">
                      <span className="text-[9.5px] xs:text-[10px] sm:text-[12px] text-yellow-600 uppercase tracking-wider font-black text-center truncate w-full relative z-[5]">
                        Eco del cavaliere
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mt-1 sm:mt-2">
                    <div className="flex-1 min-w-0 flex items-center justify-center gap-2 pl-6 sm:pl-8">`;

const repStr = `                  <div className="flex flex-row items-center justify-center w-full min-w-0 gap-2 mb-2 sm:mb-3">
                    <div className="flex-1 min-w-0 flex items-center justify-center">
                      <span className="text-[9.5px] xs:text-[10px] sm:text-[12px] text-yellow-600 uppercase tracking-wider font-black text-center truncate w-full relative z-[5]">
                        Eco del cavaliere
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-2 mt-1 sm:mt-2">
                    <div className="flex-1 min-w-0 flex items-center justify-end gap-2">`;

file = file.replace(targetStr, repStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
