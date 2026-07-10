const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

file = file.replace(/const defaultTitles = \["echo \\(I\\)", "echo \\(II\\)", "echo \\(III\\)", "echo \\(IV\\)"\];/g, 'const defaultTitles = ["Ombra (I)", "Ombra (II)", "Ombra (III)", "Ombra (IV)"];');

file = file.replace(/const defaultTitles = \["echo \(I\)", "echo \(II\)", "echo \(III\)", "echo \(IV\)"\];/g, 'const defaultTitles = ["Ombra (I)", "Ombra (II)", "Ombra (III)", "Ombra (IV)"];');

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
