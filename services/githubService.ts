import { CardData, GitHubContent, CardCategory, Feature, EquipmentStats } from '../types';

const REPO_OWNER = 'S-Zanardo';
const REPO_NAME = 'D-D';
const API_BASE = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents`;
const RAW_BASE = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main`;

// Semplice cache in-memory e localStorage per evitare il rate limit 403
const cache: Record<string, any> = {};

const getPrimaryTrait = (traits: Record<string, number>): string => {
  if (!traits) return '';
  let maxTrait = '';
  let maxValue = -100;
  for (const [key, value] of Object.entries(traits)) {
    if (value > maxValue) {
      maxValue = value;
      maxTrait = key;
    }
  }
  if (!maxTrait) return '';
  const sign = maxValue >= 0 ? '+' : '';
  return `${maxTrait.toUpperCase()} ${sign}${maxValue}`;
};

const normalizeClassFeatures = (data: any): Feature[] => {
  const feature = data.class_feature || data.class_features || data["Class Feature"];
  if (!feature) return [];
  if (Array.isArray(feature)) {
    return feature.map(f => ({
      name: f.name || "Privilegio",
      description: f.description || f.text || ""
    }));
  }
  if (typeof feature === 'object') {
    return [{
      name: feature.name || data["Class Feature Name"] || "Privilegio di Classe",
      description: feature.description || data["Class Feature"] || ""
    }];
  }
  return [];
};

const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';

const normalizeEquipmentStats = (data: any): EquipmentStats => {
  let statImpact: Record<string, number> | undefined = undefined;
  
  const dl = data.defensive_logic;
  if (dl?.passive_modifiers) {
    statImpact = { ...dl.passive_modifiers };
  } else if (data.feature?.stat_impact) {
    statImpact = data.feature.stat_impact;
  }

  const cl = data.combat_logic;
  const ammo = data.ammo_config;

  const rawDamageType = cl?.damage_type?.toLowerCase();
  const damageType = rawDamageType === 'magic' ? 'Magic' : 'Physical';

  let properties: string[] = [];
  if (Array.isArray(cl?.properties)) {
    properties = cl.properties;
  }

  const armorScore = dl?.base_armor_score !== undefined 
    ? dl.base_armor_score 
    : (data.base_armor_score !== undefined ? data.base_armor_score : (parseInt(data.armor_score || '0')));
  
  let tMajor = dl?.thresholds?.major;
  let tSevere = dl?.thresholds?.severe;

  if (tMajor === undefined && data.thresholds) {
    if (typeof data.thresholds === 'object') {
      tMajor = data.thresholds.major;
      tSevere = data.thresholds.severe;
    } else if (typeof data.thresholds === 'string') {
      const parts = data.thresholds.split('/').map((s: string) => parseInt(s.trim()));
      if (parts.length >= 2) {
        tMajor = parts[0];
        tSevere = parts[1];
      }
    }
  }

  const primaryTrait = cl?.primary_trait ? capitalize(cl.primary_trait) : '';
  const dice = cl?.damage_dice_face || 0;
  const bonus = cl?.damage_flat_bonus || 0;
  const damageFormula = cl?.damage_dice || (dice > 0 ? `1d${dice}${bonus > 0 ? '+' + bonus : ''}` : '');

  const featureName = data.feature?.name || (data.feature_text ? data.feature_text.split(':')[0] : '');
  const featureDescription = data.feature?.description || data.feature_text || data.description || '';

  return {
    damageDiceFace: dice,
    damageFlatBonus: bonus,
    damageType: damageType,
    primaryTrait: primaryTrait,
    range: cl?.range || data.range || 'Mischia',
    hands: data.hands || 1,
    usesAmmo: ammo?.uses_ammo || false,
    ammoType: ammo?.type || ammo?.ammo_type || '',
    properties,
    armorScore: armorScore,
    thresholdMajor: tMajor,
    thresholdSevere: tSevere,
    featureName,
    featureDescription,
    statImpact,
    damageString: damageFormula,
    thresholdString: tMajor !== undefined ? `${tMajor}/${tSevere}` : ''
  };
};

