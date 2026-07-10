
export interface Feature {
  name: string;
  description: string;
  cost?: string | number;
}

export type TraitType = 'Agilità' | 'Forza' | 'Astuzia' | 'Istinto' | 'Presenza' | 'Conoscenza';

export interface TraitDefinition {
  type: TraitType;
  label: string;
  description: string;
}

export const TRAIT_DEFINITIONS: TraitDefinition[] = [
  { type: 'Agilità', label: 'AGILITÀ', description: 'Scattare, Saltare, Destreggiarsi' },
  { type: 'Forza', label: 'FORZA', description: 'Sollevare, Colpire, Afferrare' },
  { type: 'Astuzia', label: 'ASTUZIA', description: 'Mantenere il Sangue Freddo, Nascondersi, Usare uno Strumento' },
  { type: 'Istinto', label: 'ISTINTO', description: 'Percepire, Intuire, Orientarsi' },
  { type: 'Presenza', label: 'PRESENZA', description: 'Affascinare, Esibirsi, Ingannare' },
  { type: 'Conoscenza', label: 'CONOSCENZA', description: 'Ricordare, Analizzare, Comprendere' }
];

export interface EquipmentStats {
  // Weapon Specific
  damageDiceFace?: number;
  damageFlatBonus?: number;
  damageType?: 'Physical' | 'Magic';
  primaryTrait?: string;
  range?: string;
  hands?: number;
  ammoType?: string;
  usesAmmo?: boolean;
  properties?: string[];
  
  // Armor/Shield Specific
  armorScore?: number;
  thresholdMajor?: number;
  thresholdSevere?: number;
  
  // Common
  featureName?: string;
  featureDescription?: string;
  statImpact?: Record<string, number>;
  
  // Display Helpers
  damageString?: string; 
  thresholdString?: string;
}

export interface CardData {
  id: string;
  name: string;
  type: CardCategory;
  description?: string;
  ability?: string;
  imageFilename: string;
  raw?: any; 
  
  domainsDisplay?: string;
  recommendedTrait?: string;
  recommended_traits?: Record<string, number>;
  classFeatures: Feature[];
  hopeFeature?: Feature;
  subclasses?: string[];
  subclasses_overview?: Array<{
    name: string;
    description: string;
    related_id: string;
  }>;
  spellcasterTrait?: string | null;

  domain?: string;

  rank?: number;
  tags?: string[];
  burden?: number;
  armor_score?: string;
  damage?: string;
  hands?: number; 
  
  equipmentStats?: EquipmentStats;

  cardClass?: string;
  cardSubclass?: string;
  cardLevel?: number;
  parent_subclass_id?: string;
  level_unlock?: number;
}

export interface EquipmentSelections {
  primary: CardData | null;
  secondary: CardData | null;
  ranged: CardData | null;
  armor: CardData | null;
  flavorItem: CardData | null;
  potion: string;
}

export interface GitHubContent {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  html_url: string;
  git_url: string;
  download_url: string;
  type: string;
}

export enum CardCategory {
  ORIGINE = 'Razza',
  COMUNITA = 'Background',
  CLASSI = 'Classi',
  SOTTOCLASSI = 'Sottoclassi',
  ARMI_PRIMARIE = 'Armi primarie-Rango 1',
  ARMI_PRIMARIE_R2 = 'Armi primarie-Rango 2',
  ARMI_SECONDARIE = 'Armi secondarie & Scudi-Rango 1',
  ARMI_SECONDARIE_R2 = 'Armi secondarie & Scudi-Rango 2',
  ARMATURE_LIST = 'Armature-Rango 1',
  ARMATURE_R2 = 'Armature-Rango 2',
  OGGETTI = 'Oggetti comuni',
  OGGETTI_CLASSE = 'Oggetti di Classe',
  EQUIPAGGIAMENTO_INIZIALE = 'Equipaggiamento iniziale',
  VALUTA = 'Valuta',
  ARMI = 'Armi', // Legacy
  ARMATURE = 'Armature' // Legacy
}
