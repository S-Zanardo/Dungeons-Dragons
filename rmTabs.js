const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');
const start = code.indexOf('{activeTab === "traits" && (');
const end = code.indexOf('{activeTab === "sheet" && (');
if (start !== -1 && end !== -1) {
  code = code.substring(0, start) + code.substring(end);
  fs.writeFileSync('./components/CharacterSheetView.tsx', code);
  console.log('Removed successfully.');
} else {
  console.log('Not found: start=' + start + ', end=' + end);
}
