import fs from 'fs';
let file = fs.readFileSync('services/githubService.ts', 'utf8');

file = file.replace(/let githubFolder = category as string;[\s\S]*?\? \[files\] : \[\];/g, `  // Mappa delle categorie per D&D
  let githubFolders = [category as string];
  if (REPO_NAME === 'D-D') {
    if (category.includes('Armi')) githubFolders = ['Armi'];
    else if (category.includes('Armature')) githubFolders = ['Armature'];
    else if (category.includes('Classe') || category.includes('Classi')) githubFolders = ['Classe'];
    else if (category.includes('Origine') || category.includes('Comunità') || category.includes('Background') || category.includes('Razza')) githubFolders = ['Background'];
    else if (category === CardCategory.SOTTOCLASSI || category === 'Sottoclassi') {
      githubFolders = ['Cammino_Barbaro', 'Sottoclassi'];
    }
  }

  // Verifica cache locale
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    const { data, timestamp } = JSON.parse(cached);
    // Cache valida per 5 minuti invece di 1 ora per permettere gli aggiornamenti di Github
    if (Date.now() - timestamp < 300000) {
      return data;
    }
  }

  try {
    let allJsonFiles: any[] = [];
    let fetchError: Error | null = null;

    for (const folder of githubFolders) {
      const encodedCategory = encodeURIComponent(folder);
      const response = await fetch(\`\${API_BASE}/\${encodedCategory}\`);
      if (!response.ok) {
        fetchError = new Error(\`API Error: \${response.status} for \${folder}\`);
        continue;
      }
      const files = await response.json();
      
      const jsonFiles = Array.isArray(files) 
         ? files.filter((f: any) => f.name.endsWith('.json') || (REPO_NAME === 'D-D' && f.type === 'file'))
         : files && ((files as any).name?.endsWith('.json') || (REPO_NAME === 'D-D' && (files as any).type === 'file')) ? [files] : [];
      allJsonFiles = [...allJsonFiles, ...jsonFiles];
    }

    if (allJsonFiles.length === 0 && fetchError) {
      if (cached) return JSON.parse(cached).data;
      throw fetchError;
    }
    const jsonFiles = allJsonFiles;`);

fs.writeFileSync('services/githubService.ts', file, 'utf8');
console.log("Success regex patch");
