import * as fs from 'fs';
let content = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf8');

const startIndex = content.indexOf('{activeTab === "combat" && (');
if (startIndex !== -1) {
    const nextTabIndex = content.indexOf('{activeTab === "inventory" && (', startIndex);
    if (nextTabIndex !== -1) {
        content = content.slice(0, startIndex) + content.slice(nextTabIndex);
        fs.writeFileSync('./components/CharacterSheetView.tsx', content, 'utf8');
        console.log('Removed combat tab block. Success.');
    } else {
        console.log('Could not find next tab block.');
    }
} else {
    console.log('Could not find combat block.');
}
