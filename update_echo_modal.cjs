const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/onClick=\{\(\) => setViewingEcho\(true\)\}/g, (match, offset) => {
    // If it's the main echo box shield (around line 4659), set selectedEcho("main")
    if (offset < 4700) {
        return `onClick={() => { setSelectedEcho("main"); setViewingEcho(true); }}`;
    }
    // If it's the ombra boxes shield (around line 4781), set selectedEcho(i)
    return `onClick={() => { setSelectedEcho(i); setViewingEcho(true); }}`;
});

file = file.replace(/<EchoSheetView/g, '<EchoSheetView selectedEcho={selectedEcho}');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
