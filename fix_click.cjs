const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `                <div 
                  className="relative h-[48px] xs:h-[58px] sm:h-[70px] w-[48px] xs:w-[58px] sm:w-[70px] flex items-center justify-center shrink-0"
                >`;

const replacementStr = `                <div 
                  className="relative h-[48px] xs:h-[58px] sm:h-[70px] w-[48px] xs:w-[58px] sm:w-[70px] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => setViewingEcho(true)}
                >`;

file = file.replace(targetStr, replacementStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