export const fetchCardsByCategory = async (category: CardCategory): Promise<CardData[]> => {
  const cacheKey = `cards_${category}`;
  
  // Mappa delle categorie per D&D
    // Mappa delle categorie per D&D
  let githubFolders = [category as string];
  if (REPO_NAME === 'D-D') {
    if (category.includes('Armi')) githubFolders = ['Armi'];
    else if (category.includes('Armature')) githubFolders = ['Armature'];
    else if (category.includes('Classe') || category.includes('Classi')) githubFolders = ['Classe'];
    else if (category.includes('Origine') || category.includes('Comunità') || category.includes('Background') || category.includes('Razza')) githubFolders = ['Background'];
    else if ((category as any) === CardCategory.SOTTOCLASSI || (category as any) === 'Sottoclassi') {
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
      const response = await fetch(`${API_BASE}/${encodedCategory}`);
      if (!response.ok) {
        fetchError = new Error(`API Error: ${response.status} for ${folder}`);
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
    const jsonFiles = allJsonFiles;

    const cards = await Promise.all(
      jsonFiles.map(async (file): Promise<CardData | CardData[] | null> => {
        try {
          const contentResponse = await fetch(file.download_url);
          if (!contentResponse.ok) return null;
          let parsedData = await contentResponse.json();
          if (parsedData && !Array.isArray(parsedData)) {
            if (Array.isArray(parsedData.armi)) parsedData = parsedData.armi;
            else if (Array.isArray(parsedData.armature)) parsedData = parsedData.armature;
            else if (Array.isArray(parsedData.classi)) parsedData = parsedData.classi;
            else if (Array.isArray(parsedData.background)) parsedData = parsedData.background;
            else if (Array.isArray(parsedData.origini)) parsedData = parsedData.origini;
            else if (Array.isArray(parsedData.comunita)) parsedData = parsedData.comunita;
          }
          
          if (Array.isArray(parsedData)) {
            return parsedData.map((item: any, idx: number) => ({
              id: `${file.sha}-${idx}`,
              name: item.name || `Item ${idx}`,
              type: category,
              imageFilename: item.image || item.imageUrl || '',
              raw: item,
              classFeatures: [],
              recommended_traits: item.recommended_traits,
              equipmentStats: normalizeEquipmentStats(item),
              description: item.description || item.text || item.feature_text || "",
              ability: item.ability || item.abilita || "",
              parent_subclass_id: item.parent_subclass_id,
              level_unlock: item.level_unlock || item.cardLevel || 0,
              cardClass: item.cardClass || item.class || item.parent_class,
              cardSubclass: item.cardSubclass || item.subclass
            }));
          }

          const cardName = parsedData.name || file.name.replace('.json', '');
          const imageFilename = parsedData.image || parsedData.imageUrl || file.name.replace('.json', '.png');

          const baseCard: CardData = {
            id: file.sha,
            name: cardName,
            type: category,
            imageFilename: imageFilename,
            raw: parsedData,
            classFeatures: [],
            recommended_traits: parsedData.recommended_traits,
            equipmentStats: normalizeEquipmentStats(parsedData),
            parent_subclass_id: parsedData.parent_subclass_id,
            level_unlock: parsedData.level_unlock || parsedData.cardLevel || 0,
            cardClass: parsedData.cardClass || parsedData.class || parsedData.parent_class,
            cardSubclass: parsedData.cardSubclass || parsedData.subclass,
            description: parsedData.description || parsedData.text || parsedData.feature_text || "",
            ability: parsedData.ability || parsedData.abilita || ""
          };

          if (category === CardCategory.CLASSI) {
            const domains = parsedData.domains || parsedData.domini || [];
            const hope = parsedData.hope_feature || parsedData["Hope Feature"];
            return {
              ...baseCard,
              domainsDisplay: domains.join(' & ').toUpperCase(),
              recommendedTrait: getPrimaryTrait(parsedData.recommended_traits),
              classFeatures: normalizeClassFeatures(parsedData),
              hopeFeature: hope ? {
                name: hope.name || parsedData["Hope Feature Name"] || "Privilegio della Speranza",
                description: hope.description || parsedData["Hope Feature"] || "",
                cost: hope.cost || parsedData["Hope Cost"] || ""
              } : undefined,
              subclasses: parsedData.subclasses || parsedData.sottoclassi || [],
              subclasses_overview: parsedData.subclasses_overview || []
            };
          }
          return baseCard;
        } catch (e) { return null; }
      })
    );
    
    const finalData = cards.flat().filter((c): c is CardData => c !== null);
    
    // Salva in cache
    localStorage.setItem(cacheKey, JSON.stringify({
      data: finalData,
      timestamp: Date.now()
    }));

    return finalData;
  } catch (error) { 
    // Fallback estremo alla cache
    if (cached) return JSON.parse(cached).data;
    throw error; 
  }
};

export const getImageUrl = (filename: string): string => {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  return `${RAW_BASE}/Images/${encodeURIComponent(filename)}`;
};