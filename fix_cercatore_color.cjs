const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetLine = `                        console.log("OVERRIDING CERCATORE DI SPIRITI!!!"); feat.description = "La tua sintonizzazione con la natura ti permette di entrare in comunione con essa. Acquisisci la capacità di lanciare gli incantesimi Percezione delle bestie e Parlare con gli Animali, ma solo come rituali.\\n\\n<br/><strong class=\\"text-[9.5px] sm:text-[10px] uppercase tracking-widest text-yellow-600 font-black font-sans border-b border-white/10 pb-1 block mb-1 select-none\\">Percezione delle bestie</strong>Tempo di lancio: 10 minuti (rituale)\\nPortata: contatto\\nDurata: concentrazione fino a 1 ora\\nDescrizione: Percepisci la presenza di costrutti, celestiali, elementali, folletti, demoni, diavoli o non morti entro 9 metri da te, purché non si trovino dietro una copertura totale. Conosci la posizione di ogni creatura di quel tipo ma non la sua identità specifica.\\n\\n<br/><strong class=\\"text-[9.5px] sm:text-[10px] uppercase tracking-widest text-yellow-600 font-black font-sans border-b border-white/10 pb-1 block mb-1 select-none\\">Parlare con gli Animali</strong>Tempo di lancio: 10 minuti (rituale)\\nPortata: incantatore\\nDurata: 10 minuti\\nDescrizione: Acquisisci la capacità di comprendere e comunicare verbalmente con le bestie per la durata dell'incantesimo. Le conoscenze e la consapevolezza di molte bestie sono limitate dal loro ingegno, ma possono darti informazioni sui luoghi vicini e sui mostri della zona.";`;

const repLine = targetLine.replace(/text-yellow-600/g, 'text-white');

if (file.includes(targetLine)) {
  file = file.replace(targetLine, repLine);
  fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
} else {
  console.log("Not found precisely.");
}
