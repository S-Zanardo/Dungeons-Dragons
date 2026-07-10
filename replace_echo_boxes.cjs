const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `      <div className="w-full shrink-0 flex flex-col items-center justify-center pt-0 pb-0 mt-0">
        <button
          onClick={() => {
            if (!char.army_of_shadow_used) {
                setChar((p: any) => ({ ...p, army_of_shadow_used: true }));
            }
          }}`;

const replaceStr = `      <div className="w-full shrink-0 flex flex-col items-center justify-center pt-0 pb-0 mt-0">
        <button
          onClick={() => {
            if (!char.army_of_shadow_used) {
                setChar((p: any) => ({ ...p, army_of_shadow_used: true, manifestare_eco_active: false }));
            }
          }}`;

file = file.replace(targetStr, replaceStr);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
