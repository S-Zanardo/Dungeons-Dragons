
function formatDescHtml(text: string) {
  if (!text) return "";
  return text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-[9px] uppercase tracking-wider text-white/70 font-black font-sans border-b border-white/5 pb-1 mb-2 mt-3 block first:mt-0 select-none">$1</strong>');
}

import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";
import {
  CardData,
  EquipmentSelections,
  TraitType,
  TRAIT_DEFINITIONS,
  CardCategory,
} from "../types";
import { fetchCardsByCategory, getImageUrl } from "../services/githubService";
import {
  Lock,
  Unlock,
  Book,
  Image as ImageIcon,
  Plus,
  Minus,
  X,
  Trash2,
  Home,
  RotateCcw,
  Shield,
  Swords,
  Heart,
  Zap,
  PlayCircle,
  ChevronRight,
  ChevronLeft,
  User,
  Users,
  Move,
  ChevronsLeft,
  ChevronsRight,
  Fingerprint,
  ScrollText,
  LayoutPanelLeft,
  ShoppingCart,
  Loader2,
  Search,
  Backpack,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Layers,
  Feather,
  Paperclip,
  ShieldCheck,
  Moon,
  Coffee,
  Dices,
  Upload,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Carousel from "./Carousel";
import EchoSheetView from "./EchoSheetView";
import FullScreenModal from "./FullScreenModal";
import CardItem from "./CardItem";

function CampfireIcon({
  className,
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2500/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 20 L19 20" strokeWidth="2.5" />
      <path d="M6 18 Q12 21 18 18" strokeWidth="1.5" />
      <path
        d="M12 17 C15 17 16.5 13 14.5 10 C13.5 8.5 12.5 7.5 12 4.5 C11.5 7.5 10.5 8.5 9.5 10 C7.5 13 9 17 12 17 Z"
        fill="currentColor"
        fillOpacity="0.25"
      />
      <path
        d="M12 17 C13.2 17 13.8 15.5 13.3 14 C12.8 12.5 12 11.5 12 10.5 C12 11.5 11.2 12.5 10.7 14 C10.2 15.5 10.8 17 12 17 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function getCaretCoordinates(element: HTMLTextAreaElement, position: number) {
  const div = document.createElement("div");
  const style = window.getComputedStyle(element);

  const properties = [
    "direction",
    "boxSizing",
    "width",
    "height",
    "overflowX",
    "overflowY",
    "borderTopWidth",
    "borderRightWidth",
    "borderBottomWidth",
    "borderLeftWidth",
    "borderStyle",
    "paddingTop",
    "paddingRight",
    "paddingBottom",
    "paddingLeft",
    "fontStyle",
    "fontVariant",
    "fontWeight",
    "fontStretch",
    "fontSize",
    "fontSizeAdjust",
    "lineHeight",
    "fontFamily",
    "textAlign",
    "textTransform",
    "textIndent",
    "textDecoration",
    "letterSpacing",
    "wordSpacing",
    "tabSize",
    "MozTabSize",
  ];

  properties.forEach((prop) => {
    div.style[prop as any] = style[prop as any];
  });

  div.style.position = "absolute";
  div.style.visibility = "hidden";
  div.style.whiteSpace = "pre-wrap";
  div.style.wordWrap = "break-word";

  div.textContent = element.value.substring(0, position);

  const span = document.createElement("span");
  span.textContent = element.value.substring(position) || ".";
  div.appendChild(span);

  document.body.appendChild(div);

  const coordinates = {
    top:
      span.offsetTop +
      parseInt(style.borderTopWidth || "0") -
      element.scrollTop,
    left:
      span.offsetLeft +
      parseInt(style.borderLeftWidth || "0") -
      element.scrollLeft,
    height:
      parseInt(style.lineHeight || "0") ||
      parseInt(style.fontSize || "0") * 1.2,
  };

  document.body.removeChild(div);
  return coordinates;
}

// --- CONSTANTS & CONFIG ---
const GENDER_SYMBOLS: Record<string, { symbol: string; color: string }> = {
  M: { symbol: "♂", color: "text-blue-400" },
  F: { symbol: "♀", color: "text-pink-400" },
  O: { symbol: "⚧\uFE0E", color: "text-purple-400" },
};

const RELATION_SUGGESTIONS_BY_GENDER: Record<string, string[]> = {
  M: [
    "Padre",
    "Papà",
    "Patrigno",
    "Fratello",
    "Fratellastro",
    "Nonno",
    "Zio",
    "Cugino",
    "Nipote",
    "Figlio",
    "Figliastro",
    "Marito",
    "Fidanzato",
  ],
  F: [
    "Madre",
    "Mamma",
    "Matrigna",
    "Sorella",
    "Sorellastra",
    "Nonna",
    "Zia",
    "Cugina",
    "Nipote",
    "Figlia",
    "Figliastra",
    "Moglie",
    "Fidanzata",
  ],
  O: [
    "Genitore",
    "Fratello/Sorella",
    "Nonno/a",
    "Zio/a",
    "Cugino/a",
    "Nipote",
    "Figlio/a",
    "Compagno/a",
    "Partner",
  ],
};

const getRelationSuggestions = (targetGender?: string) => {
  if (targetGender && RELATION_SUGGESTIONS_BY_GENDER[targetGender]) {
    return RELATION_SUGGESTIONS_BY_GENDER[targetGender];
  }
  return Array.from(
    new Set([
      ...RELATION_SUGGESTIONS_BY_GENDER.M,
      ...RELATION_SUGGESTIONS_BY_GENDER.F,
      ...RELATION_SUGGESTIONS_BY_GENDER.O,
    ]),
  );
};

const RELATION_GROUPS = [
  ["Bisnonno", "Bisnonna", "Bisnonni"],
  ["Nonno", "Nonna", "Nonni"],
  [
    "Padre",
    "Papà",
    "Madre",
    "Mamma",
    "Patrigno",
    "Matrigna",
    "Genitore",
    "Genitori",
    "Suocero",
    "Suocera",
    "Zio",
    "Zia",
  ],
  [
    "Fratello",
    "Sorella",
    "Fratellastro",
    "Sorellastra",
    "Gemello",
    "Gemella",
    "Marito",
    "Moglie",
    "Coniuge",
    "Compagno",
    "Compagna",
    "Fidanzato",
    "Fidanzata",
    "Partner",
    "Cognato",
    "Cognata",
  ],
  ["Cugino", "Cugina", "Cugini"],
  ["Figlio", "Figlia", "Figliastro", "Figliastra", "Genero", "Nuora"],
  ["Nipote", "Nipoti"],
];

function calcolaParentelaReciproca(ruoloA: string, sessoB?: string): string {
  const normRuolo = (ruoloA || "").trim().toLowerCase();
  const gender = (sessoB || "").trim().toLowerCase();

  const map: Record<string, { m: string; f: string }> = {
    padre: { m: "figlio", f: "figlia" },
    papà: { m: "figlio", f: "figlia" },
    madre: { m: "figlio", f: "figlia" },
    mamma: { m: "figlio", f: "figlia" },
    figlio: { m: "padre", f: "madre" },
    figlia: { m: "padre", f: "madre" },
    patrigno: { m: "figliastro", f: "figliastra" },
    matrigna: { m: "figliastro", f: "figliastra" },
    figliastro: { m: "patrigno", f: "matrigna" },
    figliastra: { m: "patrigno", f: "matrigna" },
    nonno: { m: "nipote", f: "nipote" },
    nonna: { m: "nipote", f: "nipote" },
    nipote: { m: "nonno", f: "nonna" },
    suocero: { m: "genero", f: "nuora" },
    suocera: { m: "genero", f: "nuora" },
    genero: { m: "suocero", f: "suocera" },
    nuora: { m: "suocero", f: "suocera" },
    fratello: { m: "fratello", f: "sorella" },
    sorella: { m: "fratello", f: "sorella" },
    fratellastro: { m: "fratellastro", f: "sorellastra" },
    sorellastra: { m: "fratellastro", f: "sorellastra" },
    marito: { m: "marito", f: "moglie" },
    moglie: { m: "marito", f: "moglie" },
    compagno: { m: "compagno", f: "compagna" },
    compagna: { m: "compagno", f: "compagna" },
    zio: { m: "nipote", f: "nipote" },
    zia: { m: "nipote", f: "nipote" },
    cugino: { m: "cugino", f: "cugina" },
    cugina: { m: "cugino", f: "cugina" },
  };

  const lookup =
    map[normRuolo] ||
    Object.values(map).find(
      (m) => normRuolo.startsWith(m.m) || normRuolo.startsWith(m.f),
    );

  if (lookup) {
    if (gender === "m")
      return lookup.m.charAt(0).toUpperCase() + lookup.m.slice(1);
    if (gender === "f")
      return lookup.f.charAt(0).toUpperCase() + lookup.f.slice(1);
    return lookup.m.charAt(0).toUpperCase() + lookup.m.slice(1) + "/a";
  }

  return ruoloA;
}

function getReciprocalRelation(
  relation: string,
  originGender?: string,
): string {
  return calcolaParentelaReciproca(relation, originGender);
}

function groupRelations(rels: any[]) {
  const grouped: any[][] = Array.from(
    { length: RELATION_GROUPS.length + 1 },
    () => [],
  );
  rels.forEach((rel) => {
    const s = (rel.relation || "").trim().toLowerCase();
    let gIdx = RELATION_GROUPS.length;
    for (let i = 0; i < RELATION_GROUPS.length; i++) {
      if (RELATION_GROUPS[i].some((r) => r.toLowerCase() === s)) {
        gIdx = i;
        break;
      }
    }
    grouped[gIdx].push(rel);
  });
  return grouped.filter((g) => g.length > 0);
}

const TRAIT_MAP: Record<string, string> = {
  Destrezza: "agility",
  Agilità: "agility",
  Forza: "strength",
  Costituzione: "finesse",
  Astuzia: "finesse",
  Saggezza: "instinct",
  Istinto: "instinct",
  Carisma: "presence",
  Presenza: "presence",
  Intelligenza: "knowledge",
  Conoscenza: "knowledge",
};
const REVERSE_TRAIT_MAP: Record<string, string> = {
  agility: "Destrezza",
  strength: "Forza",
  finesse: "Costituzione",
  instinct: "Saggezza",
  presence: "Carisma",
  knowledge: "Intelligenza",
  Agility: "Destrezza",
  Strength: "Forza",
  Finesse: "Costituzione",
  Instinct: "Saggezza",
  Presence: "Carisma",
  Knowledge: "Intelligenza",
};

const formatRangePart = (part: string) => {
  if (!part) return "";
  let text = part.trim();
  text = text.replace(/:\s*/g, " ");
  if (text.length > 0) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }
  return text;
};

const TRAIT_SKILLS: Record<string, string> = {
  agility: "Scatto, Balzo, Manovra",
  strength: "Sollevare, Fracassare, Lottare",
  finesse: "Controllare, Nascondersi, Armeggiare",
  instinct: "Percepire, Intuire, Orientarsi",
  presence: "Affascinare, Esibirsi, Ingannare",
  knowledge: "Rammentare, Analizzare, Compr.",
};
const STANDARD_ARRAY = [+2, +1, +1, 0, 0, -1];

// Mappatura per i nomi visualizzati negli effetti passivi
const STAT_LABELS_MAP: Record<string, string> = {
  agility: "Destrezza",
  strength: "Forza",
  finesse: "Costituzione",
  instinct: "Saggezza",
  presence: "Carisma",
  knowledge: "Intelligenza",
  evasion: "Evasione",
  armor: "Armatura",
  defense: "Difesa",
};

// --- STYLES ---
const CUSTOM_STYLES = `
  .font-cinzel { font-family: 'Cinzel', serif; }
  .pip { width: 14px; height: 14px; border-radius: 50%; border: 1px solid #333; transition: all 0.3s ease; cursor: pointer; position: relative; }
  .pip::after { content: ''; position: absolute; inset: 2px; border-radius: 50%; opacity: 0; transition: opacity 0.2s; }
  .pip.active::after { opacity: 1; }
  
  .pip-active-hp { background: #ef4444; border-color: #ef4444; box-shadow: 0 0 10px rgba(239, 68, 68, 0.6); }
  .pip-active-stress { background: #a855f7; border-color: #a855f7; box-shadow: 0 0 10px rgba(168, 85, 247, 0.6); }
  .pip-active-hope { background: #ca8a04; border-color: #facc15; box-shadow: 0 0 8px rgba(202, 138, 4, 0.5); }
  .pip-active-armor { background: #3b82f6; border-color: #3b82f6; box-shadow: 0 0 10px rgba(59, 130, 246, 0.6); }
  
  .dh-box { background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 1rem; padding: 0.75rem; }
  
  /* Pannelli con bordo oro uniforme e marcato */
  .dh-panel { 
    background: rgba(255, 255, 255, 0.03); 
    backdrop-filter: blur(12px); 
    border: 1px solid rgba(255, 255, 255, 0.1); 
    border-radius: 1.5rem; 
    padding: 1.25rem; 
    margin-bottom: 1rem; 
    position: relative; 
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  }
  .dh-panel-gold { border-color: rgba(255, 255, 255, 0.1); }
  
  .dh-input { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: white; padding: 6px 12px; border-radius: 0.75rem; transition: all 0.2s; font-family: sans-serif; }
  .dh-input:focus { outline: none; border-color: rgba(255, 255, 255, 0.3); background: rgba(255, 255, 255, 0.08); }
  
  .stat-box { transition: all 0.3s ease; border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
  
  .dh-box-gold { border-color: rgba(255, 255, 255, 0.1); background: rgba(255, 255, 255, 0.03); }
  
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.94); backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: center; z-index: 6000; padding: 20px; }
  
  @keyframes pulse-gold-sheet { 0% { box-shadow: 0 0 0 0 rgba(202, 138, 4, 0.6); transform: scale(1); } 50% { box-shadow: 0 0 20px 5px rgba(202, 138, 4, 0.3); transform: scale(1.02); } 100% { box-shadow: 0 0 0 0 rgba(202, 138, 4, 0); transform: scale(1); } }
  .crit-btn { animation: pulse-gold-sheet 2s infinite; }

  .hide-scrollbar::-webkit-scrollbar { display: none; }
`;

// --- INTERFACES ---
interface CharacterSheetProps {
  traits: Record<string, number>;
  selections: { [key: number]: CardData | null };
  equipment: EquipmentSelections;
  experiences: { exp1: string; exp2: string };
  onBack: () => void;
  initialData?: any;
  slotIndex: number;
}

interface SheetWeapon {
  id: string | number;
  name: string;
  trait: string;
  range: string;
  grip: string;
  type: string;
  category?: string;
  activeSlot: "primary" | "secondary" | "ranged" | "none";
  properties?: string[];
  damageRows: Array<{
    count: number;
    die: string;
    mod: number;
    mod2?: number;
    type: string;
  }>;
  featureName?: string;
  featureDescription?: string;
  statImpact?: Record<string, number>;
  originalCard?: any;
  rollAdvantage?: boolean;
  damageDiceFace?: number;
  damageFlatBonus?: number;
  attackModifierBonus?: number;
}

const PipTracker = ({
  total,
  current,
  onChange,
  type,
}: {
  total: number;
  current: number;
  onChange?: (val: number) => void;
  type: string;
}) => (
  <div className="flex gap-2 flex-wrap justify-center py-1">
    {[...Array(Math.max(0, total || 0))].map((_, i) => (
      <div
        key={i}
        onClick={() =>
          onChange &&
          onChange(
            i === 0 && current === 1
              ? 0
              : i + 1 === current
                ? current - 1
                : i + 1,
          )
        }
        className={`pip ${type} ${i < current ? "active" : ""}`}
      />
    ))}
  </div>
);

const DND_CHARACTERISTICS: Record<
  string,
  {
    name: string;
    abbr: string;
    skills: string[];
  }
> = {
  strength: {
    name: "Forza",
    abbr: "FOR",
    skills: ["Atletica"],
  },
  agility: {
    name: "Destrezza",
    abbr: "DES",
    skills: ["Acrobazia", "Rapidità di Mano", "Furtività"],
  },
  finesse: {
    name: "Costituzione",
    abbr: "COS",
    skills: [],
  },
  knowledge: {
    name: "Intelligenza",
    abbr: "INT",
    skills: ["Arcano", "Storia", "Indagare", "Natura", "Religione"],
  },
  instinct: {
    name: "Saggezza",
    abbr: "SAG",
    skills: [
      "Addestrare Animali",
      "Intuizione",
      "Medicina",
      "Percezione",
      "Sopravvivenza",
    ],
  },
  presence: {
    name: "Carisma",
    abbr: "CAR",
    skills: ["Inganno", "Intimidire", "Intrattenimento", "Persuasione"],
  },
};

const getDnDScore = (val: number): number => {
  const num = Number(val) || 0;
  if (num >= 6 || num < -3) {
    return num;
  }
  return 10 + num * 2;
};

const getDnDModifier = (score: number): number => {
  return Math.floor((score - 10) / 2);
};

const StatBox = ({
  label,
  value,
  baseValue,
  skillText,
  statKey,
  onClick,
  onChange,
  isEditMode,
  setDiceModal,
  className = "",
  char = {},
  updateDeep = () => {},
}: any) => {
  const handleChange = (e: any, delta: number) => {
    e.stopPropagation();
    const currentVal = Number(baseValue !== undefined ? baseValue : value) || 0;
    const currentScore = getDnDScore(currentVal);
    const newScore = currentScore + delta;
    if (newScore >= 1 && newScore <= 30) {
      onChange(statKey, newScore);
    }
  };

  const currentVal = Number(baseValue !== undefined ? baseValue : value) || 0;
  const dndScore = getDnDScore(currentVal);
  const dndMod = getDnDModifier(dndScore);
  const charInfo = DND_CHARACTERISTICS[statKey] || {
    name: label || "Caratteristica",
    abbr: (label || "CAR").substring(0, 3).toUpperCase(),
    skills: [] as string[],
  };

  const items = [
    { name: "Tiro Salvezza", type: "salvezza" },
    ...charInfo.skills.map((s) => ({ name: s, type: "skill" })),
  ];

  const totalItems = items.length;

  let itemTextSize = "text-[9px] sm:text-[9.5px] md:text-[10px] lg:text-[11px]";
  let itemPadding = "flex-1 px-1.5 sm:px-2";

  if (totalItems <= 2) {
    itemTextSize = "text-[14px] sm:text-[15.5px] md:text-[16px] lg:text-[17px]";
  } else if (totalItems <= 4) {
    itemTextSize = "text-[11px] sm:text-[12.5px] md:text-[13px] lg:text-[14px]";
  } else if (totalItems <= 5) {
    itemTextSize = "text-[10px] sm:text-[11px] md:text-[11.5px] lg:text-[12px]";
  }

  return (
    <div
      className={`flex w-full gap-2 items-stretch min-h-[0] select-none ${className}`}
    >
      {/* 1/3 SINISTRA: Quadrato con il nome e bonus + Rettangolo orizzontale sotto */}
      <div className="w-[34%] flex flex-col gap-1.5 shrink-0 justify-between h-full">
        {/* Quadrato con il nome della caratteristica e bonus */}
        <div
          onClick={() => {
            if (!isEditMode && setDiceModal) {
              setDiceModal({
                open: true,
                trait: `${charInfo.name} (Prova di Caratteristica)`,
                mod: dndMod,
                rollType: "caratteristica",
                characteristicName: charInfo.name,
              });
            } else if (onClick) {
              onClick();
            }
          }}
          className={`@container flex-1 w-full rounded-2xl border bg-black/40 flex flex-col items-center justify-center relative transition-all duration-300 min-h-[0] ${
            isEditMode
              ? "border-yellow-600/30 bg-yellow-600/[0.02]"
              : "border-white/10 hover:border-white/30 hover:bg-white/10 cursor-pointer shadow-lg"
          }`}
        >
          {/* Nome Caratteristica in alto, allineato con la prima riga a destra */}
          <div className="absolute top-[8px] sm:top-[12px] left-1 right-1 flex items-center justify-center">
            <span className="text-[10cqw] leading-none tracking-tighter text-yellow-600 font-cinzel font-black text-center truncate max-w-full uppercase">
              {charInfo.name}
            </span>
          </div>
          {/* Modificatore in grande */}
          <div className="font-cinzel font-bold text-4xl sm:text-[42px] text-white drop-shadow-md mt-5">
            {dndMod >= 0 ? `+${dndMod}` : dndMod}
          </div>
        </div>

        {/* Rettangolo orizzontale sotto il quadrato per il Punteggio */}
        <div
          className={`h-9 sm:h-10 shrink-0 w-full rounded-xl border bg-black/40 flex items-center justify-center transition-all duration-300 overflow-hidden ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-sm"}`}
        >
          {isEditMode ? (
            <div className="flex items-center justify-between w-full px-1.5 sm:px-2 h-full">
              <button
                onClick={(e) => handleChange(e, -1)}
                className="text-white/40 hover:text-white transition-colors cursor-pointer p-0.5 shrink-0"
                title="Diminuisci"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="font-cinzel font-bold text-[11px] sm:text-[13px] text-yellow-600/90 shrink-0">
                {dndScore}
              </span>
              <button
                onClick={(e) => handleChange(e, 1)}
                className="text-white/40 hover:text-white transition-colors cursor-pointer p-0.5 shrink-0"
                title="Aumenta"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center leading-none">
              <span className="text-[7.5px] sm:text-[8px] text-yellow-600 uppercase tracking-widest mb-0.5 font-bold">
                PUNTEGGIO
              </span>
              <span className="font-cinzel font-black text-[13px] sm:text-[14px] text-white/80">
                {dndScore}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2/3 DESTRA: Rettangolo orizzontale che contiene Tiro Salvezza e Abilità */}
      <div
        className={`flex-1 rounded-2xl border py-[10px] px-1 sm:px-1.5 flex flex-col justify-between bg-black/40 border-white/10 md:hover:border-white/20 transition-all shadow-lg min-h-[0] relative self-stretch h-full`}
      >
        <div className="flex flex-col gap-[2px] w-full min-h-[0] h-full justify-between">
          {items.map((item, index) => {
            let actualMod = dndMod;
            if (
              item.type === "salvezza" &&
              char.dndProficiencies?.saves?.includes(statKey)
            ) {
              actualMod += char.proficiency?.current || 2;
            } else if (item.type === "skill") {
              if (char.dndProficiencies?.skills?.includes(item.name))
                actualMod += char.proficiency?.current || 2;
              if (char.dndProficiencies?.expertise?.includes(item.name))
                actualMod += char.proficiency?.current || 2;
            }
            const formattedMod =
              actualMod >= 0 ? `+${actualMod}` : `${actualMod}`;
            return (
              <div
                key={index}
                onClick={() => {
                  if (!isEditMode && setDiceModal) {
                    setDiceModal({
                      open: true,
                      trait: `${charInfo.abbr} (${item.name})`,
                      mod: actualMod,
                      rollType: item.type,
                      characteristicName: charInfo.name,
                      skillName: item.name,
                    });
                  }
                }}
                className={`group flex items-center justify-between rounded-lg border transition-all duration-200 select-none min-h-[14px] ${itemPadding} ${itemTextSize} ${
                  isEditMode
                    ? "bg-white/[0.03] border-white/5 cursor-default"
                    : "bg-white/[0.03] border-white/5 hover:border-yellow-600/30 hover:bg-yellow-600/[0.04] cursor-pointer"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-[0] h-full">
                  {item.type === "salvezza" ? (
                    <span
                      onClick={(e) => {
                        if (isEditMode) {
                          e.stopPropagation();
                          const saves = char.dndProficiencies?.saves || [];
                          updateDeep(
                            "dndProficiencies",
                            "saves",
                            saves.includes(statKey)
                              ? saves.filter((x: string) => x !== statKey)
                              : [...saves, statKey],
                          );
                        }
                      }}
                      className={`w-[6px] h-[6px] sm:w-[8px] sm:h-[8px] rounded-full shrink-0 transition-all ${
                        isEditMode ? "cursor-pointer hover:scale-125" : ""
                      } ${
                        char.dndProficiencies?.saves?.includes(statKey)
                          ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                          : "bg-white/10 hover:bg-white/30"
                      }`}
                    />
                  ) : (
                    <div className="flex items-center gap-[4px] sm:gap-[5px] shrink-0">
                      <span
                        onClick={(e) => {
                          if (isEditMode) {
                            e.stopPropagation();
                            const skills = char.dndProficiencies?.skills || [];
                            const exp = char.dndProficiencies?.expertise || [];
                            const hasProf = skills.includes(item.name);
                            updateDeep(
                              "dndProficiencies",
                              "skills",
                              hasProf
                                ? skills.filter((x: string) => x !== item.name)
                                : [...skills, item.name],
                            );
                            if (hasProf)
                              updateDeep(
                                "dndProficiencies",
                                "expertise",
                                exp.filter((x: string) => x !== item.name),
                              );
                          }
                        }}
                        className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full shrink-0 transition-all ${
                          isEditMode ? "cursor-pointer hover:scale-125" : ""
                        } ${
                          char.dndProficiencies?.skills?.includes(item.name)
                            ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                            : "bg-white/10 hover:bg-white/30"
                        }`}
                      />
                      <span
                        onClick={(e) => {
                          if (isEditMode) {
                            e.stopPropagation();
                            const skills = char.dndProficiencies?.skills || [];
                            const exp = char.dndProficiencies?.expertise || [];
                            if (!skills.includes(item.name)) return;
                            updateDeep(
                              "dndProficiencies",
                              "expertise",
                              exp.includes(item.name)
                                ? exp.filter((x: string) => x !== item.name)
                                : [...exp, item.name],
                            );
                          }
                        }}
                        className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rotate-45 shrink-0 transition-all ${
                          isEditMode
                            ? char.dndProficiencies?.skills?.includes(item.name)
                              ? "cursor-pointer hover:scale-125"
                              : "cursor-not-allowed opacity-50"
                            : ""
                        } ${
                          char.dndProficiencies?.expertise?.includes(item.name)
                            ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                            : "bg-white/10 hover:bg-white/30"
                        }`}
                      />
                    </div>
                  )}
                  <span
                    className={`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide ${
                      item.type === "salvezza"
                        ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                        : "text-white group-hover:text-white"
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
                <span
                  className={`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform ${
                    item.type === "salvezza"
                      ? "text-yellow-600 group-hover:text-yellow-500"
                      : "text-white group-hover:text-white"
                  }`}
                >
                  {formattedMod}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ExperienceRow = ({ exp, onUpdate, onDelete, isEditMode }: any) => {
  const update = (field: string, val: any) =>
    onUpdate({ ...exp, [field]: val });
  return (
    <div className="flex flex-col gap-1 mb-2 bg-white/[0.02] p-3 rounded-[1rem] border border-white/10 shadow-[0_2px_10px_rgba(0,0,0,0.2)] relative">
      <div className="flex items-center gap-2">
        {isEditMode ? (
          <input
            value={exp.text}
            onChange={(e) => update("text", e.target.value)}
            className="bg-transparent text-[9px] font-bold text-gray-200 flex-1 px-1 focus:outline-none font-sans uppercase tracking-wider truncate"
            placeholder="Nuova Esperienza..."
          />
        ) : (
          <span className="text-[9px] font-bold text-gray-200 flex-1 px-1 font-sans uppercase tracking-wider truncate leading-tight">
            {exp.text || "Vuoto"}
          </span>
        )}
        <div className="flex items-center border-l border-white/10 pl-2 gap-1">
          {isEditMode && (
            <button
              onClick={() => exp.mod > -10 && update("mod", exp.mod - 1)}
              className="text-white/30 hover:text-white transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
          )}
          <div
            className={`text-[10px] font-bold w-6 text-center font-cinzel ${exp.mod === 0 ? "text-gray-500" : "text-white"}`}
          >
            {exp.mod > 0 ? "+" + exp.mod : exp.mod}
          </div>
          {isEditMode && (
            <button
              onClick={() => exp.mod < 10 && update("mod", exp.mod + 1)}
              className="text-white/30 hover:text-white transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1 mt-1">
        <span className="text-[8px] text-yellow-400 uppercase font-black tracking-widest mr-auto">
          Costo Speranza
        </span>
        {isEditMode ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => exp.cost > 1 && update("cost", exp.cost - 1)}
              className="text-white/30 hover:text-white transition-colors"
            >
              <Minus size={10} />
            </button>
            <div className="text-[9px] font-bold text-yellow-400 w-3 text-center">
              {exp.cost || 1}
            </div>
            <button
              onClick={() => exp.cost < 5 && update("cost", exp.cost + 1)}
              className="text-white/30 hover:text-white transition-colors"
            >
              <Plus size={10} />
            </button>
          </div>
        ) : (
          <div className="text-[8px] font-black text-yellow-400 px-1.5 py-0.5 tracking-widest">
            {exp.cost || 1}
          </div>
        )}
      </div>

      {isEditMode && onDelete && (
        <div className="w-full flex justify-center mt-2 pt-2 border-t border-red-500/20">
          <button
            onClick={onDelete}
            className="text-[9px] text-red-500/70 hover:text-red-500 uppercase tracking-[0.2em] font-black transition-colors"
          >
            Cancella Esperienza
          </button>
        </div>
      )}
    </div>
  );
};

const HorizontalWeaponCard = ({
  weapon,
  label,
  onRollAttack,
  onRollDamage,
  isCrit,
  hideButtons,
  actionLabel,
  onAction,
  durabilityState,
  forceOpen,
  proficiency,
  characteristicMod = 0,
  attackMod = 0,
  alternativeMode,
  onToggleAlternativeMode,
  selectedTrait = "Forza",
  onSelectTrait,
  ammo = 20,
  onSetAmmo,
  requiresAmmo = false,
  isOpenControlled,
  onToggleControlled,
  hideMetadata = false,
  fixedHeightClass = "",
  isRaging = false,
  rageDamageBonus = 0,
}: any) => {
  const [internalIsOpen, setInternalIsOpen] = useState(
    forceOpen ? true : !hideButtons,
  );

  const isOpen =
    isOpenControlled !== undefined ? isOpenControlled : internalIsOpen;

  useEffect(() => {
    if (forceOpen) setInternalIsOpen(true);
  }, [forceOpen]);

  const effDamageRows = useMemo(() => {
    const rows = weapon.damageRows || [
      { count: 1, die: "d8", mod: 0, type: "fis" },
    ];
    return rows.map((r: any) => ({
      ...r,
      count: r.count,
    }));
  }, [weapon.damageRows, proficiency]);

  const damageLabel = useMemo(() => {
    let diceMap: any = {},
      mod1 = 0,
      mod2 = 0;
    effDamageRows.forEach((r: any) => {
      diceMap[r.die] = (diceMap[r.die] || 0) + (r.count || 0);
      mod1 += r.mod || 0;
      mod2 += r.mod2 || 0;
    });
    let str = Object.keys(diceMap)
      .filter((d) => diceMap[d] > 0)
      .map((d) => `${diceMap[d]}${d.toUpperCase()}`)
      .join(" + ");
    const totalMod = mod1 + mod2 + characteristicMod + (isRaging ? rageDamageBonus : 0);
    if (totalMod !== 0)
      str += totalMod > 0 ? ` + ${totalMod}` : ` - ${Math.abs(totalMod)}`;
    return str || "-";
  }, [effDamageRows, characteristicMod, isRaging, rageDamageBonus]);

  // Extract new combat_logic and raw data values
  const combatLogic =
    weapon?.originalCard?.raw?.combat_logic ||
    weapon?.raw?.combat_logic ||
    weapon?.combat_logic;
  const rawData = weapon?.originalCard?.raw || weapon?.raw || {};

  const displayWeaponName =
    combatLogic?.name || weapon?.name || weapon?.originalCard?.name || "Arma";
  const wType = combatLogic?.type || rawData.type || weapon?.category || "Arma";
  const wRarity = combatLogic?.rarity || rawData.rarity || "Comune";
  const wWeight =
    combatLogic?.weight_kg !== undefined
      ? combatLogic.weight_kg
      : rawData.weight_kg !== undefined
        ? rawData.weight_kg
        : rawData.weight !== undefined
          ? rawData.weight
          : weapon?.weight !== undefined
            ? weapon.weight
            : "1.5";
  const wCost = combatLogic?.cost || rawData.cost || weapon?.cost || "15 mo";
  const metadataRow = `${wType} ${wRarity} ; Peso: ${wWeight} kg ; Costo: ${wCost}`;

  // Check features/properties
  const hasFinesse = !!(
    combatLogic?.finesse_options || rawData?.finesse_options
  );
  const hasVersatile = !!(
    combatLogic?.versatile_options || rawData?.versatile_options
  );

  // Compute alternative damage for versatile weapons
  const damageStringOne = damageLabel;
  const damageStringTwo = useMemo(() => {
    let alternativeDamage =
      combatLogic?.versatile_options?.two_handed_damage_dice ||
      rawData?.versatile_options?.two_handed_damage_dice;
    if (!alternativeDamage) {
      const versatileFeature = (
        weapon?.originalCard?.raw ||
        weapon?.raw ||
        weapon
      )?.features?.find(
        (f: any) =>
          (f.name || "").toLowerCase() === "versatile" ||
          (f.name || "").toLowerCase().includes("versatile"),
      );
      if (
        versatileFeature &&
        typeof versatileFeature.description === "string"
      ) {
        const match = versatileFeature.description.match(/d(\d+)/i);
        if (match) {
          alternativeDamage = `1d${match[1]}`;
        }
      }
    }
    let dString = alternativeDamage || "-";
    if (dString && dString !== "-") {
      const match = dString.match(/(?:(\d+)\s*)?([dD]\d+)(?:\s*\+\s*(\d+))?/);
      if (match) {
        let baseCount = match[1] ? parseInt(match[1]) : 1;
        const staticMod = match[3] ? parseInt(match[3]) : 0;
        const totalModTwo = staticMod + characteristicMod + (isRaging ? rageDamageBonus : 0);
        dString = `${baseCount}${match[2]}${totalModTwo !== 0 ? (totalModTwo > 0 ? `+${totalModTwo}` : totalModTwo.toString()) : ""}`;
      }
    }
    return dString;
  }, [combatLogic, rawData, weapon, proficiency, characteristicMod, isRaging, rageDamageBonus]);

  // Compute Portata conditionally
  const thrownOptions = combatLogic?.thrown_options || rawData?.thrown_options;
  let displayRange = "Mischia";
  if (thrownOptions) {
    const rangeVal = thrownOptions.range_normal_long || "6/18";
    displayRange = `Mischia / Lancio: (${rangeVal})`;
  } else {
    displayRange =
      combatLogic?.range || rawData?.range || weapon?.range || "Mischia";
  }

  return (
    <div
      className={`bg-white/[0.03] border border-white/10 rounded-xl px-2 xs:px-3 sm:px-4 py-1.5 xs:py-2 sm:py-2.5 relative overflow-hidden group flex flex-col ${fixedHeightClass}`}
    >
      <div
        className={`text-left flex justify-between items-start ${forceOpen && isOpenControlled === undefined ? "" : "cursor-pointer"}`}
        onClick={() => {
          if (onToggleControlled) {
            onToggleControlled();
          } else if (!forceOpen) {
            setInternalIsOpen(!isOpen);
          }
        }}
      >
        <div className="flex-grow min-w-0">
          <div className="flex justify-between items-center mb-0.5 sm:mb-1">
            <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-yellow-600 leading-tight block">
              {wType}
            </span>
          </div>

          <div className="flex flex-col items-start w-full min-w-0 pr-2">
            <span className="text-sm xs:text-base sm:text-lg font-cinzel font-bold text-white uppercase tracking-tight leading-tight block truncate w-full">
              {displayWeaponName}
            </span>
            {isOpen && !hideMetadata && (
              <span className="text-[10px] text-white/50 block font-sans tracking-wide mt-0.5 truncate max-w-full">
                {metadataRow}
              </span>
            )}
            {hideButtons && (hasVersatile || hasFinesse) && (isOpen || forceOpen) && (
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 mt-1.5 sm:mt-2 shrink-0">
                {hasFinesse && !hideMetadata && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const nextTrait =
                        selectedTrait === "Forza" ? "Destrezza" : "Forza";
                      if (onSelectTrait) onSelectTrait(nextTrait);
                    }}
                    className="px-1.5 xs:px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[6.5px] xs:text-[7.5px] sm:text-[8.5px] font-black uppercase tracking-wider transition-all border flex items-center gap-0.5 sm:gap-1 focus:outline-none cursor-pointer bg-white/[0.08] border-white/25 text-white hover:bg-white/[0.15] hover:border-white/40 whitespace-nowrap shrink-0"
                  >
                    Cambia Caratteristica
                  </button>
                )}
                {hasVersatile && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (alternativeMode && onToggleAlternativeMode) {
                          onToggleAlternativeMode();
                        }
                      }}
                      className={`px-1.5 xs:px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[7px] xs:text-[7.5px] sm:text-[8.5px] font-black uppercase tracking-wider transition-all border flex items-center gap-0.5 sm:gap-1 focus:outline-none cursor-pointer ${
                        !alternativeMode
                          ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_8px_rgba(202,138,4,0.3)]"
                          : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                      }`}
                    >
                      a una mano
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!alternativeMode && onToggleAlternativeMode) {
                          onToggleAlternativeMode();
                        }
                      }}
                      className={`px-1.5 xs:px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[7px] xs:text-[7.5px] sm:text-[8.5px] font-black uppercase tracking-wider transition-all border flex items-center gap-0.5 sm:gap-1 focus:outline-none cursor-pointer ${
                        alternativeMode
                          ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_8px_rgba(202,138,4,0.3)]"
                          : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                      }`}
                    >
                      a due mani
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="ml-4 mt-1 text-white/40 shrink-0">
          {!forceOpen &&
            (isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />)}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 8 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-stretch justify-between bg-white/5 rounded-lg px-2 xs:px-3 py-1 xs:py-1.5 sm:py-2 mb-1 xs:mb-1.5 sm:mb-2 border border-white/5">
              <div className="flex flex-col items-center justify-center flex-auto min-w-0 px-1">
                <span className="text-[6px] xs:text-[7px] font-black text-yellow-600 uppercase tracking-widest leading-none mb-0.5">
                  Danno
                </span>
                {hasVersatile && hideButtons ? (
                  <span className="text-[8px] xs:text-[9.5px] font-bold uppercase text-center w-full block leading-tight truncate">
                    <span
                      className={`block ${!alternativeMode ? "text-red-400 font-black" : "text-white/45"}`}
                    >
                      {damageStringOne}
                    </span>
                    <span
                      className={`block ${alternativeMode ? "text-red-400 font-black" : "text-white/45"}`}
                    >
                      {damageStringTwo}
                    </span>
                  </span>
                ) : (
                  <span className="text-[8.5px] xs:text-[10px] font-bold text-red-400 uppercase text-center w-full block truncate">
                    {hasVersatile ? (alternativeMode ? damageStringTwo : damageStringOne) : damageLabel}
                  </span>
                )}
              </div>
              <div className="w-[1px] h-auto bg-white/10 self-stretch my-0.5" />
              <div className="flex flex-col items-center justify-center flex-auto min-w-0 px-1">
                <span className="text-[6px] xs:text-[7px] font-black text-yellow-600 uppercase tracking-widest leading-none mb-0.5">
                  Tipo
                </span>
                <span className="text-[8.5px] xs:text-[10px] font-bold text-white uppercase text-center w-full truncate">
                  {combatLogic?.damage_type || weapon.type}
                </span>
              </div>
              <div className="w-[1px] h-auto bg-white/10 self-stretch my-0.5" />
              <div className="flex flex-col items-center justify-center flex-auto min-w-0 px-1">
                <span className="text-[6px] xs:text-[7px] font-black text-yellow-600 uppercase tracking-widest leading-none mb-0.5">
                  Portata
                </span>
                {displayRange.includes(" / ") ? (
                  <span className="text-[8.5px] xs:text-[10px] font-bold text-white uppercase text-center w-full block leading-tight truncate">
                    {displayRange.split(" / ").map((p: string, i: number) => (
                      <span key={i} className="block mt-0.5">
                        {formatRangePart(p)}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="text-[8.5px] xs:text-[10px] font-bold text-white uppercase text-center w-full leading-tight truncate">
                    {displayRange}
                  </span>
                )}
              </div>
              <div className="w-[1px] h-auto bg-white/10 self-stretch my-0.5" />
              <div className="flex flex-col items-center justify-center flex-auto min-w-0 px-1 border-r border-white/10 mr-1 pr-1">
                <span className="text-[6px] xs:text-[7px] font-black text-yellow-600 uppercase tracking-widest leading-none mb-0.5">
                  TxC
                </span>
                <span className="text-[8.5px] xs:text-[10px] font-bold text-white uppercase text-center w-full leading-tight truncate">
                  {attackMod >= 0 ? '+' + attackMod : attackMod}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center flex-auto min-w-0 px-1">
                <span className="text-[6px] xs:text-[7px] font-black text-yellow-600 uppercase tracking-widest leading-none mb-0.5">
                  Caratteristica
                </span>
                {hasFinesse && hideButtons ? (
                  <span className="text-[8px] xs:text-[9.5px] font-bold uppercase text-center w-full block leading-tight truncate">
                    <span
                      className={`block ${selectedTrait === "Forza" ? "text-white font-black" : "text-white/45"}`}
                    >
                      FORZA
                    </span>
                    <span
                      className={`block ${selectedTrait === "Destrezza" ? "text-white font-black" : "text-white/45"}`}
                    >
                      DESTREZZA
                    </span>
                  </span>
                ) : (
                  <span className="text-[8.5px] xs:text-[10px] font-bold text-white uppercase text-center w-full leading-tight break-words truncate">
                    {hasFinesse ? (selectedTrait === "Forza" ? "FORZA" : "DESTREZZA") : (() => {
                      const tr =
                        REVERSE_TRAIT_MAP[weapon.trait] || weapon.trait || "";
                      return tr.includes(" / ")
                        ? tr.split(" / ").map((t: string, i: number) => (
                            <span key={i} className="block mt-0.5">
                              {t.trim()}
                            </span>
                          ))
                        : tr.includes("/")
                          ? tr.split("/").map((t: string, i: number) => (
                              <span key={i} className="block mt-0.5">
                                {t.trim()}
                              </span>
                            ))
                          : tr;
                    })()}
                  </span>
                )}
              </div>
              {durabilityState && durabilityState.max > 0 && (
                <>
                  <div className="w-[1px] h-auto bg-white/10 self-stretch my-0.5" />
                  <div className="flex flex-col items-center justify-center flex-auto min-w-0 px-1">
                    <span className="text-[6px] xs:text-[7px] font-black text-yellow-600 uppercase tracking-widest leading-none mb-0.5">
                      Slot Armatura
                    </span>
                    <span className="text-[8.5px] xs:text-[10px] font-bold text-gray-100 uppercase text-center w-full truncate">
                      {durabilityState.max}
                    </span>
                  </div>
                </>
              )}
            </div>

            {requiresAmmo && onSetAmmo && (
              <div className="mt-0.5 xs:mt-1 mb-1 xs:mb-2 px-2 xs:px-3 py-0.5 xs:py-1 bg-white/5 border border-white/5 rounded-lg flex items-center justify-between gap-2 text-left">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="w-1 h-1 xs:w-1.5 xs:h-1.5 rounded-full bg-yellow-500 shrink-0" />
                  <span className="text-[7.5px] xs:text-[8px] font-black uppercase text-yellow-600 tracking-wider">
                    Munizioni Residue
                  </span>
                </div>
                <div className="flex items-center gap-1 xs:gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetAmmo(Math.max(0, ammo - 1));
                    }}
                    className="w-4 h-4 xs:w-5 xs:h-5 rounded bg-white/5 hover:bg-white/10 active:scale-95 flex items-center justify-center font-bold text-[9px] xs:text-xs text-white border border-white/5 transition-all"
                  >
                    -
                  </button>
                  <span className="font-mono text-[10px] xs:text-xs font-black text-white w-6 xs:w-7 text-center bg-black/40 py-px rounded border border-white/5">
                    {ammo}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetAmmo(ammo + 1);
                    }}
                    className="w-4 h-4 xs:w-5 xs:h-5 rounded bg-white/5 hover:bg-white/10 active:scale-95 flex items-center justify-center font-bold text-[9px] xs:text-xs text-white border border-white/5 transition-all"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {!hideButtons && (
              <div className="grid grid-cols-2 gap-1.5 xs:gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRollAttack(weapon);
                  }}
                  className="py-1 xs:py-1.5 sm:py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9.5px] xs:text-[10px] sm:text-[11px] font-cinzel font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95 shadow-sm"
                >
                  Attacco
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRollDamage(weapon);
                  }}
                  className={`py-1 xs:py-1.5 sm:py-2 rounded-lg text-[9.5px] xs:text-[10px] sm:text-[11px] font-cinzel font-bold uppercase tracking-widest transition-all active:scale-95 border shadow-sm ${isCrit ? "bg-yellow-600 text-black border-yellow-600 crit-btn" : "bg-red-900/20 text-white border-red-500/20 hover:bg-red-800/30"}`}
                >
                  {isCrit ? "Critico" : "Danni"}
                </button>
              </div>
            )}

            {weapon.featureName && !hideMetadata ? (
              <div className="mt-2 pt-2 border-t border-white/5">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black text-yellow-600 uppercase tracking-widest">
                    {weapon.featureName}
                  </span>
                  <p className="text-[13px] text-white italic leading-relaxed font-sans">
                    {weapon.featureDescription}
                  </p>
                </div>
              </div>
            ) : weapon.originalCard?.raw?.features?.length > 0 &&
              !hideMetadata ? (
              <div className="mt-2 pt-2 border-t border-white/5">
                <div className="flex flex-col gap-2">
                  {weapon.originalCard.raw.features.map((f: any, i: number) => (
                    <div key={i} className="flex flex-col gap-1">
                      <span className="text-[10px] font-black text-yellow-600 uppercase tracking-widest">
                        {f.name}
                      </span>
                      <p className="text-[13px] text-white italic leading-relaxed font-sans">
                        {f.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {(weapon.originalCard?.description ||
              weapon.originalCard?.raw?.description) &&
              !hideMetadata && (
                <div className="mt-2 pt-2 border-t border-white/5">
                  <p className="text-[11px] text-white italic leading-relaxed font-sans">
                    {weapon.originalCard.description ||
                      weapon.originalCard.raw.description}
                  </p>
                </div>
              )}

            {durabilityState && durabilityState.max > 0 && (
              <div className="mt-2 xs:mt-3 pt-2 xs:pt-3 flex flex-col border-t border-white/5 pointer-events-none gap-1 xs:gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-yellow-600 text-left">
                  Slot Armatura Disponibili
                </span>
                <div className="flex h-[24px] xs:h-[32px] justify-start w-full">
                  <MultiRowPipTracker
                    max={durabilityState.max}
                    current={durabilityState.broken}
                    type="armor"
                    label=""
                    hideLabel={true}
                    isInteractive={false}
                    alignLeft={true}
                  />
                </div>
              </div>
            )}

            {onAction && (
              <div className="mt-2 xs:mt-3 pt-2 xs:pt-3 border-t border-white/5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction();
                  }}
                  className="w-full py-1.5 xs:py-2 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 rounded-xl text-[8.5px] xs:text-[9px] font-black uppercase tracking-widest border border-yellow-600/30 transition-all active:scale-95"
                >
                  {actionLabel}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const D4Modal = ({ isOpen, onClose, title, subtitle }: any) => {
  const [rollResult, setRollResult] = useState<number | "main" | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [animDie, setAnimDie] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setRollResult(null);
      setIsRolling(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRoll = () => {
    setIsRolling(true);
    const interval = setInterval(() => {
      setAnimDie(Math.floor(Math.random() * 4) + 1);
    }, 50);

    setTimeout(() => {
      clearInterval(interval);
      const res = Math.floor(Math.random() * 4) + 1;
      setAnimDie(res);
      setRollResult(res);
      setIsRolling(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
        <h2 className="font-cinzel text-center mb-6 tracking-wide">
          <span className="block text-xl font-bold text-white uppercase">
            {title}
          </span>
          {subtitle && (
            <span className="block text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-wider mt-1.5">
              {subtitle}
            </span>
          )}
        </h2>

        {!rollResult && !isRolling ? (
          <>
            <div className="text-center py-6">
              <div className="flex justify-center mb-8">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold bg-white text-black rounded-2xl shadow-xl border-2 border-yellow-600/50">
                    D4
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={handleRoll}
              className="w-full py-4 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-2xl text-base uppercase tracking-widest shadow-[0_10px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95"
            >
              Lancia Dadi
            </button>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="flex justify-center gap-8 mb-8">
              <div className="flex flex-col items-center">
                <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                  D4
                </span>
                <div className="w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold bg-white text-black rounded-2xl shadow-xl border-2 border-yellow-600/50">
                  {isRolling ? animDie : rollResult}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {!isRolling && (
          <button
            onClick={onClose}
            className="mt-8 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
          >
            Chiudi Finestra
          </button>
        )}
      </motion.div>
    </div>
  );
};

const DiceModal = ({
  isOpen,
  onClose,
  trait,
  mod,
  featureBonus,
  featureName,
  experiences,
  currentHope,
  onRoll,
  rollType,
  characteristicName,
  skillName,
  isRaging,
  isReckless,
  proficiencyBonus,
  weaponName,
  isAttack,
  weaponTrait,
  isMeleeWeapon,
}: any) => {
  const [selectedExps, setSelectedExps] = useState<number[]>([]);
  const [rollResult, setRollResult] = useState<any>(null);
  const [rollMode, setRollMode] = useState("normal");
  const [isRolling, setIsRolling] = useState(false);
  const [animDice, setAnimDice] = useState({ d20: 1, d20_alt: 1 });

  useEffect(() => {
    if (isOpen) {
      setSelectedExps([]);
      setRollResult(null);

      const isStrengthSave =
        rollType === "salvezza" &&
        ["forza", "str", "for", "strength"].includes((characteristicName || "").toLowerCase().trim());
      const isAthleticsSkill = rollType === "skill" && ["atletica", "athletics"].includes((skillName || "").toLowerCase().trim());
      const isStrengthCheck =
        (rollType === "caratteristica" &&
          ["forza", "str", "for", "strength"].includes((characteristicName || "").toLowerCase().trim())) ||
        (trait &&
          (trait.toLowerCase().includes("forza") || trait.toLowerCase().includes("strength") || trait.toLowerCase().includes("str") || trait.toLowerCase().includes("for")) &&
          (trait.toLowerCase().includes("caratteristica") || trait.toLowerCase().includes("check") || trait.toLowerCase().includes("prova")));
      const shouldHaveRageAdvantage =
        isRaging && (isStrengthSave || isAthleticsSkill || isStrengthCheck);

      const isStrengthWeapon = ["forza", "str", "for", "strength"].includes((weaponTrait || characteristicName || trait || "").toLowerCase().trim());
      const shouldHaveRecklessAdvantage = isReckless && isAttack && isMeleeWeapon && isStrengthWeapon;

      setRollMode((shouldHaveRageAdvantage || shouldHaveRecklessAdvantage) ? "adv" : "normal");
      setIsRolling(false);
    }
  }, [isOpen, isRaging, isReckless, isAttack, isMeleeWeapon, weaponTrait, rollType, characteristicName, skillName, trait]);
  if (!isOpen) return null;

  const toggleExp = (index: number) => {
    const cost = experiences[index].cost || 1;
    const currentCost = selectedExps.reduce(
      (acc, idx) => acc + (experiences[idx].cost || 1),
      0,
    );
    if (selectedExps.includes(index))
      setSelectedExps(selectedExps.filter((i) => i !== index));
    else if (currentCost + cost <= currentHope)
      setSelectedExps([...selectedExps, index]);
  };

  const handleRoll = () => {
    setIsRolling(true);
    const interval = setInterval(
      () =>
        setAnimDice({
          d20: Math.floor(Math.random() * 20) + 1,
          d20_alt: Math.floor(Math.random() * 20) + 1,
        }),
      80,
    );
    setTimeout(() => {
      clearInterval(interval);
      const d20_1 = Math.floor(Math.random() * 20) + 1;
      const d20_2 = Math.floor(Math.random() * 20) + 1;
      let d20 = d20_1;
      if (rollMode === "adv") {
        d20 = Math.max(d20_1, d20_2);
      } else if (rollMode === "dis") {
        d20 = Math.min(d20_1, d20_2);
      }

      const expBonus = selectedExps.reduce(
        (acc, i) => acc + (experiences[i].mod || 0),
        0,
      );
      const isCrit = d20 === 20;
      const isCritFail = d20 === 1;
      const fBonus = featureBonus || 0;
      const pBonus = proficiencyBonus || 0;
      const total = d20 + mod + fBonus + pBonus + expBonus;
      setRollResult({ d20, d20_1, d20_2, expBonus, total, isCrit, isCritFail });
      setIsRolling(false);
      if (onRoll)
        onRoll({
          cost: selectedExps.reduce(
            (acc, i) => acc + (experiences[i].cost || 1),
            0,
          ),
          isHope: d20 >= 11,
          isCrit,
          d20,
        });
    }, 1000);
  };

  const DND_ABBR_MAP: Record<string, string> = {
    FOR: "Forza",
    DES: "Destrezza",
    COS: "Costituzione",
    INT: "Intelligenza",
    SAG: "Saggezza",
    CAR: "Carisma",
    STR: "Forza",
    DEX: "Destrezza",
    CON: "Costituzione",
    WIS: "Saggezza",
    CHA: "Carisma",
  };

  const expandAbbr = (abbr: string): string => {
    const clean = abbr.trim().toUpperCase();
    return DND_ABBR_MAP[clean] || abbr;
  };

  let line1 = `Tiro ${trait}`;
  let line2 = "";

  if (isAttack) {
    line1 = "Tiro per colpire";
    line2 = weaponName || "";
  } else if (rollType === "salvezza") {
    line1 = "Tiro salvezza";
    line2 = expandAbbr(characteristicName || "");
  } else if (rollType === "skill") {
    line1 = `Tiro su ${skillName}`;
    line2 = `(${expandAbbr(characteristicName || "")})`;
  } else if (rollType === "caratteristica") {
    const displayCharName = characteristicName
      ? expandAbbr(characteristicName).toLowerCase()
      : "";
    line1 = `Tiro ${displayCharName}`;
    line2 = "(prova caratteristica)";
  } else if (trait && trait.includes(" (Tiro Salvezza)")) {
    const charName = trait.replace(" (Tiro Salvezza)", "").trim();
    line1 = "Tiro salvezza";
    line2 = expandAbbr(charName);
  } else if (trait && trait.includes(" (Prova di Caratteristica)")) {
    const charName = trait.replace(" (Prova di Caratteristica)", "").trim();
    const displayChar = expandAbbr(charName);
    line1 = `Tiro ${displayChar.toLowerCase()}`;
    line2 = "(prova caratteristica)";
  } else if (trait && trait.includes(" (") && trait.includes(")")) {
    // E.g. "INT (Indagare)"
    const match = trait.match(/\(([^)]+)\)/);
    if (match) {
      const parsedSkill = match[1];
      line1 = `Tiro su ${parsedSkill}`;
      const firstPart = trait.split("(")[0].trim().toUpperCase();
      const displayChar = expandAbbr(firstPart);
      line2 = `(${displayChar})`;
    }
  } else if (trait === "Tiri Salvezza contro Morte") {
    line1 = "Tiro salvezza";
    line2 = "Morte";
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
        <h2 className="font-cinzel text-center mb-6 tracking-wide">
          <span className="block text-xl font-bold text-white uppercase">
            {line1}
          </span>
          {line2 && (
            <span className="block text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-wider mt-1.5">
              {line2}
            </span>
          )}
        </h2>
        {!rollResult && !isRolling ? (
          <>
            <div className="flex mb-6 bg-white/5 rounded-full p-1 border-2 border-white/5">
              {["dis", "normal", "adv"].map((m) => (
                <div
                  key={m}
                  onClick={() => setRollMode(m)}
                  className={`flex-1 text-center py-2.5 text-[9px] uppercase font-cinzel font-black tracking-widest cursor-pointer rounded-full transition-all ${rollMode === m ? (m === "adv" ? "bg-green-700 text-white" : m === "dis" ? "bg-red-900 text-white" : "bg-white/10 text-white shadow-inner") : "text-white/30 hover:text-white"}`}
                >
                  {m === "normal"
                    ? "Normale"
                    : m === "adv"
                      ? "Vantaggio"
                      : "Svantaggio"}
                </div>
              ))}
            </div>
            <div className="text-center text-gray-500 text-xs mb-6 uppercase tracking-widest font-bold">
              {isAttack ? (
                <>
                  Modificatore Base:{" "}
                  <b className="text-white">
                    {(() => {
                      const totalAttackMod = (mod || 0) + (featureBonus || 0) + (proficiencyBonus || 0);
                      return totalAttackMod > 0 ? `+${totalAttackMod}` : totalAttackMod;
                    })()}
                  </b>
                </>
              ) : (
                <>
                  Modificatore Base:{" "}
                  <b className="text-white">{mod > 0 ? "+" + mod : mod}</b>
                  {featureBonus ? (
                    <span>
                      {" "}
                      + {featureName}{" "}
                      <b className="text-white">
                        {featureBonus > 0 ? "+" + featureBonus : featureBonus}
                      </b>
                    </span>
                  ) : (
                    ""
                  )}
                  {proficiencyBonus ? (
                    <span>
                      {" "}
                      + Competenza{" "}
                      <b className="text-white">
                        +{proficiencyBonus}
                      </b>
                    </span>
                  ) : (
                    ""
                  )}
                </>
              )}
            </div>
            <button
              onClick={handleRoll}
              className="w-full py-4 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-2xl text-base uppercase tracking-widest shadow-[0_10px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95"
            >
              Lancia Dadi
            </button>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="flex justify-center gap-8 mb-8">
              {rollMode === "normal" ? (
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                    D20
                  </span>
                  <div className="w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold bg-white text-black rounded-2xl shadow-xl border-2 border-yellow-600/50">
                    {isRolling ? animDice.d20 : rollResult.d20}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                      Dado 1
                    </span>
                    <div
                      className={`w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold rounded-2xl shadow-xl transition-all ${
                        !isRolling &&
                        ((rollMode === "adv" &&
                          rollResult.d20_1 < rollResult.d20_2) ||
                          (rollMode === "dis" &&
                            rollResult.d20_1 > rollResult.d20_2))
                          ? "bg-[#111] text-white/30 border border-white/5 grayscale opacity-40 scale-95"
                          : "bg-white text-black border-2 border-yellow-600/50"
                      }`}
                    >
                      {isRolling ? animDice.d20 : rollResult.d20_1}
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                      Dado 2
                    </span>
                    <div
                      className={`w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold rounded-2xl shadow-xl transition-all ${
                        !isRolling &&
                        ((rollMode === "adv" &&
                          rollResult.d20_2 <= rollResult.d20_1) ||
                          (rollMode === "dis" &&
                            rollResult.d20_2 >= rollResult.d20_1))
                          ? "bg-[#111] text-white/30 border border-white/5 grayscale opacity-40 scale-95"
                          : "bg-white text-black border-2 border-yellow-600/50"
                      }`}
                    >
                      {isRolling ? animDice.d20_alt : rollResult.d20_2}
                    </div>
                  </div>
                </>
              )}
            </div>
            {!isRolling && rollResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-1">
                  Risultato Totale
                </div>
                <div className="text-7xl font-cinzel text-yellow-600 mb-2 font-bold drop-shadow-lg">
                  {rollResult.total}
                </div>
                {rollResult.isCrit && (
                  <div className="flex justify-center mb-4">
                    <div className="px-6 py-2.5 bg-yellow-600 text-black font-cinzel font-black border-2 border-white/20 shadow-xl uppercase tracking-[0.3em] rounded-full text-xs">
                      SUCCESSO CRITICO
                    </div>
                  </div>
                )}
                {rollResult.isCritFail && (
                  <div className="flex justify-center mb-4">
                    <div className="px-6 py-2.5 bg-red-600 text-black font-cinzel font-black border-2 border-white/20 shadow-xl uppercase tracking-[0.3em] rounded-full text-xs">
                      FALLIMENTO CRITICO
                    </div>
                  </div>
                )}
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">
                  (Dado D20: {rollResult.d20_1 !== rollResult.d20
                    ? `${rollResult.d20} (scelto tra ${rollResult.d20_1} e ${rollResult.d20_2})`
                    : rollResult.d20}
                  {isAttack ? (
                    `, Modificatore Base: ${(() => {
                      const totalAttackMod = (mod || 0) + (featureBonus || 0) + (proficiencyBonus || 0);
                      return totalAttackMod >= 0 ? `+${totalAttackMod}` : totalAttackMod;
                    })()}`
                  ) : (
                    <>
                      {mod !== 0 ? `, Modificatori: ${mod >= 0 ? "+" + mod : mod}` : ""}
                      {featureBonus ? `, ${featureName}: +${featureBonus}` : ""}
                      {proficiencyBonus ? `, Competenza: +${proficiencyBonus}` : ""}
                    </>
                  )}
                  )
                </div>
              </motion.div>
            )}
          </div>
        )}
        {!isRolling && (
          <button
            onClick={onClose}
            className="mt-8 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
          >
            Chiudi Finestra
          </button>
        )}
      </div>
    </div>
  );
};

const SecondWindModal = ({ 
  isOpen, 
  onClose, 
  fighterLevel, 
  currentHp, 
  maxHp,
  isUsed,
  onHeal 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  fighterLevel: number;
  currentHp: number;
  maxHp: number;
  isUsed: boolean;
  onHeal: (amount: number) => void;
}) => {
  const [rollResult, setRollResult] = useState<{ d10: number, total: number } | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const isFull = currentHp >= maxHp;

  useEffect(() => {
    if (!isOpen) {
      setRollResult(null);
      setIsRolling(false);
    }
  }, [isOpen]);

  const handleRoll = () => {
    if (isFull || isUsed) return;
    setIsRolling(true);
    setTimeout(() => {
      const d10 = Math.floor(Math.random() * 10) + 1;
      const total = d10 + fighterLevel;
      setRollResult({ d10, total });
      setIsRolling(false);
      onHeal(total);
    }, 800);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center"
      >
        <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-white/40 hover:text-white"
        >
          <X size={20} />
        </button>
        <h2 className="font-cinzel text-center tracking-wide text-xl font-bold text-white uppercase">
          Recuperare Energie
        </h2>
        <div className="text-[10px] uppercase tracking-widest font-black text-yellow-600 mb-6">
          Privilegio di Classe
        </div>

        {isUsed && !rollResult ? (
          <div className="text-white/70 mb-6">
            Hai già usato questo privilegio. Devi completare un Riposo Breve o un Riposo Lungo per ricaricarlo.
          </div>
        ) : isFull && !rollResult ? (
          <div className="text-white/70 mb-6">
            I tuoi Punti Ferita sono già al massimo. Il privilegio non può essere usato in questo momento.
          </div>
        ) : (
          <div className="w-full">
            {!rollResult && (
              <div className="text-white/70 mb-6 text-sm text-center">
                Lancia <span className="font-bold text-yellow-600">1d10 + {fighterLevel}</span> per recuperare Punti Ferita.
              </div>
            )}
            
            <AnimatePresence mode="wait">
              {isRolling ? (
                <motion.div
                  key="rolling"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-24 flex items-center justify-center mb-6"
                >
                  <Loader2 size={32} className="animate-spin text-yellow-600" />
                </motion.div>
              ) : rollResult ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 flex flex-col items-center"
                >
                  <div className="flex justify-center mb-4">
                      <div className="flex flex-col items-center">
                          <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">Dado (d10)</span>
                          <div className="w-16 h-16 flex items-center justify-center font-cinzel text-4xl font-bold bg-white text-black rounded-2xl shadow-xl">
                              {rollResult.d10}
                          </div>
                      </div>
                  </div>
                  <div className="text-[10px] text-white/50 font-bold uppercase mb-2">
                    (DADI: {rollResult.d10}, LIV. GUERRIERO: +{fighterLevel})
                  </div>
                  <div className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Totale Recuperato</div>
                  <div className="text-4xl font-black text-green-500 mb-6">+{rollResult.total} HP</div>

                  <button
                    onClick={onClose}
                    className="mt-8 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
                  >
                    Chiudi Finestra
                  </button>
                </motion.div>
              ) : (
                <div />
              )}
            </AnimatePresence>
            
            {!rollResult && (
              <div className="flex flex-col gap-2 w-full">
                <button
                  onClick={handleRoll}
                  disabled={isRolling}
                  className="w-full py-4 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-2xl text-base uppercase tracking-widest shadow-[0_10px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95 disabled:opacity-50"
                >
                  Lancia
                </button>
                <button
                  onClick={onClose}
                  className="mt-8 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
                >
                  Chiudi Finestra
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

const DiceRollerModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [diceCounts, setDiceCounts] = useState<Record<string, number>>({
    d4: 0, d6: 0, d8: 0, d10: 0, d12: 0, d20: 0, d100: 0
  });
  const [rollResult, setRollResult] = useState<{ results: Record<string, number[]>, total: number } | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const diceTypes = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"];

  useEffect(() => {
    if (!isOpen) {
      setDiceCounts({ d4: 0, d6: 0, d8: 0, d10: 0, d12: 0, d20: 0, d100: 0 });
      setRollResult(null);
      setIsRolling(false);
    }
  }, [isOpen]);

  const handleRoll = () => {
    const hasDice = Object.values(diceCounts).some((v: any) => v > 0);
    if (!hasDice) return;
    
    setIsRolling(true);
    setTimeout(() => {
      let total = 0;
      const results: Record<string, number[]> = {};
      diceTypes.forEach(d => {
        if (diceCounts[d] > 0) {
          results[d] = [];
          const sides = parseInt(d.substring(1));
          for (let i = 0; i < diceCounts[d]; i++) {
            const roll = Math.floor(Math.random() * sides) + 1;
            results[d].push(roll);
            total += roll;
          }
        }
      });
      setRollResult({ results, total });
      setIsRolling(false);
    }, 600);
  };

  const handleClear = () => {
    setDiceCounts({ d4: 0, d6: 0, d8: 0, d10: 0, d12: 0, d20: 0, d100: 0 });
    setRollResult(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg bg-[#111111] border border-white/10 p-5 rounded-2xl flex flex-col shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-cinzel font-bold text-yellow-600 mb-6 text-center uppercase">
          Lancio Dadi Personale
        </h2>
        
        <div className="flex flex-col sm:flex-row gap-6 mb-6">
          <div className="flex-1 flex flex-col gap-2">
            {diceTypes.map((d) => (
              <div key={d} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-2 px-3">
                <span className="text-[11px] font-bold text-white/70 uppercase tracking-wider">{d}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDiceCounts(p => ({ ...p, [d]: Math.max(0, p[d] - 1) }))}
                    className="w-6 h-6 flex items-center justify-center bg-black/40 text-white/40 hover:text-white rounded active:scale-95"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="text-sm font-mono text-white w-4 text-center">{diceCounts[d]}</span>
                  <button
                    onClick={() => setDiceCounts(p => ({ ...p, [d]: p[d] + 1 }))}
                    className="w-6 h-6 flex items-center justify-center bg-black/40 text-white/40 hover:text-white rounded active:scale-95"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex-[1.5]">
            <AnimatePresence mode="wait">
              {isRolling ? (
                <motion.div
                  key="rolling"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex items-center justify-center min-h-[200px]"
                >
                  <Loader2 size={32} className="animate-spin text-yellow-600" />
                </motion.div>
              ) : rollResult ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="bg-black/50 border border-white/10 rounded-xl p-4 h-full flex flex-col"
                >
                  <div className="flex flex-col gap-3 flex-1 overflow-y-auto">
                    {diceTypes.map(d => {
                      if (rollResult.results[d] && rollResult.results[d].length > 0) {
                        return (
                          <div key={`res-${d}`} className="flex flex-col gap-1.5">
                            <div className="text-[10px] text-white/50 font-bold uppercase">{d} ({rollResult.results[d].length} dadi)</div>
                            <div className="flex flex-wrap gap-1.5">
                              {rollResult.results[d].map((r, i) => (
                                <div key={i} className="px-2.5 py-1.5 bg-white/10 border border-white/20 rounded text-sm font-mono text-yellow-600 font-bold">
                                  {r}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-end justify-between shrink-0">
                    <span className="text-sm font-bold text-white/70 uppercase">Totale</span>
                    <span className="text-3xl font-black text-yellow-500 font-mono leading-none">{rollResult.total}</span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex items-center justify-center border border-dashed border-white/10 rounded-xl p-6 text-center text-white/30 text-xs min-h-[200px]"
                >
                  Seleziona i dadi a sinistra e lancia per vedere i risultati
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleClear}
            className="flex-1 py-3 text-xs font-bold text-white/50 border border-white/10 rounded-lg hover:text-white hover:bg-white/5 transition-colors uppercase tracking-wider"
          >
            Azzera
          </button>
          <button
            onClick={handleRoll}
            disabled={isRolling || !Object.values(diceCounts).some((v: any) => v > 0)}
            className="flex-[2] py-3 text-xs font-bold text-black bg-yellow-600 rounded-lg shadow-[0_0_15px_rgba(202,138,4,0.3)] hover:bg-yellow-500 hover:shadow-[0_0_20px_rgba(202,138,4,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            Lancia
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const DamageRollModal = ({
  isOpen,
  onClose,
  weapon,
  proficiency,
  characteristicMod = 0,
  isRaging = false,
  rageDamageBonus = 0,
  isCritical = false,
  isMezzorco = false,
  char,
  fetchedFightingStyles = [],
  onCriticalConsumed,
}: any) => {
  const [rollResult, setRollResult] = useState<any>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [animDiceArr, setAnimDiceArr] = useState<number[]>([1]);
  const [animDice, setAnimDice] = useState({ d1: 1, d2: 1 });
  const [localIsCritical, setLocalIsCritical] = useState(false);
  const [gwfMessage, setGwfMessage] = useState<string | null>(null);
  const [pendingGwfReroll, setPendingGwfReroll] = useState<any>(null);

  const hasAdvantage = weapon?.rollAdvantage === true;

  const [effDamageRows, setEffDamageRows] = useState<any[]>([]);
  useEffect(() => {
    if (isOpen) {
      setLocalIsCritical(isCritical);
      setRollResult(null);
      setIsRolling(false);
      setGwfMessage(null);
      setPendingGwfReroll(null);
      let rows: any[] = [];
      if (weapon?.damageRows) {
        rows = weapon.damageRows;
      } else if (weapon?.originalCard?.equipmentStats?.damageString) {
        const match = weapon.originalCard.equipmentStats.damageString.match(
          /(?:(\d+)\s*)?[dD](\d+)(?:\s*\+\s*(\d+))?/,
        );
        if (match) {
          rows = [
            {
              count: match[1] ? parseInt(match[1]) : 1,
              die: `d${match[2]}`,
              mod: match[3] ? parseInt(match[3]) : 0,
              type: "fis",
            },
          ];
        } else {
          rows = [{ count: 1, die: "d8", mod: 0, type: "fis" }];
        }
      } else {
        rows = [{ count: 1, die: "d8", mod: 0, type: "fis" }];
      }

      const rawProps = weapon?.properties || weapon?.originalCard?.raw?.properties || [];
      const properties = Array.isArray(rawProps) ? rawProps : (typeof rawProps === 'string' ? rawProps.split(',') : []);
      const typeStr = (weapon?.type || weapon?.originalCard?.raw?.type || "").toLowerCase();
      const isRanged = weapon?.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
          const lower = p.trim().toLowerCase();
          return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
      });
      const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));
      const addSavageAttack = isCritical && isMezzorco && isMelee;

      const scaledRows = rows.map((r: any, idx: number) => ({
        ...r,
        count: isCritical ? r.count * 2 + (addSavageAttack && idx === 0 ? 1 : 0) : r.count,
      }));
      setEffDamageRows(scaledRows);

      const totalCount = scaledRows.reduce(
        (acc, r: any) => acc + (r.count || 0),
        0,
      );
      setAnimDiceArr(Array(Math.max(1, totalCount)).fill(1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, weapon, proficiency]);

  const hasGreatWeaponFighting = useMemo(() => {
    if (!weapon || !char?.featureChoices || !fetchedFightingStyles) return false;
    const selectedStyles = Object.values(char.featureChoices || {});
    const gwfStyle = fetchedFightingStyles.find((style: any) => 
      selectedStyles.includes(style.name) && (style.id === "DD_STYLE_GREAT_WEAPON_FIGHTING" || style.name === "Combattimento con Armi Possenti")
    );
    if (!gwfStyle) return false;

    const rawProps = weapon.properties || weapon.originalCard?.raw?.properties || [];
    const properties = Array.isArray(rawProps) ? rawProps : (typeof rawProps === 'string' ? rawProps.split(',') : []);
    const typeStr = (weapon.type || weapon.originalCard?.raw?.type || "").toLowerCase();
    
    const isRanged = weapon.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
        const lower = p.trim().toLowerCase();
        return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
    });
    const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));
    
    const isTwoHandedProp = properties.some((p: string) => p.trim().toLowerCase().includes("due mani"));
    const isVersatileProp = properties.some((p: string) => p.trim().toLowerCase().includes("versatile"));
    const isTwoHandedMode = char.weaponModes?.[weapon.id] || false;
    const isTwoHanded = isTwoHandedProp || (isVersatileProp && isTwoHandedMode);

    return isMelee && isTwoHanded;
  }, [weapon, char, fetchedFightingStyles]);

  if (!isOpen || !weapon || effDamageRows.length === 0) return null;

  const handleRoll = () => {
    setIsRolling(true);
    setGwfMessage(null);
    setPendingGwfReroll(null);
    
    const interval = setInterval(() => {
      let faces =
        weapon?.damageDiceFace ||
        (effDamageRows.length > 0
          ? parseInt(effDamageRows[0].die.replace(/[dD]/, "")) || 10
          : 10);
      setAnimDiceArr((prev) =>
        prev.map(() => Math.floor(Math.random() * faces) + 1),
      );
      setAnimDice({
        d1: Math.floor(Math.random() * faces) + 1,
        d2: Math.floor(Math.random() * faces) + 1,
      });
    }, 80);

    setTimeout(() => {
      clearInterval(interval);
      let totalMod = 0;
      let faces = 8;
      let isAdvantageRoll = false;

      let initialD1 = 1, initialD2 = 1;
      let initialFinalDice: number[] = [];
      let finalFacesArray: number[] = [];

      if (hasAdvantage) {
        faces = weapon?.damageDiceFace || 8;
        totalMod = weapon?.damageFlatBonus || 0;
        isAdvantageRoll = true;
        initialD1 = Math.floor(Math.random() * faces) + 1;
        initialD2 = Math.floor(Math.random() * faces) + 1;
      } else {
        effDamageRows.forEach((r: any) => {
          totalMod += (r.mod || 0) + (r.mod2 || 0);
        });
        effDamageRows.forEach((r: any) => {
          const f = parseInt(r.die.replace(/[dD]/, "")) || 0;
          const count = r.count || 0;
          for (let i = 0; i < count; i++) {
            const roll = Math.floor(Math.random() * f) + 1;
            initialFinalDice.push(roll);
            finalFacesArray.push(f);
          }
        });
      }

      const needsReroll = hasGreatWeaponFighting && (
          hasAdvantage 
             ? (initialD1 === 1 || initialD1 === 2 || initialD2 === 1 || initialD2 === 2)
             : initialFinalDice.some(v => v === 1 || v === 2)
      );

      const finalizeRoll = (d1: number, d2: number, finalDice: number[]) => {
          let rawTotal = hasAdvantage ? Math.max(d1, d2) : finalDice.reduce((acc, v) => acc + v, 0);
          const activeRageBonus = isRaging ? rageDamageBonus : 0;
          const finalModifiers = totalMod + characteristicMod + activeRageBonus;
          
          setRollResult({
            total: rawTotal + finalModifiers,
            baseTotal: rawTotal,
            modifiers: finalModifiers,
            rawModifiers: totalMod,
            characteristicMod,
            activeRageBonus,
            isAdvantageRoll,
            d1,
            d2,
            finalDice,
          });
          setIsRolling(false);
          setGwfMessage(null);
          if (isCritical && onCriticalConsumed) {
            onCriticalConsumed();
          }
      };

      if (needsReroll) {
         let rawTotal = hasAdvantage ? Math.max(initialD1, initialD2) : initialFinalDice.reduce((acc, v) => acc + v, 0);
         const activeRageBonus = isRaging ? rageDamageBonus : 0;
         const finalModifiers = totalMod + characteristicMod + activeRageBonus;
          
         setRollResult({
            total: rawTotal + finalModifiers,
            baseTotal: rawTotal,
            modifiers: finalModifiers,
            rawModifiers: totalMod,
            characteristicMod,
            activeRageBonus,
            isAdvantageRoll,
            d1: initialD1,
            d2: initialD2,
            finalDice: initialFinalDice,
         });
         setPendingGwfReroll({
             initialD1,
             initialD2,
             initialFinalDice,
             faces,
             finalFacesArray,
             totalMod,
             characteristicMod,
             activeRageBonus,
             isAdvantageRoll
         });
         setIsRolling(false);
      } else {
         finalizeRoll(initialD1, initialD2, initialFinalDice);
      }
    }, 1000);
  };
  
  const handleKeepResult = () => {
      setPendingGwfReroll(null);
      if (isCritical && onCriticalConsumed) {
         onCriticalConsumed();
      }
  };
  
  const handleGwfReroll = () => {
      if (!pendingGwfReroll) return;
      
      const { initialD1, initialD2, initialFinalDice, faces, finalFacesArray, totalMod, characteristicMod, activeRageBonus, isAdvantageRoll } = pendingGwfReroll;
      setIsRolling(true);
      setPendingGwfReroll(null);
      
      const rerollInterval = setInterval(() => {
          if (isAdvantageRoll) {
             setAnimDice({
                 d1: (initialD1 === 1 || initialD1 === 2) ? Math.floor(Math.random() * faces) + 1 : initialD1,
                 d2: (initialD2 === 1 || initialD2 === 2) ? Math.floor(Math.random() * faces) + 1 : initialD2,
             });
          } else {
             setAnimDiceArr(prev => prev.map((v, i) => {
                 if (initialFinalDice[i] === 1 || initialFinalDice[i] === 2) {
                     return Math.floor(Math.random() * finalFacesArray[i]) + 1;
                 }
                 return v;
             }));
          }
      }, 80);
      
      setTimeout(() => {
         clearInterval(rerollInterval);
         
         let finalD1 = initialD1;
         let finalD2 = initialD2;
         let finalDiceArray = [...initialFinalDice];
         
         if (isAdvantageRoll) {
             if (initialD1 === 1 || initialD1 === 2) finalD1 = Math.floor(Math.random() * faces) + 1;
             if (initialD2 === 1 || initialD2 === 2) finalD2 = Math.floor(Math.random() * faces) + 1;
         } else {
             finalDiceArray = initialFinalDice.map((v, i) => {
                 if (v === 1 || v === 2) {
                     return Math.floor(Math.random() * finalFacesArray[i]) + 1;
                 }
                 return v;
             });
         }
         
         let rawTotal = isAdvantageRoll ? Math.max(finalD1, finalD2) : finalDiceArray.reduce((acc, v) => acc + v, 0);
         const finalModifiers = totalMod + characteristicMod + activeRageBonus;
         
         setRollResult({
            total: rawTotal + finalModifiers,
            baseTotal: rawTotal,
            modifiers: finalModifiers,
            rawModifiers: totalMod,
            characteristicMod,
            activeRageBonus,
            isAdvantageRoll,
            d1: finalD1,
            d2: finalD2,
            finalDice: finalDiceArray,
         });
         setIsRolling(false);
         if (isCritical && onCriticalConsumed) {
            onCriticalConsumed();
         }
      }, 1000);
  };

  const damageLabel = Object.keys(
    effDamageRows.reduce((acc: any, r: any) => {
      acc[r.die] = (acc[r.die] || 0) + (r.count || 0);
      return acc;
    }, {}),
  )
    .filter((d) => true)
    .map(
      (d) =>
        `${effDamageRows.reduce((a: any, r: any) => a + (r.die === d ? r.count || 0 : 0), 0)}${d.toUpperCase()}`,
    )
    .join(" + ");

  const mod1 = effDamageRows.reduce((a: any, r: any) => a + (r.mod || 0), 0);
  const mod2 = effDamageRows.reduce((a: any, r: any) => a + (r.mod2 || 0), 0);
  const totalMod = mod1 + mod2;

  const activeRageBonus = isRaging ? rageDamageBonus : 0;
  let fullDamageString = damageLabel;
  if (characteristicMod !== 0) {
    fullDamageString += ` + ${characteristicMod} (${REVERSE_TRAIT_MAP[weapon.trait] || weapon.trait})`;
  }
  if (activeRageBonus !== 0) {
    fullDamageString += ` + ${activeRageBonus} (Ira)`;
  }
  if (totalMod !== 0) {
    fullDamageString += totalMod > 0 ? ` + ${totalMod}` : ` - ${Math.abs(totalMod)}`;
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
        <h2 className="font-cinzel text-center mb-6 tracking-wide">
          <span className="block text-xl font-bold text-white uppercase">
            Tiro per i danni
          </span>
          <span className="block text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-wider mt-1.5">
            {weapon.isEchoAttack ? (weapon.isEchoAttack === "main" ? "dell'Eco" : "dell'Ombra") : weapon.name}
          </span>
          {localIsCritical && (
            <span className="block text-sm sm:text-base font-bold text-red-500 uppercase tracking-wider mt-1.5 animate-pulse">
              COLPO CRITICO
            </span>
          )}
        </h2>

        {!rollResult && !isRolling && !pendingGwfReroll ? (
          <>
            <div className="text-center mb-6">
              <div className="text-[10px] text-white/30 uppercase tracking-widest font-black mb-1">
                {localIsCritical ? "Dadi di danno" : "Dado o dadi di danno"}
              </div>
              <div className="text-xl font-black text-white mb-4">
                {damageLabel}
              </div>
              <div className="text-[10px] text-white/30 uppercase tracking-widest font-black mb-1">
                Modificatore Base:
              </div>
              <div className="text-xl font-black text-white">
                {(() => {
                  const activeRageBonus = isRaging ? rageDamageBonus : 0;
                  const finalModifiers = totalMod + characteristicMod + activeRageBonus;
                  return finalModifiers >= 0 ? `+${finalModifiers}` : finalModifiers;
                })()}
              </div>
            </div>
            <button
              onClick={handleRoll}
              className="w-full py-4 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-2xl text-base uppercase tracking-widest shadow-[0_10px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95"
            >
              Lancia Danni
            </button>
          </>
        ) : (
          <div className="text-center py-6">
            {hasAdvantage ? (
              <div className="flex justify-center gap-8 mb-8">
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                    Dado di Danno
                  </span>
                  <div
                    className={`w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold rounded-2xl shadow-xl relative transition-all ${!isRolling && rollResult && rollResult.d1 < rollResult.d2 ? "bg-[#111] text-white/30 border-2 border-red-900/50 grayscale scale-95 opacity-50" : "bg-white text-black"}`}
                  >
                    {(isRolling || !rollResult) ? animDice.d1 : rollResult.d1}
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                    Dado di Danno
                  </span>
                  <div
                    className={`w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold rounded-2xl shadow-xl relative transition-all ${!isRolling && rollResult && rollResult.d2 <= rollResult.d1 ? "bg-[#111] text-white/30 border-2 border-red-900/50 grayscale scale-95 opacity-50" : "bg-white text-black"}`}
                  >
                    {(isRolling || !rollResult) ? animDice.d2 : rollResult.d2}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-center gap-4 mb-4 flex-wrap max-h-40 overflow-y-auto hide-scrollbar">
                {((isRolling || !rollResult) ? animDiceArr : rollResult.finalDice).map(
                  (val: number, i: number) => (
                    <div key={i} className="flex flex-col items-center">
                      <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                        Dado {i + 1}
                      </span>
                      <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center font-cinzel text-4xl sm:text-5xl font-bold bg-white text-black rounded-2xl shadow-xl">
                        {val}
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
            {!isRolling && rollResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-1">
                  Danno Totale
                </div>
                <div className="text-7xl font-cinzel text-yellow-600 mb-2 font-bold drop-shadow-lg">
                  {rollResult.total}
                </div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {hasAdvantage
                    ? `(Dado Maggiore: ${rollResult.baseTotal}`
                    : `(Dadi: ${rollResult.baseTotal}`}
                  {rollResult.characteristicMod !== 0
                    ? `, ${REVERSE_TRAIT_MAP[weapon.trait] || weapon.trait}: +${rollResult.characteristicMod}`
                    : ""}
                  {rollResult.activeRageBonus !== 0
                    ? `, Ira: +${rollResult.activeRageBonus}`
                    : ""}
                  {rollResult.rawModifiers !== 0
                    ? `, Extra: ${rollResult.rawModifiers > 0 ? "+" + rollResult.rawModifiers : rollResult.rawModifiers}`
                    : ""}
                  )
                </div>
                
                {pendingGwfReroll && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex flex-col items-center">
                    <div className="font-cinzel font-bold text-yellow-600 uppercase tracking-wider text-center mb-4 leading-tight">
                      <span className="block text-[9.5px] sm:text-[11px] mb-1">Privilegio Combattimento con Armi Possenti:</span>
                      <span className="block text-[8.5px] sm:text-[10px]">puoi decidere di rilanciare i dadi di danno con risultato 1 o 2.</span>
                    </div>
                    <div className="flex gap-4 w-full">
                      <button 
                        onClick={handleKeepResult}
                        className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white font-cinzel font-bold rounded-xl text-xs uppercase tracking-widest transition-all"
                      >
                        Tieni Risultato
                      </button>
                      <button 
                        onClick={handleGwfReroll}
                        className="flex-1 py-3 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-xl text-xs uppercase tracking-widest transition-all"
                      >
                        Rilancia Dadi
                      </button>
                    </div>
                  </motion.div>
                )}
                
              </motion.div>
            )}
          </div>
        )}
        {!isRolling && !pendingGwfReroll && (
          <button
            onClick={onClose}
            className="mt-8 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
          >
            Chiudi Finestra
          </button>
        )}
      </motion.div>
    </div>
  );
};

const ArmorModal = ({ isOpen, onClose, armor, evasion }: any) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bg-[#0a0a0a] border-2 border-blue-500/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-blue-600/10 blur-[50px] rounded-full" />
        <h2 className="font-cinzel text-2xl text-blue-400 mb-6 text-center tracking-widest uppercase">
          Dettaglio Armatura
        </h2>

        <div className="space-y-6">
          <div className="text-center">
            <div className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">
              Nome
            </div>
            <div className="text-xl font-cinzel font-bold text-white">
              {armor.name}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-center">
              <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">
                Punteggio
              </div>
              <div className="text-2xl font-cinzel font-bold text-blue-400">
                {armor.baseScore}
              </div>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-center">
              <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">
                Evasione
              </div>
              <div className="text-2xl font-cinzel font-bold text-white">
                {evasion}
              </div>
            </div>
          </div>

          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-center">
            <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">
              Soglie Danno
            </div>
            <div className="text-lg font-cinzel font-bold text-red-500">
              {armor.baseThresholds}
            </div>
          </div>

          {armor.originalCard?.equipmentStats?.featureDescription ? (
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              {armor.originalCard?.equipmentStats?.featureName && (
                <span className="text-[8px] font-black text-yellow-600 uppercase tracking-widest block mb-1">
                  {armor.originalCard.equipmentStats.featureName}
                </span>
              )}
              <p className="text-xs text-white italic leading-relaxed">
                {armor.originalCard.equipmentStats.featureDescription}
              </p>
            </div>
          ) : armor.originalCard?.raw?.features?.length > 0 ? (
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-3">
              {armor.originalCard.raw.features.map((f: any, i: number) => (
                <div key={i} className="flex flex-col gap-1">
                  <span className="text-[8px] font-black text-yellow-600 uppercase tracking-widest">
                    {f.name}
                  </span>
                  <p className="text-xs text-white italic leading-relaxed font-sans">
                    {f.description}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {(armor.originalCard?.description ||
            armor.originalCard?.raw?.description) && (
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              <p className="text-xs text-white italic leading-relaxed">
                {armor.originalCard.description ||
                  armor.originalCard.raw.description}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-8 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
        >
          Chiudi
        </button>
      </div>
    </div>
  );
};

const Accordion: React.FC<{
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}> = ({ title, children, isOpen, onToggle }) => (
  <div className="border border-white/10 rounded-xl overflow-hidden bg-white/[0.02] mb-2">
    <button
      onClick={onToggle}
      className="w-full flex justify-between items-center p-3 text-left hover:bg-white/[0.05] transition-colors"
    >
      <span className="text-[10px] font-cinzel font-bold uppercase tracking-widest text-yellow-600/80">
        {title}
      </span>
      <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
        <ChevronRight size={14} className="text-yellow-600/40" />
      </motion.div>
    </button>
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="p-3 pt-0 text-[10px] text-white font-sans leading-relaxed italic border-t border-white/5">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const getWeaponType = (item: any) => {
  if (!item) return "Arma";
  const combatLogic =
    item.raw?.combat_logic ||
    item.combat_logic ||
    item.originalCard?.raw?.combat_logic ||
    item.originalCard?.combat_logic;
  const rawData = item.raw || item.originalCard?.raw || {};
  return combatLogic?.type || rawData.type || item.category || "Arma";
};

interface ShopItemGroup {
  name: string;
  variants: Record<number, CardData>;
}

const getWeaponTypeForGroup = (group: ShopItemGroup) => {
  const firstVariant = Object.values(group.variants)[0];
  if (!firstVariant) return "Arma";
  return getWeaponType(firstVariant);
};

const ShopItemCard: React.FC<{
  itemGroup: ShopItemGroup;
  category: string;
  onAction?: (item: CardData, category: string) => void;
  onActionWithSlot?: (
    item: CardData,
    category: string,
    slot: "primary" | "secondary" | "ranged",
  ) => void;
  actionLabel?: string;
  onSecondaryAction?: (item: CardData) => void;
  secondaryActionLabel?: string;
  startCollapsed?: boolean;
  alternativeMode?: boolean;
  onToggleAlternativeMode?: () => void;
  selectedTrait?: string;
  onSelectTrait?: (val: string) => void;
  durabilityState?: { max: number; broken: number };
  forceOpen?: boolean;
  proficiency?: number;
  ammo?: number;
  onSetAmmo?: (newAmmo: number) => void;
  requiresAmmo?: boolean;
  primaryWeaponIsTwoHanded?: boolean;
}> = ({
  itemGroup,
  category,
  onAction,
  onActionWithSlot,
  actionLabel = "ACQUISTA",
  onSecondaryAction,
  secondaryActionLabel,
  startCollapsed = false,
  alternativeMode,
  onToggleAlternativeMode,
  selectedTrait,
  onSelectTrait,
  durabilityState,
  forceOpen = false,
  proficiency = 1,
  ammo = 20,
  onSetAmmo,
  requiresAmmo = false,
  primaryWeaponIsTwoHanded = false,
}) => {
  const availableRanks = Object.keys(itemGroup.variants)
    .map(Number)
    .sort((a, b) => a - b);
  const [activeRank, setActiveRank] = useState(availableRanks[0]);
  const [isOpen, setIsOpen] = useState(forceOpen ? true : !startCollapsed);
  const [actionState, setActionState] = useState<"idle" | "success">("idle");
  const [localAlternativeMode, setLocalAlternativeMode] = useState(false);
  const isAlternativeMode =
    alternativeMode !== undefined ? alternativeMode : localAlternativeMode;
  const [localSelectedTrait, setLocalSelectedTrait] = useState("Forza");
  const currentSelectedTrait =
    selectedTrait !== undefined ? selectedTrait : localSelectedTrait;

  const handleToggleTrait = () => {
    const nextTrait = currentSelectedTrait === "Forza" ? "Destrezza" : "Forza";
    if (onSelectTrait) {
      onSelectTrait(nextTrait);
    } else {
      setLocalSelectedTrait(nextTrait);
    }
  };

  useEffect(() => {
    if (forceOpen) setIsOpen(true);
  }, [forceOpen]);

  const handleToggleMode = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleAlternativeMode) {
      onToggleAlternativeMode();
    } else {
      setLocalAlternativeMode(!localAlternativeMode);
    }
  };

  useEffect(() => {
    if (!availableRanks.includes(activeRank)) {
      setActiveRank(availableRanks[0]);
    }
  }, [availableRanks, activeRank]);

  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAction) {
      onAction(item, category);
      setActionState("success");
      setTimeout(() => setActionState("idle"), 1500);
    }
  };

  const handleActionWithSlot = (
    e: React.MouseEvent,
    slot: "primary" | "secondary" | "ranged",
  ) => {
    e.stopPropagation();
    if (onActionWithSlot) {
      onActionWithSlot(item, category, slot);
      setActionState("success");
      setTimeout(() => setActionState("idle"), 1500);
    }
  };

  const getSuccessLabel = () => {
    if (actionLabel.toLowerCase().includes("acquista")) return "ACQUISTATO ✓";
    if (actionLabel.toLowerCase().includes("equipaggia"))
      return "EQUIPAGGIATO ✓";
    return "Eseguito ✓";
  };

  const item =
    itemGroup.variants[activeRank] || itemGroup.variants[availableRanks[0]];
  if (!item) return null;
  const stats = item.equipmentStats;

  const isPrimary =
    item.type?.toLowerCase().includes("primarie") ||
    item.raw?.item_type?.toLowerCase().includes("primarie") ||
    false;

  const isWeapon =
    category.toLowerCase().includes("armi") ||
    item.type?.toLowerCase().includes("armi") ||
    item.category?.toLowerCase().includes("weapon") ||
    !!item.raw?.combat_logic;
  const isArmor =
    category.toLowerCase().includes("armature") ||
    item.type?.toLowerCase().includes("armature") ||
    item.category?.toLowerCase().includes("armor");

  const combatLogic = item?.raw?.combat_logic || item?.combat_logic;
  const rawData = item?.raw || {};

  const displayWeaponName = combatLogic?.name || item.name;
  const wType =
    combatLogic?.type ||
    rawData.type ||
    item.category ||
    (isArmor ? "Armatura" : "Arma");
  const wRarity = combatLogic?.rarity || rawData.rarity || "Comune";
  const wWeight =
    combatLogic?.weight_kg !== undefined
      ? combatLogic.weight_kg
      : rawData.weight_kg !== undefined
        ? rawData.weight_kg
        : rawData.weight !== undefined
          ? rawData.weight
          : "1.5";
  const wCost = combatLogic?.cost || rawData.cost || item.cost || "15 mo";
  const metadataRow = `${wType} ${wRarity} ; Peso: ${wWeight} kg ; Costo: ${wCost}`;

  const hasFinesse = !!(
    combatLogic?.finesse_options || rawData?.finesse_options
  );
  const hasVersatile = !!(
    combatLogic?.versatile_options ||
    rawData?.versatile_options ||
    item.raw?.combat_logic?.is_versatile === true ||
    (item.raw?.features &&
      item.raw.features.some(
        (f: any) =>
          (f.name || "").toLowerCase() === "versatile" ||
          (f.name || "").toLowerCase().includes("versatile"),
      ))
  );

  const getDisplayStats = () => {
    let damageString = stats?.damageString || item.damage || "-";
    let range = stats?.range || item.raw?.range || "-";
    let trait = stats?.primaryTrait || item.recommendedTrait || "-";

    const thrownOptions =
      combatLogic?.thrown_options || rawData?.thrown_options;
    if (thrownOptions) {
      const rangeVal = thrownOptions.range_normal_long || "6/18";
      range = `Mischia / Lancio: (${rangeVal})`;
    } else if (combatLogic?.range) {
      range = combatLogic.range;
    }

    if (hasFinesse) {
      trait = "Forza / Destrezza";
    } else if (trait && typeof trait === "string") {
      trait = trait.replace(/\s*\+?\s*0\s*$/, "");
    }

    if (hasVersatile) {
      let damageStringOne = stats?.damageString || item.damage || "-";
      if (damageStringOne && damageStringOne !== "-") {
        const match = damageStringOne.match(
          /(?:(\d+)\s*)?([dD]\d+)(?:\s*\+\s*(\d+))?/,
        );
        if (match) {
          let baseCount = match[1] ? parseInt(match[1]) : 1;
          damageStringOne = `${baseCount}${match[2]}${match[3] ? `+${match[3]}` : ""}`;
        }
      }

      let alternativeDamage =
        combatLogic?.versatile_options?.two_handed_damage_dice ||
        rawData?.versatile_options?.two_handed_damage_dice;
      if (!alternativeDamage) {
        const versatileFeature = item.raw?.features?.find(
          (f: any) =>
            (f.name || "").toLowerCase() === "versatile" ||
            (f.name || "").toLowerCase().includes("versatile"),
        );
        if (
          versatileFeature &&
          typeof versatileFeature.description === "string"
        ) {
          const match = versatileFeature.description.match(/d(\d+)/i);
          if (match) {
            alternativeDamage = `1d${match[1]}`;
          }
        }
      }
      let damageStringTwo = alternativeDamage || "-";
      if (damageStringTwo && damageStringTwo !== "-") {
        const match = damageStringTwo.match(
          /(?:(\d+)\s*)?([dD]\d+)(?:\s*\+\s*(\d+))?/,
        );
        if (match) {
          let baseCount = match[1] ? parseInt(match[1]) : 1;
          damageStringTwo = `${baseCount}${match[2]}${match[3] ? `+${match[3]}` : ""}`;
        }
      }
      damageString = `${damageStringOne} / ${damageStringTwo}`;
      return { damageString, damageStringOne, damageStringTwo, range, trait };
    } else {
      if (damageString && damageString !== "-") {
        const match = damageString.match(
          /(?:(\d+)\s*)?([dD]\d+)(?:\s*\+\s*(\d+))?/,
        );
        if (match) {
          let baseCount = match[1] ? parseInt(match[1]) : 1;
          damageString = `${baseCount}${match[2]}${match[3] ? `+${match[3]}` : ""}`;
        }
      }

      if (isAlternativeMode) {
        const vo = combatLogic?.versatile_options;
        if (vo) {
          if (vo.alternative_damage_dice_face)
            damageString = damageString.replace(
              /d\d+/i,
              `d${vo.alternative_damage_dice_face}`,
            );
          if (vo.alternative_range) range = vo.alternative_range;
          if (vo.alternative_trait) trait = vo.alternative_trait;
        } else {
          const versatileFeature = item.raw?.features?.find(
            (f: any) =>
              (f.name || "").toLowerCase() === "versatile" ||
              (f.name || "").toLowerCase().includes("versatile"),
          );
          if (
            versatileFeature &&
            typeof versatileFeature.description === "string"
          ) {
            const match = versatileFeature.description.match(/d(\d+)/i);
            if (match)
              damageString = damageString.replace(/d\d+/i, `d${match[1]}`);
          }
          range = "Mischia"; // Fallback range for Mischia Option
        }
      }
    }

    return {
      damageString,
      damageStringOne: damageString,
      damageStringTwo: "-",
      range,
      trait,
    };
  };

  const displayStats = getDisplayStats();

  const isAmmunitionWeapon = !!(
    requiresAmmo ||
    item.raw?.combat_logic?.requires_ammunition ||
    item.combat_logic?.requires_ammunition ||
    (item.equipmentStats?.properties || []).some((p: string) =>
      p.toLowerCase().includes("munizion"),
    ) ||
    (item.raw?.combat_logic?.properties || []).some((p: string) =>
      p.toLowerCase().includes("munizion"),
    ) ||
    (item.raw?.properties || []).some((p: string) =>
      p.toLowerCase().includes("munizion"),
    )
  );

  const isHandCrossbow = !!item.name?.toLowerCase().includes("balestra a mano");

  const isTwoHandedWeapon = !!(
    (combatLogic?.grip || "").toLowerCase().includes("due mani") ||
    (rawData?.grip || "").toLowerCase().includes("due mani") ||
    (item.grip || "").toLowerCase().includes("due mani") ||
    (stats?.properties || []).some((p: string) =>
      p.toLowerCase().includes("due mani"),
    ) ||
    (rawData?.properties || []).some((p: string) =>
      p.toLowerCase().includes("due mani"),
    ) ||
    (item.properties || []).some((p: string) =>
      p.toLowerCase().includes("due mani"),
    ) ||
    (isAmmunitionWeapon && !isHandCrossbow)
  );

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 relative transition-all hover:bg-white/[0.05] hover:border-white/30 group shadow-sm overflow-hidden w-full">
      <div
        className={`text-left ${startCollapsed && !forceOpen ? "cursor-pointer flex justify-between items-start" : "flex justify-between items-start"}`}
        onClick={() => startCollapsed && !forceOpen && setIsOpen(!isOpen)}
      >
        <div className="flex-grow">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-yellow-600 leading-tight block">
              {category.toLowerCase().includes("armi")
                ? wType
                : category.toLowerCase().includes("armature")
                  ? "ARMATURA"
                  : category}
            </span>
          </div>
          <div className="flex flex-col items-start w-full gap-1">
            <h4 className="font-cinzel text-lg font-bold text-white uppercase group-hover:text-yellow-500/80 transition-colors m-0 leading-tight block text-left truncate w-full">
              {displayWeaponName}
            </h4>
            {(isWeapon || isArmor) && (
              <div className="flex justify-between items-center w-full gap-2 mt-1 sm:mt-0.5 flex-wrap">
                <span className="text-[10px] text-white/50 block font-sans tracking-wide text-left flex-grow truncate">
                  {metadataRow}
                </span>
                {(hasVersatile || hasFinesse) && (isOpen || forceOpen) && (
                  <div className="flex items-center gap-1.5 shrink-0 justify-end h-6">
                    {hasFinesse && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleTrait();
                        }}
                        className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider transition-all border flex items-center gap-1 focus:outline-none h-5 cursor-pointer bg-white/[0.08] border-white/25 text-white hover:bg-white/[0.15] hover:border-white/40"
                      >
                        cambia caratteristica
                      </button>
                    )}
                    {hasVersatile && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isAlternativeMode) {
                              if (onToggleAlternativeMode) {
                                onToggleAlternativeMode();
                              } else {
                                setLocalAlternativeMode(false);
                              }
                            }
                          }}
                          className={`px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-wider transition-all border flex items-center gap-1 focus:outline-none h-6 cursor-pointer ${
                            !isAlternativeMode
                              ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_8px_rgba(202,138,4,0.3)] font-extrabold"
                              : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20 hover:text-white"
                          }`}
                        >
                          a una mano
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isAlternativeMode) {
                              if (onToggleAlternativeMode) {
                                onToggleAlternativeMode();
                              } else {
                                setLocalAlternativeMode(true);
                              }
                            }
                          }}
                          className={`px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-wider transition-all border flex items-center gap-1 focus:outline-none h-6 cursor-pointer ${
                            isAlternativeMode
                              ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_8px_rgba(202,138,4,0.3)] font-extrabold"
                              : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20 hover:text-white"
                          }`}
                        >
                          a due mani
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        {startCollapsed && !forceOpen && (
          <div className="ml-4 mt-1 text-white/40 shrink-0">
            {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 16 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            {!category.toLowerCase().includes("classe") &&
              !category.toLowerCase().includes("iniziale") &&
              !category.toLowerCase().includes("comuni") &&
              (category.toLowerCase().includes("armature") ||
              (!category.toLowerCase().includes("armi") &&
                (stats?.armorScore !== undefined ||
                  item.raw?.armor_score !== undefined)) ||
              (category.toLowerCase().includes("scudi") &&
                !item.damage &&
                !stats?.damageString) ? (
                <div className="flex items-center justify-around bg-white/5 rounded-lg px-3 py-2 mb-4 border border-white/5">
                  <div className="flex flex-col items-center">
                    <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                      Soglie Danno
                    </span>
                    <span className="text-[10px] font-bold text-blue-300/80 uppercase">
                      {stats?.thresholdString || "-"}
                    </span>
                  </div>
                  <div className="w-[1px] h-4 bg-white/10" />
                  <div className="flex flex-col items-center">
                    <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                      Slot Armatura
                    </span>
                    <span className="text-[10px] font-bold text-gray-100 uppercase">
                      {stats?.armorScore || item.raw?.armor_score || "-"}
                    </span>
                  </div>
                </div>
              ) : category.toLowerCase().includes("armi") ? (
                <div className="flex items-stretch justify-between bg-white/5 rounded-lg px-3 py-2 mb-4 border border-white/5">
                  <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
                    <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                      Danno
                    </span>
                    {hasVersatile ? (
                      <span className="text-[10px] font-bold uppercase text-center w-full block leading-tight">
                        <span
                          className={`block ${!isAlternativeMode ? "text-red-400 font-black" : "text-white/40"}`}
                        >
                          {displayStats.damageStringOne}
                        </span>
                        <span
                          className={`block ${isAlternativeMode ? "text-red-400 font-black" : "text-white/40"}`}
                        >
                          {displayStats.damageStringTwo}
                        </span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-red-400 uppercase text-center w-full block">
                        {displayStats.damageString}
                      </span>
                    )}
                  </div>
                  <div className="w-[1px] h-auto bg-white/10 self-stretch my-1" />
                  <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
                    <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                      Tipo
                    </span>
                    <span className="text-[10px] font-bold text-white uppercase text-center w-full block">
                      {stats?.damageType === "Magic" ? "MAGICO" : "FISICO"}
                    </span>
                  </div>
                  <div className="w-[1px] h-auto bg-white/10 self-stretch my-1" />
                  <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
                    <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                      Portata
                    </span>
                    {displayStats.range.includes(" / ") ? (
                      <span className="text-[10px] font-bold text-white uppercase text-center w-full block leading-tight">
                        {displayStats.range
                          .split(" / ")
                          .map((p: string, i: number) => (
                            <span key={i} className="block mt-0.5">
                              {formatRangePart(p)}
                            </span>
                          ))}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-white uppercase text-center w-full block leading-tight">
                        {displayStats.range}
                      </span>
                    )}
                  </div>
                  <div className="w-[1px] h-auto bg-white/10 self-stretch my-1" />
                  <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
                    <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                      Caratteristica
                    </span>
                    {hasFinesse ? (
                      <span className="text-[10px] font-bold uppercase text-center w-full block mt-0.5 leading-tight">
                        <span
                          className={`block ${currentSelectedTrait === "Forza" ? "text-white font-black" : "text-white/45"}`}
                        >
                          FORZA
                        </span>
                        <span
                          className={`block ${currentSelectedTrait === "Destrezza" ? "text-white font-black" : "text-white/45"}`}
                        >
                          DESTREZZA
                        </span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-white uppercase text-center w-full block leading-tight break-words">
                        {displayStats.trait.includes(" / ")
                          ? displayStats.trait
                              .split(" / ")
                              .map((t: string, i: number) => (
                                <span key={i} className="block mt-0.5">
                                  {t.trim()}
                                </span>
                              ))
                          : displayStats.trait.includes("/")
                            ? displayStats.trait
                                .split("/")
                                .map((t: string, i: number) => (
                                  <span key={i} className="block mt-0.5">
                                    {t.trim()}
                                  </span>
                                ))
                            : displayStats.trait}
                      </span>
                    )}
                  </div>
                </div>
              ) : null)}

            {requiresAmmo && onSetAmmo && (
              <div className="mt-1 mb-2 px-3 py-1 bg-white/5 border border-white/5 rounded-lg flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 shrink-0" />
                  <span className="text-[8px] font-black uppercase text-yellow-600 tracking-wider">
                    Munizioni Residue
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetAmmo(Math.max(0, (ammo || 0) - 1));
                    }}
                    className="w-5 h-5 rounded bg-white/5 hover:bg-white/10 active:scale-95 flex items-center justify-center font-bold text-xs text-white border border-white/5 transition-all cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono text-xs font-black text-white w-7 text-center bg-black/40 py-0.5 rounded border border-white/5 select-none">
                    {ammo}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetAmmo((ammo || 0) + 1);
                    }}
                    className="w-5 h-5 rounded bg-white/5 hover:bg-white/10 active:scale-95 flex items-center justify-center font-bold text-xs text-white border border-white/5 transition-all cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {stats?.featureDescription ? (
              <div className="pt-3 border-t border-white/10">
                {stats?.featureName && (
                  <span className="text-[10px] font-black text-yellow-600 uppercase tracking-widest block mb-1">
                    {stats.featureName}
                  </span>
                )}
                <p className="text-[11px] text-white leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                  {stats.featureDescription}
                </p>
              </div>
            ) : item.raw?.features?.length > 0 ? (
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                {item.raw.features.map((f: any, i: number) => (
                  <div key={i} className="flex flex-col gap-1">
                    <span className="text-[10px] font-black text-yellow-600 uppercase tracking-widest">
                      {f.name}
                    </span>
                    <p className="text-[11px] text-white italic leading-relaxed font-sans line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                      {f.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {(item.description || item.raw?.description) && (
              <div className="pt-3 border-t border-white/10">
                <p className="text-[11px] text-white leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                  {item.description || item.raw.description}
                </p>
              </div>
            )}

            {item.equipmentStats?.featureName &&
              !category.toLowerCase().includes("armi") &&
              !category.toLowerCase().includes("armature") &&
              !category.toLowerCase().includes("comuni") &&
              !(stats?.featureDescription || item.description) && (
                <div className="mt-3 pt-3 border-t border-white/5">
                  <span className="text-[9px] font-black text-yellow-600 uppercase tracking-widest mb-1 block">
                    {item.equipmentStats.featureName}
                  </span>
                </div>
              )}

            {(() => {
              let displayMax = 0;
              let displayBroken = 0;
              if (durabilityState) {
                displayMax = durabilityState.max;
                displayBroken = durabilityState.broken;
              } else {
                let slots = 0;
                if (item.equipmentStats?.armorScore !== undefined)
                  slots += item.equipmentStats.armorScore;
                if (item.raw?.armor_score)
                  slots += parseInt(item.raw.armor_score) || 0;
                const ftrs = [];
                if (item.raw?.features && Array.isArray(item.raw.features))
                  ftrs.push(...item.raw.features);
                else if (
                  item.raw?.feature &&
                  typeof item.raw.feature === "object"
                )
                  ftrs.push(item.raw.feature);
                else if (item.equipmentStats?.statImpact) {
                  ftrs.push({
                    modifiers: {
                      armor_slots:
                        item.equipmentStats.statImpact.armor_slots ??
                        item.equipmentStats.statImpact.armor_bonus ??
                        item.equipmentStats.statImpact.slot_armatura,
                    },
                  });
                }
                ftrs.forEach((f: any) => {
                  const mod =
                    f?.modifiers?.armor_slots ??
                    f?.modifiers?.slot_armatura ??
                    f?.modifiers?.armorSlots ??
                    f?.modifiers?.stat_impact?.armor_bonus ??
                    f?.modifiers?.armor_bonus;
                  if (mod !== undefined) slots += parseInt(mod as string) || 0;
                });
                if (slots > 0) {
                  displayMax = slots;
                  displayBroken = item._brokenSlots || 0;
                }
              }

              if (displayMax > 0) {
                return (
                  <div className="mt-3 pt-3 flex flex-col border-t border-white/5 pointer-events-none gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-yellow-600 text-left">
                      Slot Armatura Disponibili
                    </span>
                    <div className="flex h-[32px] justify-start w-full">
                      <MultiRowPipTracker
                        max={displayMax}
                        current={displayBroken}
                        type="armor"
                        label=""
                        hideLabel={true}
                        isInteractive={false}
                        alignLeft={true}
                      />
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {(onAction || (isWeapon && onActionWithSlot)) && (
              <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-2 pb-2">
                {isWeapon && onActionWithSlot ? (
                  <>
                    <span className="text-[10px] font-black uppercase text-yellow-600/75 tracking-wider text-center block mb-1">
                      Equipaggia dotazione:
                    </span>
                    <div className="flex gap-2 w-full justify-center">
                      {isAmmunitionWeapon && !isHandCrossbow ? (
                        <button
                          type="button"
                          onClick={(e) => handleActionWithSlot(e, "ranged")}
                          className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all active:scale-95 cursor-pointer leading-tight ${
                            actionState === "success"
                              ? "bg-green-600/30 text-green-400 border-green-600/50 shadow-[0_0_15px_rgba(22,163,74,0.4)]"
                              : "bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 border-yellow-600/30"
                          }`}
                        >
                          {actionState === "success"
                            ? "EQUIPAGGIATO ✓"
                            : "slot arma a distanza"}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleActionWithSlot(e, "primary")}
                            className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all active:scale-95 cursor-pointer leading-tight ${
                              actionState === "success"
                                ? "bg-green-600/30 text-green-400 border-green-600/50 shadow-[0_0_15px_rgba(22,163,74,0.4)]"
                                : "bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 border-yellow-600/30"
                            }`}
                          >
                            {actionState === "success"
                              ? "EQUIPAGGIATO ✓"
                              : "slot arma primaria"}
                          </button>
                          <button
                            type="button"
                            onClick={(e) =>
                              handleActionWithSlot(e, "secondary")
                            }
                            className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all leading-tight cursor-pointer active:scale-95 ${
                              actionState === "success"
                                ? "bg-green-600/30 text-green-400 border-green-600/50 shadow-[0_0_15px_rgba(22,163,74,0.4)]"
                                : "bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 border-yellow-600/30"
                            }`}
                          >
                            {actionState === "success"
                              ? "EQUIPAGGIATO ✓"
                              : "slot arma secondaria"}
                          </button>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  onAction && (
                    <button
                      type="button"
                      onClick={handleAction}
                      className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all active:scale-95 cursor-pointer ${
                        actionState === "success"
                          ? "bg-green-600/30 text-green-400 border-green-600/50 shadow-[0_0_15px_rgba(22,163,74,0.4)]"
                          : "bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 border-yellow-600/30"
                      }`}
                    >
                      {actionState === "success"
                        ? getSuccessLabel()
                        : actionLabel}
                    </button>
                  )
                )}
                {onSecondaryAction && secondaryActionLabel && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSecondaryAction(item);
                    }}
                    className="w-full py-1 text-[9px] text-red-500/70 hover:text-red-500 font-black uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    {secondaryActionLabel}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ShopView = ({
  onBuy,
  onGoToInventory,
  proficiency = 1,
}: {
  onBuy?: (item: CardData, category: string) => void;
  onGoToInventory?: () => void;
  proficiency?: number;
}) => {
  const [items, setItems] = useState<Record<string, ShopItemGroup[]>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedRanks, setSelectedRanks] = useState<number[]>([]);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const categories = [
          CardCategory.ARMI_PRIMARIE,
          CardCategory.ARMI_PRIMARIE_R2,
          CardCategory.ARMI_SECONDARIE,
          CardCategory.ARMI_SECONDARIE_R2,
          CardCategory.ARMATURE_LIST,
          CardCategory.ARMATURE_R2,
          CardCategory.OGGETTI,
          CardCategory.OGGETTI_CLASSE,
          CardCategory.EQUIPAGGIAMENTO_INIZIALE,
        ];

        const results = await Promise.all(
          categories.map(async (cat) => {
            try {
              return await fetchCardsByCategory(cat);
            } catch (err) {
              console.warn(
                `Fallimento nel caricamento della categoria ${cat}:`,
                err,
              );
              return [];
            }
          }),
        );

        const groupItemsByName = (
          itemLists: { items: CardData[]; rank: number }[],
        ): ShopItemGroup[] => {
          const groups: Record<string, ShopItemGroup> = {};
          itemLists.forEach(({ items: listItems, rank }) => {
            listItems.forEach((item) => {
              const name = item.name.trim();
              if (!groups[name]) groups[name] = { name, variants: {} };
              groups[name].variants[rank] = item;
            });
          });
          return Object.values(groups);
        };

        const categorized: Record<string, ShopItemGroup[]> = {
          Armi: groupItemsByName([
            { items: results[0] as CardData[], rank: 1 },
            { items: results[1] as CardData[], rank: 2 },
            { items: results[2] as CardData[], rank: 1 },
            { items: results[3] as CardData[], rank: 2 },
          ]),
          Armature: groupItemsByName([
            { items: results[4] as CardData[], rank: 1 },
            { items: results[5] as CardData[], rank: 2 },
          ]),
          "Consumabili comuni": (results[6] as CardData[])
            .filter(
              (item: CardData) =>
                item.description?.toLowerCase().includes("consumabl") ||
                item.name.toLowerCase().includes("pozione") ||
                item.name.toLowerCase().includes("consumabile"),
            )
            .map((i) => ({ name: i.name, variants: { 1: i } })),
          "Oggetti di Classe": (results[7] as CardData[]).map((i) => ({
            name: i.name,
            variants: { 1: i },
          })),
          "Oggetti comuni": (results[6] as CardData[])
            .filter(
              (item: CardData) =>
                !(
                  item.description?.toLowerCase().includes("consumabl") ||
                  item.name.toLowerCase().includes("pozione") ||
                  item.name.toLowerCase().includes("consumabile")
                ),
            )
            .map((i) => ({ name: i.name, variants: { 1: i } })),
          "Equipaggiamento iniziale": (results[8] as CardData[]).map((i) => ({
            name: i.name,
            variants: { 1: i },
          })),
        };
        setItems(categorized);
      } catch (err) {
        console.error("Errore nel caricamento del negozio:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const categories = useMemo(() => Object.keys(items), [items]);

  const availableRanksGlobally = useMemo(() => {
    const ranks = new Set<number>();
    Object.values(items).forEach((groups: any) => {
      groups.forEach((g: any) => {
        Object.keys(g.variants).forEach((r: any) => ranks.add(Number(r)));
      });
    });
    return Array.from(ranks).sort((a, b) => a - b);
  }, [items]);

  const filteredData = useMemo(() => {
    const result: Record<string, ShopItemGroup[]> = {};
    (Object.entries(items) as [string, ShopItemGroup[]][]).forEach(
      ([category, groups]) => {
        if (
          selectedCategories.length > 0 &&
          !selectedCategories.includes(category)
        )
          return;

        const filteredGroups = groups
          .map((group) => {
            let variants = { ...group.variants };
            if (selectedRanks.length > 0) {
              variants = {};
              selectedRanks.forEach((r) => {
                if (group.variants[r]) variants[r] = group.variants[r];
              });
            }
            return { ...group, variants };
          })
          .filter(
            (group) =>
              Object.keys(group.variants).length > 0 &&
              group.name.toLowerCase().startsWith(searchQuery.toLowerCase()),
          );

        if (filteredGroups.length > 0) {
          result[category] = filteredGroups;
        }
      },
    );
    return result;
  }, [items, searchQuery, selectedCategories, selectedRanks]);

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="animate-spin text-yellow-600" size={32} />
        <span className="text-[10px] font-cinzel font-bold uppercase tracking-widest text-white/40">
          Allestendo le bancarelle...
        </span>
      </div>
    );

  return (
    <div className="space-y-4 pb-10">
      <div className="sticky -top-4 z-50 bg-[#0a0a0a] border-b border-yellow-600/20 pb-3 px-3 -mx-3 -mt-4 pt-4">
        <div className="pt-2">
          <SectionTitle title="NEGOZIO" className="mb-3 mt-0" />

          <div className="space-y-3">
            {/* Search Bar & Filter Toggle */}
            <div className="flex items-stretch gap-1.5 sm:gap-2 relative px-1 h-[32px] sm:h-[36px] w-full">
              <div className={`relative group h-full flex-1`}>
                <Search
                  size={14}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-yellow-600 transition-colors"
                />
                <input
                  type="text"
                  placeholder="Cerca un oggetto..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-full bg-white/[0.03] border border-white/10 rounded-xl py-0 pl-10 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-yellow-600/50 focus:bg-white/[0.05] transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border ${
                  showFilters ||
                  selectedCategories.length > 0 ||
                  selectedRanks.length > 0
                    ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.3)]"
                    : "bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                }`}
                title="Filtri"
              >
                <SlidersHorizontal size={18} />
              </button>
              {onGoToInventory && (
                <button
                  onClick={onGoToInventory}
                  className="w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                  title="Apri Inventario"
                >
                  <Backpack size={18} />
                </button>
              )}
            </div>

            <AnimatePresence>
          

              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 border-t border-white/10 space-y-4 pb-2">
                    <div>
                      <div className="text-[9px] uppercase font-black text-white/40 tracking-widest mb-2 px-1">
                        Sezioni
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setSelectedCategories([])}
                          className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                            selectedCategories.length === 0
                              ? "bg-white/20 border-white/30 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                              : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                          }`}
                        >
                          Tutte le Sezioni
                        </button>
                        {categories.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => {
                              if (selectedCategories.includes(cat)) {
                                setSelectedCategories(
                                  selectedCategories.filter((c) => c !== cat),
                                );
                              } else {
                                setSelectedCategories([
                                  ...selectedCategories,
                                  cat,
                                ]);
                              }
                            }}
                            className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                              selectedCategories.includes(cat)
                                ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_10px_rgba(202,138,4,0.3)]"
                                : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(selectedCategories.length > 0 ||
                      selectedRanks.length > 0) && (
                      <div className="pt-2 flex justify-center">
                        <button
                          onClick={() => {
                            setSelectedCategories([]);
                            setSelectedRanks([]);
                          }}
                          className="text-[9px] uppercase font-black tracking-widest text-white/40 hover:text-white transition-colors"
                        >
                          Disattiva tutti i filtri attivi
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="px-1 space-y-4">
        {(Object.entries(filteredData) as [string, ShopItemGroup[]][]).map(
          ([category, catGroups]) => {
            if (category === "Armi") {
              const groupsByType: Record<string, ShopItemGroup[]> = {};
              catGroups.forEach((group) => {
                const wType = getWeaponTypeForGroup(group);
                if (!groupsByType[wType]) {
                  groupsByType[wType] = [];
                }
                groupsByType[wType].push(group);
              });

              return (
                <div key={category} className="space-y-4">
                  <div className="flex items-center gap-3 px-1">
                    <div className="h-[1px] flex-1 bg-gradient-to-l from-white/10 to-transparent" />
                    <h4 className="font-cinzel text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                      {category}
                    </h4>
                    <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                  </div>

                  {Object.entries(groupsByType).map(([wType, groupsInType]) => (
                    <div key={wType} className="space-y-2 pl-2">
                      <div className="flex items-center gap-3 px-1 mt-1">
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-yellow-600/15 to-transparent" />
                        <h5 className="font-cinzel text-[9px] font-black text-yellow-600/70 uppercase tracking-[0.3em]">
                          {wType}
                        </h5>
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-yellow-600/15 to-transparent" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {groupsInType.map(
                          (group: ShopItemGroup, idx: number) => (
                            <ShopItemCard
                              key={group.name + idx}
                              itemGroup={group}
                              category={category}
                              onAction={onBuy}
                              startCollapsed={true}
                              proficiency={proficiency}
                            />
                          ),
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div key={category} className="space-y-2">
                <div className="flex items-center gap-3 px-1">
                  <div className="h-[1px] flex-1 bg-gradient-to-l from-white/10 to-transparent" />
                  <h4 className="font-cinzel text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                    {category}
                  </h4>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {catGroups.map((group: ShopItemGroup, idx: number) => (
                    <ShopItemCard
                      key={group.name + idx}
                      itemGroup={group}
                      category={category}
                      onAction={onBuy}
                      startCollapsed={true}
                      proficiency={proficiency}
                    />
                  ))}
                </div>
              </div>
            );
          },
        )}

        {Object.keys(filteredData).length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white/[0.02] border border-dashed border-white/10 rounded-3xl mx-2">
            <Search size={40} className="text-white/5 mb-4" />
            <p className="text-[10px] uppercase font-black tracking-widest text-white/20">
              Nessun oggetto trovato
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const MultiRowPipTracker = ({
  max,
  current,
  onChange,
  type,
  label,
  limit,
  hideLabel,
  isInteractive = true,
  alignLeft = false,
}: {
  max: number;
  current: number;
  onChange?: (val: number) => void;
  type: string;
  label: string;
  limit?: number;
  hideLabel?: boolean;
  isInteractive?: boolean;
  alignLeft?: boolean;
}) => {
  // For hp and stress, we want exactly 12 pips in a single row. Armor handles its own rows now.
  const isStandardTracker = ["hp", "stress"].includes(type);
  const totalPips = isStandardTracker ? 12 : max;
  const rows = isStandardTracker ? 1 : Math.ceil(max / 6);

  // If limit is provided (like for armor slots), use it. Otherwise use max.
  const effectiveLimit = limit !== undefined ? limit : max;

  // Determine colors and icons based on type
  let labelColor = "text-white";
  let activeColorClass = `pip-active-${type}`;
  let availableBorderClass = "border-white/60";
  let hoverClass = "hover:border-white hover:bg-white/10";

  const IconComponent =
    type === "armor"
      ? Shield
      : type === "hp"
        ? Heart
        : type === "stress"
          ? Zap
          : null;

  if (type === "armor") {
    labelColor = "text-blue-400";
    availableBorderClass = "border-blue-400";
    hoverClass = "hover:text-blue-300";
  } else if (type === "hp") {
    labelColor = "text-red-500";
    availableBorderClass = "border-red-500";
    hoverClass = "hover:text-red-400";
  } else if (type === "stress") {
    labelColor = "text-purple-400";
    availableBorderClass = "border-purple-400";
    hoverClass = "hover:text-purple-300";
  }

  return (
    <div className={`flex flex-col gap-2 w-full ${hideLabel ? "h-full" : ""}`}>
      {!hideLabel && (
        <div className="flex items-center justify-center px-0.5 mb-1 mt-1">
          <span
            className={`text-[10px] font-black uppercase tracking-[0.2em] leading-none ${labelColor}`}
          >
            {label}
          </span>
        </div>
      )}
      <div
        className={`flex flex-col ${type === "armor" ? "gap-1 h-full w-full" : "gap-2"} overflow-x-auto hide-scrollbar ${hideLabel ? "items-center" : "px-0.5"}`}
      >
        {[...Array(rows)].map((_, rowIndex) => (
          <div
            key={rowIndex}
            className={`flex ${type === "armor" ? `${alignLeft ? "justify-start" : "justify-between w-full"} flex-1 gap-1` : isStandardTracker ? "justify-between w-full flex-1 gap-0.5" : "gap-1.5 justify-center"} items-center`}
          >
            {[...Array(isStandardTracker ? 12 : 6)].map((_, colIndex) => {
              const i = rowIndex * (isStandardTracker ? 12 : 6) + colIndex;

              const isWithinTotal = i < totalPips;
              if (!isWithinTotal) return null;

              const isAvailable = i < effectiveLimit;
              let isActive = i < current;

              if (type === "armor" || type === "hp") {
                isActive = i >= effectiveLimit - current && i < effectiveLimit;
              }

              let isLit = isActive;
              if (type === "armor" || type === "hp") {
                isLit = isAvailable;
              }

              let nextCurrent = 0;
              if (type === "armor" || type === "hp") {
                if (i === effectiveLimit - 1 && current === 1) {
                  nextCurrent = 0;
                } else if (isActive && i === effectiveLimit - current) {
                  nextCurrent = current - 1;
                } else {
                  nextCurrent = effectiveLimit - i;
                }
              } else {
                if (i === 0 && current === 1) {
                  nextCurrent = 0;
                } else if (i + 1 === current) {
                  nextCurrent = current - 1;
                } else {
                  nextCurrent = i + 1;
                }
              }

              if (IconComponent) {
                const isBroken =
                  type === "armor" || type === "hp" ? isActive : false;
                const pathData =
                  type === "armor"
                    ? "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
                    : "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z";

                return (
                  <div
                    key={i}
                    onClick={() =>
                      isInteractive &&
                      isAvailable &&
                      onChange &&
                      onChange(nextCurrent)
                    }
                    className={`shrink-0 flex items-center justify-center transition-all duration-200 ease-out p-0 ${type === "armor" ? `relative h-full ${alignLeft ? "w-[32px]" : "flex-1"}` : isStandardTracker ? "flex-1 h-full" : ""}
                      ${
                        !isAvailable
                          ? "cursor-not-allowed text-white/30"
                          : isInteractive
                            ? `cursor-pointer hover:scale-110 active:scale-95 ${hoverClass} ${isLit ? (type === "armor" ? "text-blue-400" : type === "hp" ? "text-red-500" : "text-purple-400") : labelColor}`
                            : `cursor-default ${isLit ? (type === "armor" ? "text-blue-400" : type === "hp" ? "text-red-500" : "text-purple-400") : labelColor}`
                      }`}
                  >
                    {type === "armor" || type === "hp" ? (
                      <svg
                        viewBox="0 0 24 24"
                        className={`transition-all ${isLit ? "fill-current" : "fill-none"} ${type === "hp" ? "max-h-[26px]" : ""}`}
                        style={{
                          filter: isLit
                            ? "drop-shadow(0 0 4px currentColor)"
                            : "none",
                          transform:
                            type === "armor"
                              ? "scaleX(1.1) scaleY(1.05)"
                              : type === "hp"
                                ? "scale(0.85)"
                                : "none",
                          width:
                            type === "armor"
                              ? 32
                              : isStandardTracker
                                ? "100%"
                                : 20,
                          height:
                            type === "armor"
                              ? 32
                              : isStandardTracker
                                ? "100%"
                                : 20,
                          overflow: "visible",
                        }}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {isBroken ? (
                          <>
                            <defs>
                              <clipPath id={`split-left-${type}-${i}`}>
                                {type === "armor" ? (
                                  <polygon points="-10,-10 25.5,-10 -3.5,34 -10,34" />
                                ) : (
                                  <polygon points="-10,-10 12,-10 12,5 9.5,11.5 14.5,15.5 12,21 12,34 -10,34" />
                                )}
                              </clipPath>
                              <clipPath id={`split-right-${type}-${i}`}>
                                {type === "armor" ? (
                                  <polygon points="27.5,-10 34,-10 34,34 -1.5,34" />
                                ) : (
                                  <polygon points="34,-10 12,-10 12,5 9.5,11.5 14.5,15.5 12,21 12,34 34,34" />
                                )}
                              </clipPath>
                            </defs>
                            <g
                              style={
                                type === "armor"
                                  ? { transform: "translate(-1px, 1.2px)" }
                                  : { transform: "translate(-1.5px, 0px)" }
                              }
                            >
                              <path
                                clipPath={`url(#split-left-${type}-${i})`}
                                d={pathData}
                              />
                            </g>
                            <g
                              style={
                                type === "armor"
                                  ? { transform: "translate(1px, -1.2px)" }
                                  : { transform: "translate(1.5px, 0px)" }
                              }
                            >
                              <path
                                clipPath={`url(#split-right-${type}-${i})`}
                                d={pathData}
                              />
                            </g>
                          </>
                        ) : (
                          <path d={pathData} />
                        )}
                      </svg>
                    ) : (
                      <IconComponent
                        size={isStandardTracker ? "100%" : 20}
                        className={`${isLit ? "fill-current" : "fill-none"} transition-all max-h-[26px]`}
                        style={{
                          filter: isLit
                            ? "drop-shadow(0 0 4px currentColor)"
                            : "none",
                        }}
                      />
                    )}
                  </div>
                );
              }

              return (
                <div
                  key={i}
                  onClick={() =>
                    isInteractive &&
                    isAvailable &&
                    onChange &&
                    onChange(
                      i === 0 && current === 1
                        ? 0
                        : i + 1 === current
                          ? current - 1
                          : i + 1,
                    )
                  }
                  className={`w-4 h-4 shrink-0 rounded-full border-2 transition-all duration-300 flex items-center justify-center relative grow-0
                    ${!isInteractive ? (isActive ? `${activeColorClass} border-transparent` : isAvailable ? `${availableBorderClass}` : "border-white/5 opacity-30") : ""}
                    ${
                      isInteractive
                        ? isActive
                          ? `${activeColorClass} border-transparent shadow-[0_0_12px_rgba(255,255,255,0.3)] cursor-pointer hover:scale-110 active:scale-95`
                          : isAvailable
                            ? `${availableBorderClass} hover:bg-white/10 cursor-pointer hover:scale-110 active:scale-95`
                            : "border-white/5 opacity-30 cursor-not-allowed"
                        : ""
                    }`}
                >
                  {isActive && (
                    <div className="w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_white]" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const SectionTitle = ({
  title,
  className = "",
}: {
  title: string;
  className?: string;
}) => (
  <div className={`flex items-center w-full px-1 ${className || "my-6"}`}>
    <div className="flex-1 h-[1.5px] bg-gradient-to-l from-yellow-600 to-transparent" />
    <h3 className="font-cinzel text-[12px] font-black uppercase tracking-[0.25em] text-white px-3 leading-none whitespace-nowrap">
      {title}
    </h3>
    <div className="flex-1 h-[1.5px] bg-gradient-to-r from-yellow-600 to-transparent" />
  </div>
);

export const mapCardToWeapon = (
  c: CardData | null,
  slot: "primary" | "secondary" | "ranged" | "none",
): SheetWeapon | null => {
  if (!c) return null;
  const stats = c.equipmentStats;
  const tKey = TRAIT_MAP[stats?.primaryTrait || "Destrezza"] || "agility";
  let damageRows = [
    {
      count: 1,
      die: "d8",
      mod: stats?.damageFlatBonus || 0,
      type: stats?.damageType === "Magic" ? "mag" : "fis",
    },
  ];
  if (stats?.damageString) {
    const match = stats.damageString.match(
      /(?:(\d+)\s*)?[dD](\d+)(?:\s*\+\s*(\d+))?/,
    );
    if (match)
      damageRows = [
        {
          count: match[1] ? parseInt(match[1]) : 1,
          die: `d${match[2]}`,
          mod: match[3] ? parseInt(match[3]) : 0,
          type: stats?.damageType === "Magic" ? "mag" : "fis",
        },
      ];
  }
  return {
    id: (c as any)?._instanceId || c.id,
    name: c.name,
    trait: tKey,
    range: stats?.range || "Mischia",
    grip:
      Number(stats?.hands || 1) >= 2 || stats?.properties?.includes("due mani")
        ? "Due mani"
        : "Una mano",
    type: stats?.damageType === "Magic" ? "MAGICO" : "FISICO",
    category: c.type,
    activeSlot: slot,
    properties: stats?.properties || [],
    damageRows,
    featureName: stats?.featureName,
    featureDescription: stats?.featureDescription,
    statImpact: stats?.statImpact,
    originalCard: c,
    rollAdvantage: c?.raw?.combat_logic?.roll_advantage === true,
    damageDiceFace: c?.raw?.combat_logic?.damage_dice_face,
    damageFlatBonus: c?.raw?.combat_logic?.damage_flat_bonus,
    attackModifierBonus: c?.raw?.combat_logic?.attack_modifier_bonus,
  };
};

const ScalableTitle = ({
  title,
  subtitle,
  className = "",
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const updateSize = () => {
      if (containerRef.current && textRef.current) {
        textRef.current.style.transform = "none";
        const containerWidth = containerRef.current.offsetWidth;
        const textWidth = textRef.current.scrollWidth;
        if (textWidth > containerWidth && containerWidth > 0) {
          setScale(containerWidth / textWidth);
        } else {
          setScale(1);
        }
      }
    };
    updateSize();
    // Use setTimeout as a fallback if fonts load late
    const to = setTimeout(updateSize, 100);
    window.addEventListener("resize", updateSize);
    return () => {
      clearTimeout(to);
      window.removeEventListener("resize", updateSize);
    };
  }, [title, subtitle]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden flex justify-center items-center h-[50px] origin-center ${className}`}
    >
      <h1
        ref={textRef}
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
        className="font-cinzel text-white font-bold text-4xl whitespace-nowrap flex items-baseline justify-center gap-x-2 leading-none drop-shadow-lg"
      >
        <span>{title}</span>
        {subtitle && <span className="font-cinzel shrink-0">{subtitle}</span>}
      </h1>
    </div>
  );
};

const AccordionWeaponsList = ({
  weapons,
  char,
  computedCharacterTraits,
  rollAttack,
  setWeaponForDamage,
  handleToggleWeaponMode,
  handleSetWeaponTrait,
  getWeaponModifiers,
  handleSetWeaponAmmo,
  isEditMode,
  setChar,
  setShowD4Modal,
  computedTotalLevel,
  setSelectedEcho,
  setShowEchoAttackModal,
  setViewingEcho,
  primaryWeapon,
}: any) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  return (
    <div className="w-full flex flex-col gap-1 pb-0 mt-0 shrink-0">
      {/* Box Arma Singolo */}
      {(() => {
        const item = weapons[selectedIndex];
        if (!item) return null;

        if (item.isBlockedByTwoHanded) {
          return (
            <div className="w-full shrink-0 h-[145px] xs:h-[165px] sm:h-[185px] md:h-[215px] border border-dashed border-red-500/20 rounded-lg flex flex-col items-center justify-center bg-red-950/10 cursor-default transition-all duration-300 relative group overflow-hidden">
              <span className="text-[10px] sm:text-xs uppercase font-black tracking-widest text-red-500/60 relative z-10 px-4 text-center">
                Presa a due mani
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-red-500/40 mt-1 relative z-10 px-4 text-center">
                (Slot Occupato)
              </span>
            </div>
          );
        }

        const w = item.w;
        if (!w) {
          return (
            <div className="flex flex-col items-center justify-center p-3 h-[145px] xs:h-[165px] sm:h-[185px] md:h-[215px] border border-dashed border-white/10 rounded-lg bg-white/[0.02]">
              <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white/30 truncate mb-1">
                {"Slot " + item.label + " Vuoto"}
              </span>
              <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-yellow-600/70 text-center">
                equipaggia un'arma dal tuo inventario
              </span>
            </div>
          );
        }

        return (
          <div className="w-full shrink-0">
            <HorizontalWeaponCard
              weapon={w}
              label={item.label}
              proficiency={char.proficiency?.current || 0}
              characteristicMod={
                w
                  ? item.label === "ARMA SECONDARIA"
                    ? (getWeaponModifiers(w).offhandModifierAllow
                        ? getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0))
                        : Math.min(0, getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0)))) + getWeaponModifiers(w).damageBonus
                    : getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0)) + getWeaponModifiers(w).damageBonus
                  : 0
              }
              attackMod={w ? getDnDModifier(getDnDScore(computedCharacterTraits[w.trait] || 0)) + getWeaponModifiers(w).attackBonus + (char.proficiency?.current || 2) + (w.originalCard?.raw?.combat_logic?.attack_modifier_bonus || w.attackModifierBonus || 0) : 0}
              isCrit={!!char.weaponCriticals?.[w?.id]}
              isRaging={char.is_raging}
              rageDamageBonus={(() => {
                const barbarianClass = char.classes?.find((c: any) => {
                  const name = (c.name || "").toLowerCase().trim();
                  return name === "barbaro" || name.includes("barbarian");
                });
                const barbarianLevel = barbarianClass ? (barbarianClass.level || 1) : (computedTotalLevel);
                if (barbarianLevel >= 16) return 4;
                if (barbarianLevel >= 9) return 3;
                return 2;
              })()}
              onRollAttack={() => rollAttack(w)}
              onRollDamage={() => setWeaponForDamage(item.label === "ARMA SECONDARIA" ? {...w, isSecondary: true} : w)}
              alternativeMode={char.weaponModes?.[w.id]}
              onToggleAlternativeMode={() => handleToggleWeaponMode(w.id)}
              selectedTrait={char.weaponTraits?.[w.id] || "Forza"}
              onSelectTrait={(val: string) => handleSetWeaponTrait(w.id, val)}
              ammo={
                char.weaponAmmo?.[w.id] !== undefined
                  ? char.weaponAmmo[w.id]
                  : 20
              }
              onSetAmmo={(newAmmo: number) =>
                handleSetWeaponAmmo(w.id, newAmmo)
              }
              requiresAmmo={
                !!(
                  w.originalCard?.raw?.combat_logic?.requires_ammunition ||
                  w.raw?.combat_logic?.requires_ammunition
                )
              }
              forceOpen={true}
              hideButtons={false}
              hideMetadata={true}
              fixedHeightClass="h-[145px] xs:h-[165px] sm:h-[185px] md:h-[215px]"
            />
          </div>
        );
      })()}

      {/* Selettori in basso */}
      <div className="flex w-full gap-1 shrink-0 overflow-x-auto hide-scrollbar">
        {weapons.map((item: any, idx: number) => {
          const w = item.w;

          let displayName = "";
          if (item.isBlockedByTwoHanded) displayName = "Slot Occupato";
          else if (!w) displayName = item.label;
          else {
            const combatLogic =
              w?.originalCard?.raw?.combat_logic ||
              w?.raw?.combat_logic ||
              w?.combat_logic;
            displayName = combatLogic?.name || w?.name || item.label;
          }

          return (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`flex-1 py-1.5 px-2 rounded min-w-[70px] text-[8px] md:text-[9px] font-black uppercase tracking-widest border transition-all truncate ${
                selectedIndex === idx
                  ? "bg-yellow-600/20 text-yellow-500 border-yellow-600/50 shadow-[0_0_10px_rgba(202,138,4,0.2)]"
                  : "bg-white/[0.02] text-white/40 border-white/5 hover:bg-white/5 hover:text-white/60 hover:border-white/20"
              }`}
              title={displayName}
            >
              {displayName}
            </button>
          );
        })}
      </div>

      <div className="w-full shrink-0 flex flex-col items-center justify-center pt-0 pb-0 mt-0">
        <button
          onClick={() => {
            if (!char.army_of_shadow_used) {
                setChar((p: any) => ({ ...p, army_of_shadow_used: true, manifestare_eco_active: false }));
            }
          }}
          className="h-[26px] sm:h-[30px] md:h-[32px] flex items-center justify-center w-full bg-black/40 border border-white/10 rounded-xl shrink-0 overflow-hidden shadow-sm hover:border-white/20 transition-all duration-300 px-3 relative"
        >
          <span className="text-[9px] sm:text-[10px] text-yellow-600 uppercase tracking-widest font-black truncate">
            Evoca esercito d'ombra
          </span>
          <div className="flex items-center gap-2 absolute right-3">
            <span className="text-[7.5px] font-black uppercase tracking-widest text-white/60 font-mono">
              {!char.army_of_shadow_used 
                ? "Pronto" 
                : [0, 1, 2, 3].some(i => !char.customWeaponsBoxes?.[i]?.dead) 
                  ? "Attivo" 
                  : "Usato"}
            </span>
            <div
              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                (!char.army_of_shadow_used || [0, 1, 2, 3].some(i => !char.customWeaponsBoxes?.[i]?.dead)) ? "border-yellow-500" : "border-white/20"
              }`}
            >
              {(!char.army_of_shadow_used || [0, 1, 2, 3].some(i => !char.customWeaponsBoxes?.[i]?.dead)) && (
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
              )}
            </div>
          </div>
        </button>
      </div>
      <div className="w-full shrink-0">
        {(!char.army_of_shadow_used || [0, 1, 2, 3].every(i => char.customWeaponsBoxes?.[i]?.dead)) ? (() => {
          const title = char.main_echo?.title || "Eco";
          const isDead = char.main_echo?.dead || false;
          return (
            <div className="flex flex-col gap-1 w-full min-w-0">
              <div
                className={`rounded-xl border flex items-center h-[80px] xs:h-[96px] sm:h-[116px] pl-3 sm:pl-4 pr-3 relative transition-all duration-300 min-w-0 ${char.manifestare_eco_active && !isDead ? "bg-cyan-950/[0.015] border-cyan-500/25 shadow-[0_0_15px_rgba(6,182,212,0.1)]" : "bg-black/40 border-white/10 shadow-lg"} ${(!char.manifestare_eco_active || isDead) && !isEditMode ? "opacity-50 grayscale" : ""}`}
              >
                {/* Shield on the left */}
                <div 
                  className="relative h-[48px] xs:h-[58px] sm:h-[70px] w-[48px] xs:w-[58px] sm:w-[70px] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => { setSelectedEcho("main"); setViewingEcho(true); }}
                >
                  <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 w-full h-full transition-all duration-300 pointer-events-none"
                    preserveAspectRatio="none"
                    fill={
                      isEditMode
                        ? "rgba(202, 138, 4, 0.02)"
                        : "rgba(0, 0, 0, 0.4)"
                    }
                  >
                    <path
                      d="M 50 2 L 98 12 L 98 60 C 98 85 50 98 50 98 C 50 98 2 85 2 60 L 2 12 Z"
                      stroke={
                        isEditMode
                          ? "rgba(202, 138, 4, 0.3)"
                          : "rgba(255, 255, 255, 0.1)"
                      }
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[7px] xs:text-[8px] sm:text-[10px] text-yellow-600 uppercase tracking-widest font-black -mt-0.5 sm:-mt-1">
                      C.A.
                    </span>
                    <span className="font-cinzel font-bold text-[11px] xs:text-[14px] sm:text-[16px] text-white drop-shadow-md">
                        {14 + (char.proficiency?.current || 2)}
                      </span>
                  </div>
                </div>
                {/* Title Absolute Centered to the Box */}
                <div className="absolute top-2 sm:top-3 left-0 right-0 flex justify-center pointer-events-none z-10">
                  <span className="text-[9.5px] xs:text-[10px] sm:text-[12px] text-yellow-600 uppercase tracking-wider font-black text-center relative z-[5]">
                    Eco del cavaliere
                  </span>
                </div>
                <div className={`flex-1 flex flex-col justify-end items-center h-full min-w-0 z-20 px-2 pb-2 sm:pb-3 ${(!char.manifestare_eco_active || isDead) && !isEditMode ? "pointer-events-none" : ""}`}>
                  <div className="flex flex-row items-center justify-center w-full min-w-0 gap-2 mt-auto">
                    <div className="flex-1 min-w-0 flex items-center justify-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (primaryWeapon) {
                            rollAttack(primaryWeapon);
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9.5px] xs:text-[10px] sm:text-[11px] font-cinzel font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95 shadow-sm"
                      >
                        Attacco
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (primaryWeapon) {
                            setWeaponForDamage({ ...primaryWeapon, isEchoAttack: "main" });
                          }
                        }}
                        className="flex-1 py-1 xs:py-1.5 sm:py-2 bg-red-900/20 hover:bg-red-800/30 text-white border border-red-500/20 rounded-lg font-cinzel font-bold uppercase tracking-widest text-[9.5px] xs:text-[10px] sm:text-[11px] transition-all active:scale-95 shadow-sm"
                      >
                        Danni
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => ({
                              ...p,
                              manifestare_eco_active: false,
                              main_echo: { ...(p.main_echo || {}), dead: true }
                            }));
                          }
                        }}
                        className="w-[22.5px] h-[22.5px] xs:w-[26px] xs:h-[26px] sm:w-[30px] sm:h-[30px] shrink-0 bg-red-900/20 hover:bg-red-800/30 text-red-500 border border-red-500/20 rounded-lg flex items-center justify-center transition-all active:scale-95 shadow-sm"
                      >
                        <X size={14} className="sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
          <div className="grid grid-cols-2 gap-1 sm:gap-2 w-full shrink-0">
            {[0, 1, 2, 3].map((i) => {
              const defaultTitles = ["Ombra (I)", "Ombra (II)", "Ombra (III)", "Ombra (IV)"];
          const title = char.customWeaponsBoxes?.[i]?.title || defaultTitles[i];
          const value = char.customWeaponsBoxes?.[i]?.value || "";
          const isUsed = char.customWeaponsBoxes?.[i]?.used || false;
          const isDead = char.customWeaponsBoxes?.[i]?.dead || false;

          return (
            <div key={i} className="flex flex-col gap-1 w-full min-w-0">
              <div
                className={`rounded-xl border bg-black/40 flex items-center h-[38px] xs:h-[46px] sm:h-[54px] pl-1 sm:pl-1.5 pr-1 relative transition-all duration-300 min-w-0 ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-lg"} ${(!char.army_of_shadow_used || isDead) && !isEditMode ? "opacity-50 grayscale" : ""}`}
              >
                {/* Shield on the left */}
                <div 
                  className="relative h-[28px] xs:h-[34px] sm:h-[40px] w-[28px] xs:w-[34px] sm:w-[40px] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => { setSelectedEcho(i); setViewingEcho(true); }}
                >
                  <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 w-full h-full transition-all duration-300 pointer-events-none"
                    preserveAspectRatio="none"
                    fill={
                      isEditMode
                        ? "rgba(202, 138, 4, 0.02)"
                        : "rgba(0, 0, 0, 0.4)"
                    }
                  >
                    <path
                      d="M 50 2 L 98 12 L 98 60 C 98 85 50 98 50 98 C 50 98 2 85 2 60 L 2 12 Z"
                      stroke={
                        isEditMode
                          ? "rgba(202, 138, 4, 0.3)"
                          : "rgba(255, 255, 255, 0.1)"
                      }
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[5px] xs:text-[6px] sm:text-[7px] text-yellow-600 uppercase tracking-widest font-black -mt-0.5 sm:-mt-1">
                      C.A.
                    </span>
                    <span className="font-cinzel font-bold text-[8px] xs:text-[9px] sm:text-[11px] text-white drop-shadow-md">
                        {14 + (char.proficiency?.current || 2)}
                      </span>
                  </div>
                </div>
                <div className={`flex-1 flex flex-col justify-start items-center h-full pt-1.5 sm:pt-2 min-w-0 z-20 px-1 ${(!char.army_of_shadow_used || isDead) && !isEditMode ? "pointer-events-none" : ""}`}>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-1">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-5 sm:pl-6">
                      {isEditMode ? (
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => {
                            if (setChar) {
                              setChar((p: any) => {
                                const newBoxes = [...(p.customWeaponsBoxes || [])];
                                if (!newBoxes[i]) newBoxes[i] = { title: "", value: "", used: false, dead: false, counter: 1 };
                                newBoxes[i] = { ...newBoxes[i], title: e.target.value };
                                return { ...p, customWeaponsBoxes: newBoxes };
                              });
                            }
                          }}
                          className="w-full bg-transparent text-center text-[7px] xs:text-[8px] sm:text-[9px] text-yellow-600 uppercase tracking-widest font-black focus:outline-none"
                          placeholder={defaultTitles[i]}
                          onFocus={(e) => e.target.select()}
                        />
                      ) : (
                        <span className="text-[7px] xs:text-[8px] sm:text-[9px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full relative z-[5]">
                          {title}
                        </span>
                      )}
                    </div>
                    <div className="shrink-0 flex items-center justify-center w-5 sm:w-6">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => {
                              const newBoxes = [...(p.customWeaponsBoxes || [])];
                              if (!newBoxes[i]) newBoxes[i] = { title: "", value: "", used: false, dead: false, counter: 1 };
                              newBoxes[i] = { ...newBoxes[i], counter: newBoxes[i].counter !== 0 ? 0 : 1 };
                              return { ...p, customWeaponsBoxes: newBoxes };
                            });
                          }
                        }}
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border cursor-pointer flex items-center justify-center transition-colors ${char.customWeaponsBoxes?.[i]?.counter !== 0 ? "border-yellow-500 bg-yellow-500/20" : "border-white/20 bg-black/40 hover:border-white/40"}`}
                      >
                        {char.customWeaponsBoxes?.[i]?.counter !== 0 ? <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-yellow-500" /> : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row items-center justify-between w-full min-w-0 gap-1 mt-0.5 sm:mt-1">
                    <div className="flex-1 min-w-0 flex items-center justify-center pl-5 sm:pl-6">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log("Echo button clicked", i);
                          setSelectedEcho(i);
                          setShowEchoAttackModal(true);
                        }}
                        className="w-full max-w-[90%] mx-auto text-[6px] xs:text-[7px] sm:text-[8px] bg-white/10 hover:bg-white/20 text-white uppercase tracking-widest font-bold py-0.5 rounded transition-all"
                      >
                        Attacco
                      </button>
                    </div>
                    <div className="shrink-0 flex items-center justify-center w-5 sm:w-6">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (setChar) {
                            setChar((p: any) => {
                              const newBoxes = [...(p.customWeaponsBoxes || [])];
                              if (!newBoxes[i]) newBoxes[i] = { title: "", value: "", used: false, dead: false, counter: 1 };
                              newBoxes[i] = { ...newBoxes[i], dead: !newBoxes[i].dead };
                              return { ...p, customWeaponsBoxes: newBoxes };
                            });
                          }
                        }}
                        className="w-4 h-3 sm:w-5 sm:h-4 flex items-center justify-center text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                      >
                        <X size={10} className="sm:w-3 sm:h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
          </div>
        )}
      </div>
    </div>
  );
};

const DND_RACES = [
  "Umano",
  "Elfo",
  "Nano",
  "Halfling",
  "Dragonide",
  "Gnomo",
  "Mezzelfo",
  "Mezzorco",
  "Tiefling",
];

const DND_BACKGROUNDS = [
  "Accolito",
  "Artigiano di Gilda",
  "Ciarlatano",
  "Criminale",
  "Eremita",
  "Eroe Popolare",
  "Forestiero",
  "Intrattenitore",
  "Monello",
  "Nobile",
  "Marinaio",
  "Sapiente",
  "Soldato",
];

const DND_CLASSES = [
  "Barbaro",
  "Bardo",
  "Chierico",
  "Druido",
  "Guerriero",
  "Ladro",
  "Mago",
  "Monaco",
  "Paladino",
  "Ranger",
  "Stregone",
  "Warlock",
];

const DND_SUBCLASSES_MAP: Record<string, string[]> = {
  Barbaro: ["Cammino del Berserker", "Cammino del Combattente Totemico"],
  Bardo: ["Collegio del Sapere", "Collegio del Valore"],
  Chierico: [
    "Dominio della Tempesta",
    "Dominio della Vita",
    "Dominio della Luce",
    "Dominio dell'Inganno",
    "Dominio della Guerra",
    "Dominio della Conoscenza",
    "Dominio della Natura",
  ],
  Druido: ["Circolo della Terra", "Circolo della Luna"],
  Guerriero: ["Campione", "Maestro di Battaglia", "Cavaliere Mistico", "Cavaliere dell'Eco"],
  Ladro: ["Furfante", "Assassino", "Inquisitore Arcano"],
  Mago: [
    "Scuola di Abiurazione",
    "Scuola di Evocazione",
    "Scuola di Divinazione",
    "Scuola di Ammaliamento",
    "Scuola di Invocazione",
    "Scuola di Illusione",
    "Scuola di Necromanzia",
    "Scuola di Trasmutazione",
  ],
  Monaco: [
    "Via della Mano Aperta",
    "Via dell'Ombra",
    "Via dei Quattro Elementi",
  ],
  Paladino: [
    "Giuramento di Devozione",
    "Giuramento degli Antichi",
    "Giuramento della Vendetta",
  ],
  Ranger: ["Cacciatore", "Signore delle Bestie"],
  Stregone: ["Discendenza Draconica", "Magia Selvaggia"],
  Warlock: [
    "Il Signore Fecondo (Arci-folletto)",
    "L'Immondo",
    "Il Grande Antico",
  ],
};

const getNextValue = (
  list: string[],
  currentValue: string,
  direction: "next" | "prev",
) => {
  if (list.length === 0) return "";
  const cleanVal = currentValue.trim().toLowerCase();
  const index = list.findIndex((x) => x.trim().toLowerCase() === cleanVal);
  if (index === -1) {
    return direction === "next" ? list[0] : list[list.length - 1];
  }
  if (direction === "next") {
    return list[(index + 1) % list.length];
  } else {
    return list[(index - 1 + list.length) % list.length];
  }
};

const getRaceFilename = (race: string) => {
  const r = race.trim().toLowerCase();
  if (r.startsWith("uman")) return "org_umano";
  if (r.startsWith("elf")) return "org_elfo";
  if (r.startsWith("nan")) return "org_nano";
  if (r.startsWith("halfl")) return "org_halfling";
  if (r.startsWith("dragon")) return "org_dragonide";
  if (r.startsWith("gnom")) return "org_gnomo";
  if (r.startsWith("mezzelf")) return "org_mezzelfo";
  if (r.startsWith("mezzorc")) return "org_mezzorco";
  if (r.startsWith("tiefl")) return "org_tiefling";
  return `org_${r}`;
};

const getClassFilename = (className: string) => {
  const c = className.trim().toLowerCase();
  if (c.startsWith("barbar")) return "cls_barbaro";
  if (c.startsWith("bard")) return "cls_bardo";
  if (c.startsWith("chier")) return "cls_chierico";
  if (c.startsWith("druid")) return "cls_druido";
  if (c.startsWith("guerri")) return "cls_guerriero";
  if (c.startsWith("ladr")) return "cls_ladro";
  if (c.startsWith("mag")) return "cls_mago";
  if (c.startsWith("monac")) return "cls_monaco";
  if (c.startsWith("palad")) return "cls_paladino";
  if (c.startsWith("rang")) return "cls_ranger";
  if (c.startsWith("streg")) return "cls_stregone";
  if (c.startsWith("warl")) return "cls_warlock";
  return `cls_${c}`;
};

const formatEffects = (effects: any) => {
  if (!effects) return "";
  const parts: string[] = [];
  if (effects.vantaggio_ts && Array.isArray(effects.vantaggio_ts)) {
    parts.push(
      `Vantaggio ai Tiri Salvezza contro: ${effects.vantaggio_ts.join(", ")}`,
    );
  }
  if (effects.resistenza_danni && Array.isArray(effects.resistenza_danni)) {
    parts.push(`Resistenza ai danni: ${effects.resistenza_danni.join(", ")}`);
  }
  if (effects.immunita && Array.isArray(effects.immunita)) {
    parts.push(`Immunità a: ${effects.immunita.join(", ")}`);
  }
  if (effects.preparazione) {
    parts.push(`Preparazione incantesimi: ${effects.preparazione}`);
  }
  if (effects.somma_INT_danni) {
    parts.push(
      `Aggiunge modificatore di Intelligenza al danno degli incantesimi.`,
    );
  }
  return parts.join(". ");
};

const STATIC_RACE_PRIVILEGES: Record<
  string,
  { nome: string; descrizione: string }[]
> = {
  umano: [
    {
      nome: "Adattabilità Umana",
      descrizione:
        "La tua razza brilla per determinazione e flessibilità. Ottieni un incremento di +1 a tutte le tue caratteristiche, oppure puoi scegliere un talento aggiuntivo e la competenza in una abilità a tua scelta.",
    },
  ],
  elfo: [
    {
      nome: "Antenato Feerico",
      descrizione:
        "Hai vantaggio ai tiri salvezza per evitare di essere affascinato e la magia non può addormentarti.",
    },
    {
      nome: "Trance",
      descrizione:
        "Non hai bisogno di dormire. Puoi meditare profondamente per 4 ore al giorno raggiungendo uno stato di riposo pari a 8 ore dei comuni mortali.",
    },
  ],
  nano: [
    {
      nome: "Resilienza Nanica",
      descrizione:
        "La tua costituzione ti protegge. Hai vantaggio ai tiri salvezza contro il veleno e resistenza ai danni da veleno.",
    },
    {
      nome: "Scurovisione Nanica",
      descrizione:
        "Grazie alla vita nelle profondità sotterranee, puoi vedere nell'oscurità fino a 18 metri come se fosse luce fioca.",
    },
  ],
  halfling: [
    {
      nome: "Fortunato",
      descrizione:
        "Quando ottieni un 1 naturale al tiro per colpire, alla prova di caratteristica o al tiro salvezza, puoi ripetere il dado e devi usare il nuovo risultato.",
    },
    {
      nome: "Agilità Halfling",
      descrizione:
        "Puoi muoverti liberamente attraverso lo spazio di qualsiasi creatura che sia di una taglia più grande della tua.",
    },
  ],
  dragonide: [
    {
      nome: "Ascendenza Draconica",
      descrizione:
        "Discendi da un tipo di drago specifico. Ottieni un'arma a soffio elementale devastante e resistenza al tipo di danno associato (es. Fuoco per Drago Rosso).",
    },
  ],
  gnomo: [
    {
      nome: "Astuzia Gnomica",
      descrizione:
        "Possiedi una naturale barriera mentale contro gli influssi esterni. Hai vantaggio a tutti i tiri salvezza di Intelligenza, Saggezza e Carisma contro gli incantesimi e la magia.",
    },
  ],
  mezzelfo: [
    {
      nome: "Versatilità nelle Abilità",
      descrizione:
        "Unendo lo spirito dell'uomo e dei feerici, acquisisci la competenza naturale in due abilità a tua scelta.",
    },
  ],
  mezzorco: [
    {
      nome: "Tenacia Implacabile",
      descrizione:
        "Quando scendi a 0 punti ferita ma non muori sul colpo, puoi invece scegliere di rimanere a 1 punto ferita. Non puoi riutilizzare questa capacità finché non completi un riposo lungo.",
    },
    {
      nome: "Attacchi Selvaggi",
      descrizione:
        "Quando metti a segno un colpo critico con un attacco con arma da mischia, puoi aggiungere un dado di danno dell'arma in più al danno totale.",
    },
  ],
  tiefling: [
    {
      nome: "Eredità Infernale",
      descrizione:
        "Conosci il trucchetto Taumaturgia. Possiedi inoltre una resistenza innata ai danni da fuoco dovuto alla tua discendenza infernale.",
    },
  ],
};

const getDynamicClassFeature = (rawClass: string, level: number): { nome: string; descrizione: string }[] => {
  const c = rawClass.toLowerCase().trim();
  const list: { nome: string; descrizione: string }[] = [];

  if ([4, 8, 12, 16, 19].includes(level)) {
    list.push({
      nome: "Aumento dei Punteggi di Caratteristica",
      descrizione: "Puoi aumentare di 2 un punteggio di caratteristica a tua scelta, oppure puoi aumentare di 1 due punteggi di caratteristica a tua scelta, o in alternativa scegliere un Talento.",
    });
  }

  if (c === "guerriero") {
    if (level === 5) {
      list.push({
        nome: "Attacco Extra",
        descrizione: "Puoi attaccare due volte, anziché una, ogni volta che esegui l'azione di Attacco nel tuo turno.",
      });
    } else if (level === 6) {
      list.push({
        nome: "Aumento dei Punteggi di Caratteristica (Guerriero)",
        descrizione: "Grazie alla flessibilità e disciplina dei tuoi allenamenti, ottieni un incremento di caratteristica o un talento aggiuntivo.",
      });
    } else if (level === 7) {
      list.push({
        nome: "Miglioramento dell'Archetipo Marziale",
        descrizione: "Sblocchi nuove doti speciali o vantaggi specifici associati alla tua specializzazione marziale.",
      });
    } else if (level === 9) {
      list.push({
        nome: "Indomito",
        descrizione: "Puoi ripetere un tiro salvezza fallito. Se lo fai, devi usare il nuovo risultato. Si ricarica con un riposo lungo.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Miglioramento dell'Archetipo Marziale",
        descrizione: "La tua accademia o il tuo stile personale svela un nuovo segreto di battaglia dell'Archetipo.",
      });
    } else if (level > 10) {
      list.push({
        nome: `Privilegio del Guerriero (Livello ${level})`,
        descrizione: "La tua immensa maestria marziale ti rende una forza della natura sul campo di battaglia, aumentando vitalità e precisione.",
      });
    }
  } else if (c === "barbaro") {
    if (level === 5) {
      list.push({
        nome: "Attacco Extra",
        descrizione: "Puoi attaccare due volte, anziché una, ogni volta che esegui l'azione di Attacco nel tuo turno.",
      }, {
        nome: "Movimento Veloce",
        descrizione: "La tua velocità di movimento aumenta di 3 metri finché non indossi un'armatura pesante.",
      });
    } else if (level === 6) {
      list.push({
        nome: "Miglioramento del Cammino Primordiale",
        descrizione: "La tua rabbia si colora dei tratti spirituali del tuo cammino ancestrale o totemico.",
      });
    } else if (level === 7) {
      list.push({
        nome: "Istinto Selvaggio",
        descrizione: "La tua prontezza ti dà vantaggio ai tiri di Iniziativa. Inoltre, se vieni sorpreso, puoi agire normalmente se entri in Ira.",
      });
    } else if (level === 9) {
      list.push({
        nome: "Critico Brutale (1 dardo)",
        descrizione: "Puoi aggiungere un dado di danno dell'arma in più quando determini i danni aggiuntivi di un colpo critico in mischia.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Presenza Intimidatoria",
        descrizione: "Puoi usare la tua spaventosa determinazione per terrorizzare fisicamente un avversario visibile entro 9 metri.",
      });
    } else if (level > 10) {
      list.push({
        nome: `Privilegio del Barbaro (Livello ${level})`,
        descrizione: "La tua tempra indistruttibile cresce ad ogni battaglia. Ottieni maggiore resistenza e furia selvaggia prolungata.",
      });
    }
  } else if (c === "ladro") {
    if (level === 5) {
      list.push({
        nome: "Schivata Prodigiosa",
        descrizione: "Quando sei colpito da un attacco di cui vedi l'attaccante, puoi dimezzare i danni con la tua reazione.",
      }, {
        nome: "Attacco Furtivo Potenziato",
        descrizione: "I tuoi danni bonus dell'Attacco Furtivo aumentano a 3d6 complessivi.",
      });
    } else if (level === 6) {
      list.push({
        nome: "Maestria Aggiuntiva",
        descrizione: "Scegli altre due competenze in abilità o strumenti. Il tuo bonus di competenza per quelle prove viene raddoppiato.",
      });
    } else if (level === 7) {
      list.push({
        nome: "Evasione",
        descrizione: "Quando sei soggetto a un effetto d'area che ti permette di fare un tiro salvezza su Destrezza per dimezzare il danno, se lo superi non subisci alcun danno, e solo metà se fallisci.",
      });
    } else if (level === 9) {
      list.push({
        nome: "Miglioramento dell'Archetipo",
        descrizione: "Le tue subdole astuzie e doti collegate al tuo percorso criminale o investigativo raggiungono vette superiori.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Incrollabile Flessibilità (ASI Bonus)",
        descrizione: "Il tuo intelletto acuto ti garantisce un incremento dei punteggi di caratteristica o un talento extra.",
      });
    } else if (level > 10) {
      list.push({
        nome: `Privilegio del Ladro (Livello ${level})`,
        descrizione: "Non lasci scampo nelle ombre. La tua capacità di eludere trappole e infliggere colpi letali aumenta.",
      });
    }
  } else if (c === "bardo") {
    if (level === 5) {
      list.push({
        nome: "Ispirazione Fontane",
        descrizione: "I tuoi dadi di Ispirazione Bardica diventano d8 e recuperi tutti gli usi spesi completando un riposo breve o lungo.",
      });
    } else if (level === 6) {
      list.push({
        nome: "Controcanto",
        descrizione: "Puoi usare la tua musica o parole di potere per contrastare effetti di charme o spavento che influenzano i tuoi compagni.",
      }, {
        nome: "Miglioramento del Collegio Bardico",
        descrizione: "Ottieni i segreti teorici ed artistici legati alla tua scuola accademica o di strada.",
      });
    } else if (level === 9) {
      list.push({
        nome: "Canto di Riposo (d8)",
        descrizione: "I punti ferita rigenerati dai tuoi storpiati compagni durante un riposo breve aumentano ad un d8.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Segreti Magici",
        descrizione: "Puoi saccheggiare la magia delle altre liste: seleziona due incantesimi da qualsiasi altra classe e impara a lanciare come bardo.",
      }, {
        nome: "Ispirazione Bardica (d10)",
        descrizione: "I tuoi dadi di Ispirazione Bardica diventano d10 complessivi.",
      });
    } else {
      list.push({
        nome: `Arte della Canzone (Livello ${level})`,
        descrizione: "La tua risonanza arcana e il carisma travolgente ti consentono di lanciare canti magici di incredibile fulgore.",
      });
    }
  } else if (c === "chierico") {
    if (level === 5) {
      list.push({
        nome: "Distruggere Non Morti (GS 1/2)",
        descrizione: "Schiacci all'istante i non morti di GS pari o inferiore a 1/2 quando falliscono il tiro contro Scacciare Non Morti.",
      });
    } else if (level === 6) {
      list.push({
        nome: "Incanalare Divinità (2 usi)",
        descrizione: "Puoi ora utilizzare le tue arti sacre del tempio due volte per riposo breve o lungo.",
      }, {
        nome: "Privilegio del Dominio Divino",
        descrizione: "La tua totale devozione sblocca un dono celestiale d'elezione del tuo Dominio Divino.",
      });
    } else if (level === 8) {
      list.push({
        nome: "Colpo Divino / Potenziamento Incantesimi",
        descrizione: "Puoi infondere i tuoi colpi con l'ira magica o radiosa del tuo patrono divino una volta per turno.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Intervento Divino",
        descrizione: "La tua divinità ascolta direttamente la tua supplica. Tira un d100: se è inferiore o pari al tuo livello, il dio compie un miracolo per te.",
      });
    } else {
      list.push({
        nome: `Luce del Tempio (Livello ${level})`,
        descrizione: "I miracoli del cosmo splendono attraverso la tua figura. Punti ferita e preghiere rituali sono amplificate.",
      });
    }
  } else if (c === "mago") {
    if (level === 5) {
      list.push({
        nome: "Incantesimi di 3° Livello",
        descrizione: "Il tuo grimorio contiene ora le formule sbalorditive di 3° livello (Palla di Fuoco, Velocità).",
      });
    } else if (level === 6) {
      list.push({
        nome: "Privilegio della Tradizione Arcana",
        descrizione: "La tua scuola di magia ti conferisce un beneficio di specializzazione scolastica dell'accademia.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Miglioramento della Tradizione",
        descrizione: "L'accademia ti garantisce la suprema comprensione pratica o difensiva legata alla tua scuola di magia.",
      });
    } else {
      list.push({
        nome: `Trama Superiore (Livello ${level})`,
        descrizione: "I misteri cosmici svelano formule e barriere di incredibile rilievo. Ottieni maggiore riserva magica e potere d'impatto.",
      });
    }
  } else {
    if (level === 5) {
      list.push({
        nome: "Attacco Extra / Potere Arcano",
        descrizione: "La tua classe sblocca una maggiore efficienza di combattimento permettendoti di attaccare due volte, o incantesimi di 3° livello.",
      });
    } else if (level === 6) {
      list.push({
        nome: "Dono di percorso d'Infiltrazione",
        descrizione: "La tua specializzazione cresce consentendoti bonus unici legati alle tue arti di classe.",
      });
    } else if (level === 7) {
      list.push({
        nome: "Evasione o Doti Difensive",
        descrizione: "Impari l'arte di eludere colpi ad area o di stabilire una formidabile barriera magica con la mente.",
      });
    } else if (level === 9) {
      list.push({
        nome: "Resistenza d'Iniziativa",
        descrizione: "La tua mente accorta anticipa le minacce di combattimento e riduce lo stress e le ferite fisiche.",
      });
    } else if (level === 10) {
      list.push({
        nome: "Consacrazione di Classe",
        descrizione: "Incoroni la tua classe con i poteri supremi della prima metà del tuo percorso di avventuriero.",
      });
    } else {
      list.push({
        nome: `Privilegio di Livello Elevato (Livello ${level})`,
        descrizione: "La progressione del tuo eroe matura fisionomia e armonia di combattimento, permettendo prestazioni sbalorditive.",
      });
    }
  }

  return list;
};

const STATIC_CLASS_PRIVILEGES: Record<
  string,
  Record<number, { nome: string; descrizione: string }[]>
> = {
  barbaro: {
    1: [
      {
        nome: "Ira Barbarica",
        descrizione:
          "Nel tuo turno, puoi entrare in Ira come azione bonus. Ottieni vantaggio alle prove di Forza, bonus ai danni da mischia e resistenza ai danni contundenti, perforanti e taglienti.",
      },
      {
        nome: "Difesa Senza Armatura",
        descrizione:
          "Finché non indossi alcuna armatura, la tua Classe Armatura è pari a 10 + modificatore di Destrezza + modificatore di Costituzione.",
      },
    ],
    2: [
      {
        nome: "Attacco Irruente",
        descrizione:
          "Puoi decidere di attaccare in modo irruente. Ottieni vantaggio ai tiri per colpire con armi da mischia basati su Forza in questo turno, ma anche i tiri per colpire contro di te hanno vantaggio fino al tuo prossimo turno.",
      },
    ],
    3: [
      {
        nome: "Cammino Primordiale",
        descrizione:
          "Scegli il tuo archetipo o cammino (es. Cammino del Berserker). Ti garantisce nuovi benefici speciali.",
      },
    ],
  },
  bardo: {
    1: [
      {
        nome: "Ispirazione Bardica",
        descrizione:
          "Con una canzone o una parola solenne, puoi ispirare un alleato entro 18 metri. Egli ottiene un dado di Ispirazione (d6) da aggiungere a un tiro per colpire, prova o tiro salvezza.",
      },
    ],
    2: [
      {
        nome: "Tuttofare",
        descrizione:
          "Puoi aggiungere metà del tuo bonus di competenza (arrotondato per difetto) a qualsiasi prova di caratteristica in cui non sei già competente.",
      },
    ],
    3: [
      {
        nome: "Collegio Bardico",
        descrizione:
          "Scegli l'indirizzo delle tue abilità (es. Collegio del Sapere) per sbloccare l'uso di nuovi poteri e canti di battaglia.",
      },
    ],
  },
  chierico: {
    1: [
      {
        nome: "Dominio Divino",
        descrizione:
          "Scegli un dominio divino legato alla tua divinità patrona (es. Dominio della Vita). Ottieni incantesimi di dominio speciale e privilegi speciali fin dal livello 1.",
      },
    ],
    2: [
      {
        nome: "Incanalare Divinità",
        descrizione:
          "Ottieni la capacità di incanalare energia divina direttamente dal tuo dio per alimentar effetti speciali, come Scacciare Non Morti.",
      },
    ],
    3: [
      {
        nome: "Preghiere Rinforzate",
        descrizione:
          "I tuoi poteri clericali e slot di incantesimo di 2° livello si sbloccano, potenziando le tue arti di cura o di punizione.",
      },
    ],
  },
  druido: {
    1: [
      {
        nome: "Druidico",
        descrizione:
          "Conosci l'antico gergo segreto dei druidi. Puoi nascondere messaggi nell'ambiente circostante comprensibili solo a chi conosce questo linguaggio.",
      },
    ],
    2: [
      {
        nome: "Forma Selvatica",
        descrizione:
          "Puoi usare un'azione per assumere magicamente la forma di una bestia che hai visto in precedenza. Puoi farlo due volte per riposo breve o lungo.",
      },
    ],
    3: [
      {
        nome: "Circolo Druidico",
        descrizione:
          "Scegli la tua devozione naturale (es. Circolo della Luna). Determina la potenza delle forme selvatiche o degli incantesimi naturali.",
      },
    ],
  },
  guerriero: {
    1: [
      {
        nome: "Stile di Combattimento",
        descrizione:
          "Scegli uno stile di combattimento come tua specialità (es. Duellare, Difesa, Tiro, Arma a due mani) per ottenere bonus permanenti.",
      },
      {
        nome: "Recuperare Energie",
        descrizione:
          "Come azione bonus nel tuo turno, puoi recuperare punti ferita pari a 1d10 + il tuo livello di guerriero. Puoi usarlo una volta per riposo breve.",
      },
    ],
    2: [
      {
        nome: "Azione Impetuosa",
        descrizione:
          "Puoi spingerti oltre i tuoi normali limiti del turno. Ottieni un'azione aggiuntiva nel tuo turno. Si ricarica con un riposo breve o lungo.",
      },
    ],
    3: [
      {
        nome: "Archetipo Marziale",
        descrizione:
          "Scegli la tua specializzazione marziale (es. Campione, Maestro di Battaglia, Cavaliere Mistico) per sbloccare tecniche marziali devastanti.",
      },
    ],
  },
  ladro: {
    1: [
      {
        nome: "Attacco Furtivo",
        descrizione:
          "Una volta per turno, infliggi 1d6 danni extra ad una creatura colpita se attacchi con vantaggio o se hai un alleato vicino ad essa.",
      },
      {
        nome: "Maestria",
        descrizione:
          "Scegli due competenze in abilità o strumenti. Il tuo bonus di competenza per quelle prove viene raddoppiato.",
      },
    ],
    2: [
      {
        nome: "Azione Scaltra",
        descrizione:
          "Puoi compiere un'azione bonus in ogni tuo turno per effettuare Scatto, Disimpegno o Nascondersi.",
      },
    ],
    3: [
      {
        nome: "Archetipo Ladresco",
        descrizione:
          "Scegli una specializzazione criminale (es. Furfante, Assassino) per sbloccare trucchi o tecniche letali.",
      },
    ],
  },
  mago: {
    1: [
      {
        nome: "Recupero Arcano",
        descrizione:
          "Una volta al giorno durante un riposo breve, puoi recuperare slot incantesimo spesi di livello totale inferiore o pari alla metà del tuo livello.",
      },
    ],
    2: [
      {
        nome: "Tradizione Arcana",
        descrizione:
          "Scegli la tua scuola di specializzazione accademica (es. Evocazione, Abiurazione, Illusione) riducendo i costi di apprendimento delle relative formule.",
      },
    ],
    3: [
      {
        nome: "Scrittura di Formule",
        descrizione:
          "I tuoi flussi magici aumentano di intensità sbloccando la manipolazione di trame più complesse e di 2° livello.",
      },
    ],
  },
  monaco: {
    1: [
      {
        nome: "Arti Marziali",
        descrizione:
          "Puoi usare la Destrezza al posto della Forza per colpi disarmati ed armi da monaco. Puoi sferrare un attacco disarmato bonus se attacchi.",
      },
      {
        nome: "Difesa Senza Armatura",
        descrizione:
          "Se non indossi armature e scudi, la tua CA aggiunge anche il tuo modificatore di Saggezza.",
      },
    ],
    2: [
      {
        nome: "Energia del Ki",
        descrizione:
          "Ottieni l'accesso a punti Ki che alimentano mosse spettacolari (es. Raffica di Colpi, Difesa Paziente, Passo del Vento).",
      },
    ],
    3: [
      {
        nome: "Tradizione Monastica",
        descrizione:
          "Intraprendi un cammino spirituale o fisico (es. Via della Mano Aperta) sbloccando abilità ki dedicate.",
      },
    ],
  },
  paladino: {
    1: [
      {
        nome: "Sensi Divini",
        descrizione:
          "Rilevi all'istante la presenza e la posizione di celestiali, immondi o non morti presenti entro 18 metri da te.",
      },
      {
        nome: "Imposizione delle Mani",
        descrizione:
          "Puoi curare le ferite degli alleati toccandoli. Possiedi una riserva di guarigione pari a 5 volte il tuo livello da paladino.",
      },
    ],
    2: [
      {
        nome: "Punizione Divina",
        descrizione:
          "Quando colpisci una creatura con un attacco con arma da mischia, puoi consumare uno slot incantesimo per infliggere danni radianti extra.",
      },
    ],
    3: [
      {
        nome: "Giuramento Sacro",
        descrizione:
          "Prendi un giuramento solenne (es. Giuramento di Devozione) che lancia la tua crociata per la giustizia e ti dona poteri incrollabili.",
      },
    ],
  },
  ranger: {
    1: [
      {
        nome: "Esploratore Naturale",
        descrizione:
          "Hai una profonda conoscenza di uno specifico tipo di territorio naturale. Diventi letale nel tracciamento e nell'orientamento al suo interno.",
      },
      {
        nome: "Nemico Prescelto",
        descrizione:
          "Ottieni vantaggi cruciali per tracciare e ricordare dati sensibili relativi ad una razza nemica scelta d'elezione.",
      },
    ],
    2: [
      {
        nome: "Stile di Combattimento",
        descrizione:
          "Seleziona una specialità di tiro o difesa per ottimizzare i tuoi assalti furtivi o corpo a corpo.",
      },
    ],
    3: [
      {
        nome: "Archetipo da Ranger",
        descrizione:
          "Scegli una specializzazione di caccia (es. Cacciatore) per potenziare la tua efficacia sul campo di battaglia.",
      },
    ],
  },
  stregone: {
    1: [
      {
        nome: "Origine Stregonesca",
        descrizione:
          "La tua magia sgorga dal sangue. Scegli la tua origine (es. Stirpe Draconica) che ti dona abilità e resistenze fin dal 1° livello.",
      },
    ],
    2: [
      {
        nome: "Sorgente di Magia",
        descrizione:
          "Ottieni Punti Stregoneria che puoi convertire in slot incantesimo aggiuntivi, o viceversa, per adattare le tue cariche celate.",
      },
    ],
    3: [
      {
        nome: "Metamagia",
        descrizione:
          "Impara a piegare e alterare la struttura stessa dei tuoi incantesimi (es. Raddoppiato, Rapido, Celato).",
      },
    ],
  },
  warlock: {
    1: [
      {
        nome: "Patrono Ultraterreno",
        descrizione:
          "Stringi un patto solenne con una entità di potere immenso che ti sblocca incantesimi esclusivi e favori speciali.",
      },
      {
        nome: "Magia del Patto",
        descrizione:
          "I tuoi slot incantesimo hanno tutti il medesimo livello (il massimo consentito) e si ricaricano interamente completando un riposo breve.",
      },
    ],
    2: [
      {
        nome: "Suppliche Occulte",
        descrizione:
          "Ottieni due suppliche sussurrate dal tuo patrono (es. Vista del Diavolo, Deflagrazione Agonizzante) che ti conferiscono trucchi magici permanenti.",
      },
    ],
    3: [
      {
        nome: "Dono del Patto",
        descrizione:
          "Il tuo patrono ti concede un cimelio speciale del patto: Catena (famiglio avanzato), Lama (arma magica), o Tomo (incantesimi aggiuntivi).",
      },
    ],
  },
};


const MarqueeText = ({ children }: { children: React.ReactNode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current && textRef.current) {
        setIsOverflowing(textRef.current.scrollWidth > containerRef.current.clientWidth);
      }
    };
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    let observer;
    if (window.ResizeObserver && containerRef.current) {
      observer = new ResizeObserver(checkOverflow);
      observer.observe(containerRef.current);
    }
    return () => {
      window.removeEventListener('resize', checkOverflow);
      if (observer) observer.disconnect();
    };
  }, [children]);

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden mx-1 relative flex items-center justify-center" style={{ maskImage: isOverflowing ? 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' : 'none', WebkitMaskImage: isOverflowing ? 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' : 'none' }}>
      <div
        className={`whitespace-nowrap flex ${isOverflowing ? "animate-marquee gap-4" : "justify-center"}`}
      >
        <span ref={textRef} className="text-[8.5px] font-black uppercase tracking-wider text-white select-none block w-max">
          {children}
        </span>
        {isOverflowing && (
          <span className="text-[8.5px] font-black uppercase tracking-wider text-white select-none block w-max">
            {children}
          </span>
        )}
      </div>
    </div>
  );
};

export const getMaxRageSlots = (character: any) => {
  const barbarianClass = character?.classes?.find((c: any) => {
    const name = (c.name || "").toLowerCase().trim();
    return name === "barbaro" || name.includes("barbarian");
  });
  const level = barbarianClass ? (barbarianClass.level || 1) : (character?.level || 1);
  if (level >= 20) return 99; // Unlimited
  if (level >= 17) return 6;
  if (level >= 12) return 5;
  if (level >= 6) return 4;
  if (level >= 3) return 3;
  return 2;
};

const CharacterSheetView: React.FC<CharacterSheetProps> = ({
  traits,
  selections,
  equipment,
  experiences,
  onBack,
  initialData,
  slotIndex,
}) => {
  const [showEchoAttackModal, setShowEchoAttackModal] = useState<boolean>(false);
  const [showManifestareEcoBlockedModal, setShowManifestareEcoBlockedModal] = useState<boolean>(false);
  const [confirmChoiceDialog, setConfirmChoiceDialog] = useState<{
    choiceKey: string;
    newOptionId: string;
    title: string;
  } | null>(null);
  const [viewingEcho, setViewingEcho] = useState<boolean>(false);
  const [selectedEcho, setSelectedEcho] = useState<number | "main" | null>(null);
  const [char, setChar] = useState<any>(() => {
    if (initialData) {
      // Assicura che campi nuovi o annidati esistano nell'oggetto caricato per evitare crash
      return {
        ...initialData,
        army_of_shadow_used: initialData.army_of_shadow_used || false,
        manifestare_eco_active: initialData.manifestare_eco_active || false,
        main_echo: initialData.main_echo || { title: "Eco", counter: 1, dead: false },
        echo_ac: initialData.echo_ac || 10,
        echo_details: initialData.echo_details || {
          characteristics: { title: "Caratteristiche", description: "" },
          ac: { title: "Classe Armatura", description: "" },
          skills: { title: "Abilità", description: "" },
          resistances: { title: "Resistenze", description: "" },
          immunities: { title: "Immunità", description: "" },
          senses: { title: "Sensi", description: "" },
          weaknesses: { title: "Debolezze", description: "" },
          shadow_stealth: { title: "Furtività d’Ombra", description: "" },
          shadow_attack: { title: "Attacco d’Ombra", description: "" }
        },
        selections: initialData.selections || {},
        shopItems: initialData.shopItems || [],
        companions: initialData.companions || [],
        npcs: initialData.npcs || [],
        level: initialData.level || 1,
        inventory: initialData.inventory || "",
        classes: initialData.classes || [],
        weapons: initialData.weapons || [],
        weaponModes: initialData.weaponModes || {},
        experiences: initialData.experiences || [],
        traits: initialData.traits || {
          agility: 0,
          strength: 0,
          finesse: 0,
          instinct: 0,
          presence: 0,
          knowledge: 0,
        },
        hp: initialData.hp || { current: 0, max: 6 },
        stress: initialData.stress || { current: 0, max: 6 },
        hope: initialData.hope || {
          current: 2,
          max: 6,
          specialAbility: { text: "", cost: 1 },
        },
        armorSlots: initialData.armorSlots || { current: 0, max: 0 },
        thresholds: initialData.thresholds || {
          minor: 1,
          major: 5,
          severe: 10,
        },
        proficiency: initialData.proficiency || { current: 1, max: 6 },
        activeArmor: initialData.activeArmor || {
          name: "Nessuna",
          baseScore: 0,
          baseThresholds: "5 / 10 / 15",
          feature: "",
          statImpact: null,
          originalCard: null,
        },
        activeDeckKeys:
          initialData.activeDeckKeys ||
          Object.keys(initialData.selections || {})
            .filter((k) => initialData.selections[k])
            .slice(0, 5),
      };
    }

    const mappedWeapons: SheetWeapon[] = [];

    if (equipment.primary) {
      const w = mapCardToWeapon(equipment.primary, "primary");
      if (w) mappedWeapons.push(w);
    }
    if (equipment.secondary) {
      const w = mapCardToWeapon(equipment.secondary, "secondary");
      if (w) mappedWeapons.push(w);
    }
    if (equipment.ranged) {
      const isHandCrossbow = (equipment.ranged.name || "")
        .toLowerCase()
        .includes("balestra a mano");
      const hasPrimary = !!equipment.primary;
      const isPrimaryTwoHanded =
        hasPrimary &&
        ((equipment.primary.grip || "").toLowerCase().includes("due mani") ||
          (equipment.primary.equipmentStats?.properties || []).some(
            (p: string) => p.toLowerCase().includes("due mani"),
          ));

      let initialSlot: "primary" | "secondary" | "ranged" | "none" = "ranged";
      if (!isHandCrossbow) {
        initialSlot = "ranged";
      } else {
        if (!hasPrimary) {
          initialSlot = "primary";
        } else if (!isPrimaryTwoHanded && !equipment.secondary) {
          initialSlot = "secondary";
        } else {
          initialSlot = "none";
        }
      }
      const w = mapCardToWeapon(equipment.ranged, initialSlot);
      if (w) mappedWeapons.push(w);
    }

    const mappedTraits: any = {};
    Object.keys(traits).forEach((k) => {
      mappedTraits[TRAIT_MAP[k] || "agility"] = traits[k];
    });

    return {
      name: "Nuovo Eroe",
      selections: selections || {},
      heritage: selections[0]?.name || "",
      community: selections[1]?.name || "",
      classes: [
        {
          name: selections[2]?.name || "Classe",
          subclass: selections[3]?.name || "",
          level: 1,
        },
      ],
      traits: mappedTraits,
      experiences: [
        { text: experiences.exp1, mod: 2, cost: 1 },
        { text: experiences.exp2, mod: 2, cost: 1 },
        { text: "", mod: 0, cost: 1 },
        { text: "", mod: 0, cost: 1 },
        { text: "", mod: 0, cost: 1 },
      ],
      weapons: mappedWeapons,
      weaponModes: {},
      activeArmor: {
        name: equipment.armor?.name || "Nessuna",
        baseScore: equipment.armor?.equipmentStats?.armorScore || 0,
        baseThresholds:
          equipment.armor?.equipmentStats?.thresholdString || "5 / 10 / 15",
        feature: equipment.armor?.equipmentStats?.featureDescription || "",
        statImpact: equipment.armor?.equipmentStats?.statImpact,
        originalCard: equipment.armor || null,
      },
      hp: { current: 0, max: 6 },
      stress: { current: 0, max: 6 },
      hope: {
        current: 2,
        max: 6,
        specialAbility: {
          text: selections[2]?.hopeFeature
            ? `${selections[2].hopeFeature.name}: ${selections[2].hopeFeature.description}`
            : "",
          cost: selections[2]?.hopeFeature?.cost || 1,
        },
      },
      armorSlots: {
        current: 0,
        max: equipment.armor?.equipmentStats?.armorScore || 0,
      },
      thresholds: {
        minor: 1,
        major: equipment.armor?.equipmentStats?.thresholdMajor || 5,
        severe: equipment.armor?.equipmentStats?.thresholdSevere || 10,
      },
      evasion: 10 + (mappedTraits["agility"] || 0),
      proficiency: { current: 1, max: 6 },
      level: 1,
      inventory: equipment.flavorItem
        ? `${equipment.flavorItem.name}\n${equipment.flavorItem.description}`
        : "",
      charImg: null,
      companions: [],
      npcs: [],
      shopItems: [],
      activeDeckKeys: Object.keys(selections || {})
        .filter((k) => selections[k])
        .slice(0, 5),
    };
  });

  const handleToggleWeaponMode = (weaponId: string) => {
    setChar((prev: any) => {
      const currentMode = prev.weaponModes?.[weaponId] || false;
      const willBeTwoHanded = !currentMode;

      // Find the weapon being toggled
      const toggledWeapon = (prev.weapons || []).find(
        (w: any) => w.id === weaponId,
      );
      let updatedWeapons = (prev.weapons || []).map((w: any) => ({ ...w }));
      let currentBroken = prev.armorSlots?.current || 0;

      if (toggledWeapon && willBeTwoHanded) {
        // Find which slot the toggled weapon is currently in
        const currentSlot = toggledWeapon.activeSlot;

        if (currentSlot === "primary" || currentSlot === "secondary") {
          const oppositeSlot =
            currentSlot === "primary" ? "secondary" : "primary";

          // Deactivate the opposite slot
          updatedWeapons = updatedWeapons.map((w: any) => {
            if (w.activeSlot === oppositeSlot) {
              if (oppositeSlot === "secondary") {
                const wMax = getItemArmorSlots(w);
                const brokenToSave = Math.min(currentBroken, wMax);
                currentBroken = Math.max(0, currentBroken - brokenToSave);
              }
              return { ...w, activeSlot: "none" };
            }
            return w;
          });
        }
      }

      return {
        ...prev,
        armorSlots: { ...prev.armorSlots, current: currentBroken },
        weapons: updatedWeapons,
        weaponModes: {
          ...(prev.weaponModes || {}),
          [weaponId]: willBeTwoHanded,
        },
      };
    });
  };

  const handleSetWeaponTrait = (weaponId: string, traitName: string) => {
    setChar((prev: any) => ({
      ...prev,
      weaponTraits: {
        ...(prev.weaponTraits || {}),
        [weaponId]: traitName,
      },
    }));
  };

  const handleSetWeaponAmmo = (weaponId: string, ammoCount: number) => {
    setChar((prev: any) => ({
      ...prev,
      weaponAmmo: {
        ...(prev.weaponAmmo || {}),
        [weaponId]: ammoCount,
      },
    }));
  };

  const [isEditMode, setIsEditMode] = useState(!initialData);
  const [levelModalState, setLevelModalState] = useState<'up' | 'down' | null>(null);
  const [expandedTraitId, setExpandedTraitId] = useState<string | null>(null);
  const [rightColumnSearch, setRightColumnSearch] = useState("");
  const [showFiltersDropdown, setShowFiltersDropdown] = useState(false);
  const [selectedColumnFilters, setSelectedColumnFilters] = useState<string[]>(
    [],
  );
  const [fetchedRaceData, setFetchedRaceData] = useState<any>(null);
  const [fetchedClassData, setFetchedClassData] = useState<Record<string, any>>({});
  const [fetchedFightingStyles, setFetchedFightingStyles] = useState<any[]>([]);
  const [isFetchingDnd, setIsFetchingDnd] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const fetchDndData = async () => {
      const race = char.heritage || "Umano";
      const classesToFetch = char.classes?.map((c: any) => c.name || "Guerriero") || ["Guerriero"];
      const uniqueClasses = Array.from(new Set(classesToFetch)) as string[];

      setIsFetchingDnd(true);
try {
        const raceFile = getRaceFilename(race);
        const raceUrl = `https://raw.githubusercontent.com/S-Zanardo/D-D/main/Origine/${raceFile}`;

        const fetchPromises = [fetch(raceUrl).catch(() => null)];
        fetchPromises.push(fetch('https://raw.githubusercontent.com/S-Zanardo/D-D/main/Talenti/Stili_di_Combattimento').catch(() => null));
        uniqueClasses.forEach((c: string) => {
          const classFile = getClassFilename(c);
          const cb = "?t=" + Date.now();
          fetchPromises.push(fetch(`https://raw.githubusercontent.com/S-Zanardo/D-D/main/Classe/${classFile}${cb}`).catch(() => null));
        });
        
        // Also fetch subclasses if needed
        console.log("Fetching subclass for", char.classes);
        const subclassFetchPromises: Promise<any>[] = [];
        const subclassInfos: { className: string; subclass: string; index: number }[] = [];
        (char.classes || []).forEach((c: any) => {
          if (c.name === "Barbaro" && c.subclass) {
             const url = `https://raw.githubusercontent.com/S-Zanardo/D-D/main/Cammino_Barbaro/${encodeURIComponent(c.subclass)}?t=` + Date.now();
             subclassFetchPromises.push(fetch(url).catch(() => null));
             subclassInfos.push({ className: c.name, subclass: c.subclass, index: subclassFetchPromises.length - 1 });
          }
          if (c.name === "Guerriero" && c.subclass) {
             let fileName = c.subclass;
             if (c.subclass === "Cavaliere dell'Eco") fileName = "Echo Knight";
             const url = `https://raw.githubusercontent.com/S-Zanardo/D-D/main/Archetipo_Marziale/${encodeURIComponent(fileName)}?t=` + Date.now();
             subclassFetchPromises.push(fetch(url).catch(() => null));
             subclassInfos.push({ className: c.name, subclass: c.subclass, index: subclassFetchPromises.length - 1 });
          }
        });

        const responses = await Promise.all(fetchPromises);
        const subclassResponses = await Promise.all(subclassFetchPromises);

        const raceRes = responses[0];
        let raceJson = null;
        if (raceRes && raceRes.ok) {
          raceJson = await raceRes.json().catch(() => null);
        }

        const fsRes = responses[1];
        let parsedFightingStyles = [];
        if (fsRes && fsRes.ok) {
            try {
                const fsData = await fsRes.json();
                parsedFightingStyles = fsData.options || [];
            } catch (e) {
                console.error("Failed to parse fighting styles", e);
            }
        }
        
        const classJsons: Record<string, any> = {};
        for (let i = 0; i < uniqueClasses.length; i++) {
          const res = responses[i + 2];
          if (res && res.ok) {
            classJsons[uniqueClasses[i]] = await res.json().catch(() => null);
          }
        }
        

        // Inject subclass data into classJsons
        for (let i = 0; i < subclassResponses.length; i++) {
           const res = subclassResponses[i];
           if (res && res.ok) {
             const subJson = await res.json().catch(() => null);
             if (subJson) {
                const info = subclassInfos[i];
                if (!classJsons[info.className]) classJsons[info.className] = {};
                if (!classJsons[info.className].archetipi) classJsons[info.className].archetipi = [];
                console.log("Found subclass!", subJson.name);
                // Push it so it can be found by name matching
                classJsons[info.className].archetipi.push(subJson);
             }
           }
        }
        // OVERRIDE FOR CERCATORE DI SPIRITI
        Object.values(classJsons).forEach((cls) => {
          if (cls?.archetipi) {
            cls.archetipi.forEach((arch) => {
              if (arch.progression) {
                arch.progression.forEach((prog) => {
                  if (prog.features_unlocked) {
                    prog.features_unlocked.forEach((feat) => {
                      if (feat.id === "DD_FEAT_BARBARO_CERCATORE_DI_SPIRITI") {
                        console.log("OVERRIDING CERCATORE DI SPIRITI!!!"); feat.description = "La tua sintonizzazione con la natura ti permette di entrare in comunione con essa. Acquisisci la capacità di lanciare gli incantesimi Percezione delle bestie e Parlare con gli Animali, ma solo come rituali.\n\n<br/><strong class=\"text-[9.5px] sm:text-[10px] uppercase tracking-widest text-white font-black font-sans border-b border-white/10 pb-1 block mb-1 select-none\">Percezione delle bestie</strong>Tempo di lancio: 10 minuti (rituale)\nPortata: contatto\nDurata: concentrazione fino a 1 ora\nDescrizione: Percepisci la presenza di costrutti, celestiali, elementali, folletti, demoni, diavoli o non morti entro 9 metri da te, purché non si trovino dietro una copertura totale. Conosci la posizione di ogni creatura di quel tipo ma non la sua identità specifica.\n\n<br/><strong class=\"text-[9.5px] sm:text-[10px] uppercase tracking-widest text-white font-black font-sans border-b border-white/10 pb-1 block mb-1 select-none\">Parlare con gli Animali</strong>Tempo di lancio: 10 minuti (rituale)\nPortata: incantatore\nDurata: 10 minuti\nDescrizione: Acquisisci la capacità di comprendere e comunicare verbalmente con le bestie per la durata dell'incantesimo. Le conoscenze e la consapevolezza di molte bestie sono limitate dal loro ingegno, ma possono darti informazioni sui luoghi vicini e sui mostri della zona.";
                      }
                    });
                  }
                });
              }
            });
          }
        });

        if (active) {
          setFetchedRaceData(raceJson);
          setFetchedClassData(classJsons);
        setFetchedFightingStyles(parsedFightingStyles);
        }
      } catch (err) {
        console.error("Errore fetch D&D API:", err);
        console.log("Error details:", err);
      } finally {
        if (active) {
          setIsFetchingDnd(false);
        }
      }
    };

    fetchDndData();
    return () => {
      active = false;
    };
  }, [char.heritage, char.classes]);

  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const observerRef = useRef<ResizeObserver | null>(null);
  const imgCallbackRef = useCallback((node: HTMLImageElement | null) => {
    if (observerRef.current) observerRef.current.disconnect();
    if (node) {
      observerRef.current = new ResizeObserver(() => {
        setImgSize({ width: node.offsetWidth, height: node.offsetHeight });
      });
      observerRef.current.observe(node);
    }
  }, []);
  const [diceModal, setDiceModal] = useState<any>({
    open: false,
    trait: "",
    mod: 0,
  });
  const [showD4Modal, setShowD4Modal] = useState(false);
  const [originalTraits, setOriginalTraits] = useState<any>(null);

  const [isExpOpen, setIsExpOpen] = useState(false);
  const [isPrivOpen, setIsPrivOpen] = useState(false);
  const [isStorageOpen, setIsStorageOpen] = useState(false);
  const [isEquippedOpen, setIsEquippedOpen] = useState(false);
  const [isOpenActiveArmor, setIsOpenActiveArmor] = useState(false);
  const [isCompanionsOpen, setIsCompanionsOpen] = useState(false);
  const [isWideScreen, setIsWideScreen] = useState(window.innerWidth >= 768);
  useEffect(() => {
    const handleResize = () => setIsWideScreen(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const [activeTab, setActiveTab] = useState<
    "profile" | "sheet" | "combat" | "inventory" | "shop" | "npcs" | "sessions"
  >("profile");
  const [selectedCarouselCard, setSelectedCarouselCard] =
    useState<CardData | null>(null);
  const [selectedCarouselFeature, setSelectedCarouselFeature] =
    useState<any>(null);
  const [inventorySearchQuery, setInventorySearchQuery] = useState("");
  const [inventoryShowFilters, setInventoryShowFilters] = useState(false);
  const [inventorySelectedCategories, setInventorySelectedCategories] =
    useState<string[]>([]);
  const [inventorySelectedRanks, setInventorySelectedRanks] = useState<
    number[]
  >([]);
  const [openSessionIds, setOpenSessionIds] = useState<string[]>([]);
  const [inlineEditSessionIds, setInlineEditSessionIds] = useState<string[]>(
    [],
  );
  const [inlineEditCompanionIds, setInlineEditCompanionIds] = useState<
    string[]
  >([]);
  const [inlineEditNpcIds, setInlineEditNpcIds] = useState<string[]>([]);
  const [localSubtitles, setLocalSubtitles] = useState<Record<string, string>>(
    {},
  );
  const [tagSuggestion, setTagSuggestion] = useState<{
    type: "session" | "npc";
    query: string;
    startIndex: number;
    endIndex: number;
    onSelect: (replacement: string) => void;
    rect: { top: number; left: number; bottom: number } | null;
  } | null>(null);

  const handleTextareaTagging = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    val: string,
    updateFn: (newVal: string) => void,
  ) => {
    updateFn(val); // always update normally first

    const cursor = e.target.selectionStart;
    const textBefore = val.substring(0, cursor);
    const match = textBefore.match(/([#@])([^#@\n]{0,40})$/);

    let isInsideBag = false;
    if (match) {
      const symbol = match[1];
      const count = (textBefore.match(new RegExp(symbol, "g")) || []).length;
      isInsideBag = count % 2 !== 0;
    }

    if (match && isInsideBag) {
      const targetRect = e.target.getBoundingClientRect();
      const caretCoords = getCaretCoordinates(e.target, cursor);

      const symbolIndex = textBefore.length - match[0].length;

      setTagSuggestion({
        type: match[1] === "@" ? "npc" : "session",
        query: match[2],
        startIndex: symbolIndex,
        endIndex: cursor,
        rect: {
          top: targetRect.top + caretCoords.top,
          left: targetRect.left + caretCoords.left,
          bottom: targetRect.top + caretCoords.top + caretCoords.height,
        },
        onSelect: (replacement: string) => {
          const newVal =
            val.substring(0, symbolIndex) +
            match[1] +
            replacement +
            match[1] +
            " " +
            val.substring(cursor);
          updateFn(newVal);
          setTagSuggestion(null);
        },
      });
    } else {
      setTagSuggestion(null);
    }
  };

  const [sessionSearchQuery, setSessionSearchQuery] = useState("");
  const [sessionShowFilters, setSessionShowFilters] = useState(false);
  const [sessionSelectedSubtitles, setSessionSelectedSubtitles] = useState<
    string[]
  >([]);
  const [lastFocusedSessionTextarea, setLastFocusedSessionTextarea] = useState<{
    sessionId: string;
    index: number;
  } | null>(null);
  const [focusedSessionSubtitleId, setFocusedSessionSubtitleId] = useState<
    string | null
  >(null);

  const [npcSearchQuery, setNpcSearchQuery] = useState("");
  const [npcShowFilters, setNpcShowFilters] = useState(false);
  const [npcSelectedHeritages, setNpcSelectedHeritages] = useState<string[]>(
    [],
  );
  const sessionSubtitleDropdownRef = useRef<HTMLDivElement>(null);
  const deckSectionRef = useRef<HTMLDivElement>(null);
  const companionFileInputRef = useRef<HTMLInputElement>(null);
  const npcFileInputRef = useRef<HTMLInputElement>(null);

  const availableInventoryRanks = useMemo(() => {
    const ranks = new Set<number>();
    (char.shopItems || []).forEach((i: any) => {
      const r = i.raw?.rank || 1;
      ranks.add(Number(r));
    });
    return Array.from(ranks).sort((a, b) => a - b);
  }, [char.shopItems]);

  useEffect(() => {
    if (activeTab !== "profile") {
      setIsCompanionsOpen(false);
    }
  }, [activeTab]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        sessionSubtitleDropdownRef.current &&
        !sessionSubtitleDropdownRef.current.contains(event.target as Node)
      ) {
        setFocusedSessionSubtitleId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const [selectedCompanionId, setSelectedCompanionId] = useState<string | null>(
    null,
  );
  const selectedCompanion = useMemo(
    () =>
      char.companions?.find((c: any) => c.id === selectedCompanionId) || null,
    [char.companions, selectedCompanionId],
  );
  const [companionCarouselIndex, setCompanionCarouselIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<"next" | "prev">("next");
  const [touchStart, setTouchStart] = useState<number | "main" | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | "main" | null>(null);

  useEffect(() => {
    setCompanionCarouselIndex(0);
    setSlideDirection("next");
  }, [selectedCompanionId]);

  const [centeringCompanionId, setCenteringCompanionId] = useState<
    string | null
  >(null);

  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [navigationHistory, setNavigationHistory] = useState<
    { type: "companion" | "npc" | "tab"; id?: string; tabId?: string }[]
  >([]);
  const selectedNpc = useMemo(
    () => char.npcs?.find((c: any) => c.id === selectedNpcId) || null,
    [char.npcs, selectedNpcId],
  );

  const [npcCarouselIndex, setNpcCarouselIndex] = useState(0);
  const [npcSlideDirection, setNpcSlideDirection] = useState<"next" | "prev">(
    "next",
  );
  const [npcTouchStart, setNpcTouchStart] = useState<number | "main" | null>(null);
  const [npcTouchEnd, setNpcTouchEnd] = useState<number | "main" | null>(null);

  useEffect(() => {
    setNpcCarouselIndex(0);
    setNpcSlideDirection("next");
  }, [selectedNpcId]);

  const allChars = useMemo(
    () => [...(char.npcs || []), ...(char.companions || [])],
    [char.npcs, char.companions],
  );

  const relatedNpcs = useMemo(() => {
    if (!selectedNpc) return [];
    const rels: { relative: any; relation: string; type: string }[] = [];

    (selectedNpc.relationships || []).forEach((rel: any) => {
      const target = allChars.find((n: any) => n.id === rel.targetId);
      if (target) {
        rels.push({
          relative: target,
          relation: rel.relation,
          type: (char.npcs || []).some((n: any) => n.id === target.id)
            ? "npc"
            : "companion",
        });
      }
    });

    allChars.forEach((c: any) => {
      if (c.id === selectedNpc.id) return;
      (c.relationships || []).forEach((rel: any) => {
        if (rel.targetId === selectedNpc.id) {
          if (!rels.find((r) => r.relative.id === c.id)) {
            rels.push({
              relative: c,
              relation: getReciprocalRelation(rel.relation, c.gender),
              type: (char.npcs || []).some((n: any) => n.id === c.id)
                ? "npc"
                : "companion",
            });
          }
        }
      });
    });

    return rels;
  }, [selectedNpc, char.npcs, char.companions]);

  const relatedCompanions = useMemo(() => {
    if (!selectedCompanion) return [];
    const rels: { relative: any; relation: string; type: string }[] = [];

    (selectedCompanion.relationships || []).forEach((rel: any) => {
      const target = allChars.find((n: any) => n.id === rel.targetId);
      if (target) {
        rels.push({
          relative: target,
          relation: rel.relation,
          type: (char.npcs || []).some((n: any) => n.id === target.id)
            ? "npc"
            : "companion",
        });
      }
    });

    allChars.forEach((c: any) => {
      if (c.id === selectedCompanion.id) return;
      (c.relationships || []).forEach((rel: any) => {
        if (rel.targetId === selectedCompanion.id) {
          if (!rels.find((r) => r.relative.id === c.id)) {
            rels.push({
              relative: c,
              relation: getReciprocalRelation(rel.relation, c.gender),
              type: (char.npcs || []).some((n: any) => n.id === c.id)
                ? "npc"
                : "companion",
            });
          }
        }
      });
    });

    return rels;
  }, [selectedCompanion, char.npcs, char.companions]);

  const [centeringNpcId, setCenteringNpcId] = useState<string | null>(null);
  const [isEditingNpc, setIsEditingNpc] = useState(false);
  const [originalNpcSnapshot, setOriginalNpcSnapshot] = useState<any>(null);
  const [originalCompanionSnapshot, setOriginalCompanionSnapshot] =
    useState<any>(null);

  const cloneCompanion = (c: any) => {
    if (!c) return null;
    return {
      ...c,
      relationships: c.relationships
        ? c.relationships.map((r: any) => ({ ...r }))
        : [],
    };
  };
  const [showHeritageDropdown, setShowHeritageDropdown] = useState(false);
  const [showCompanionHeritageDropdown, setShowCompanionHeritageDropdown] =
    useState(false);
  const [focusedRelField, setFocusedRelField] = useState<{
    id: string;
    idx: number;
    type: "target" | "relation";
  } | null>(null);
  const [relTargetSearch, setRelTargetSearch] = useState<string>("");

  const availableSessionCategories = useMemo(() => {
    const cats = new Set<string>();
    (char.sessions || []).forEach((s: any) => {
      // The subtitle is acting as the category
      if (s.subtitle && s.subtitle.trim()) {
        cats.add(s.subtitle.trim());
      }
    });
    return Array.from(cats);
  }, [char.sessions]);

  const uniqueSessionSubtitles = useMemo(() => {
    if (!char.sessions) return [];
    const subs = char.sessions.map((s: any) => s.subtitle).filter(Boolean);
    return Array.from(new Set(subs));
  }, [char.sessions]);

  const uniqueNpcHeritages = useMemo(() => {
    const heritages = [
      ...(char.npcs || []).map((n: any) => n.heritage),
      ...(char.companions || []).map((c: any) => c.heritage),
    ].filter(Boolean);
    return Array.from(new Set(heritages));
  }, [char.npcs, char.companions]);

  const filteredNpcs = useMemo(() => {
    let result = [
      ...(char.npcs || []),
      ...(char.companions || []).map((c: any) => ({ ...c, isCompanion: true })),
    ];

    if (npcSearchQuery.trim() !== "") {
      result = result.filter(
        (n: any) =>
          n.charName?.toLowerCase().startsWith(npcSearchQuery.toLowerCase()) ||
          n.heritage?.toLowerCase().startsWith(npcSearchQuery.toLowerCase()),
      );
    }

    if (npcSelectedHeritages.length > 0) {
      result = result.filter((n: any) =>
        npcSelectedHeritages.includes(n.heritage),
      );
    }

    return result;
  }, [char.npcs, npcSearchQuery, npcSelectedHeritages]);

  const npcGroups = useMemo(() => {
    const groups: Record<string, any[]> = {};
    filteredNpcs.forEach((n: any) => {
      const cat =
        n.heritage && n.heritage.trim() ? n.heritage.trim() : "Senza Casata";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(n);
    });
    return Object.entries(groups).sort(([catA], [catB]) => {
      if (catA === "Senza Casata") return 1;
      if (catB === "Senza Casata") return -1;
      return catA.localeCompare(catB);
    });
  }, [filteredNpcs]);

  const editingSessions = useMemo(() => {
    return []; // We no longer isolate editing sessions
  }, []);

  const displayFilteredSessions = useMemo(() => {
    let result = char.sessions || [];

    if (sessionSearchQuery.trim() !== "") {
      result = result.filter((s: any) =>
        s.title?.toLowerCase().includes(sessionSearchQuery.toLowerCase()),
      );
    }

    if (sessionSelectedSubtitles.length > 0) {
      result = result.filter((s: any) =>
        sessionSelectedSubtitles.includes(s.subtitle || ""),
      );
    }

    return result;
  }, [
    char.sessions,
    inlineEditSessionIds,
    sessionSearchQuery,
    sessionSelectedSubtitles,
    isEditMode,
  ]);

  const sessionGroups = useMemo(() => {
    const groups: Record<string, any[]> = {};
    displayFilteredSessions.forEach((s: any) => {
      const cat =
        s.subtitle && s.subtitle.trim() ? s.subtitle.trim() : "Senza Categoria";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(s);
    });
    return Object.entries(groups).sort(([catA], [catB]) => {
      if (catA === "Senza Categoria") return 1;
      if (catB === "Senza Categoria") return -1;
      return catA.localeCompare(catB);
    });
  }, [displayFilteredSessions]);

  const handleImageUpload = (sessionId: string, dataUrl: string) => {
    const session = char.sessions?.find((s: any) => s.id === sessionId);
    const currentDesc = session?.description || "";
    const imgId = `img_${Date.now()}`;
    let newDesc = currentDesc;

    if (lastFocusedSessionTextarea?.sessionId === sessionId) {
      const idx = lastFocusedSessionTextarea.index;
      const textarea = document.getElementById(
        `session-textarea-${sessionId}-${idx}`,
      ) as HTMLTextAreaElement;
      if (textarea) {
        const parts = currentDesc.split(/(\[IMG:[^\]]+\])/);
        const textPart = parts[idx] || "";
        const cursorPos = textarea.selectionStart;
        const textBefore = textPart.substring(0, cursorPos);
        const textAfter = textPart.substring(cursorPos);
        const lastNewlineBefore = textBefore.lastIndexOf("\n");
        const textOnLineBeforeCursor = textBefore.substring(
          lastNewlineBefore + 1,
        );
        const nextNewlineAfter = textAfter.indexOf("\n");
        const endOfLinePos =
          nextNewlineAfter === -1 ? textAfter.length : nextNewlineAfter;
        const textOnLineAfterCursor = textAfter.substring(0, endOfLinePos);

        let insertion = `[IMG:${imgId}]`;
        if (
          textOnLineBeforeCursor.trim() !== "" ||
          textOnLineAfterCursor.trim() !== ""
        ) {
          insertion = `\n${insertion}\n`;
        } else {
          insertion = `${insertion}\n`;
        }
        parts[idx] = textBefore + insertion + textAfter;
        newDesc = parts.join("");
      } else {
        newDesc =
          currentDesc +
          (currentDesc.endsWith("\n") ? "" : "\n") +
          `[IMG:${imgId}]\n`;
      }
    } else {
      newDesc =
        currentDesc +
        (currentDesc.endsWith("\n") ? "" : "\n") +
        `[IMG:${imgId}]\n`;
    }

    setChar((p: any) => ({
      ...p,
      sessions: (p.sessions || []).map((s: any) =>
        s.id === sessionId
          ? {
              ...s,
              description: newDesc,
              images: { ...(s.images || {}), [imgId]: dataUrl },
            }
          : s,
      ),
    }));
  };

  const handleLinkClick = (type: "session" | "npc", keyword: string) => {
    // Record current state before navigating
    setNavigationHistory((prev) => {
      let currentType: string = "tab";
      let currentId: string | undefined = undefined;
      let currentTab: string | undefined = activeTab;

      if (selectedCompanionId) {
        currentType = "companion";
        currentId = selectedCompanionId;
      } else if (selectedNpcId) {
        currentType = "npc";
        currentId = selectedNpcId;
      }

      return [
        ...prev,
        { type: currentType as any, id: currentId as any, tabId: currentTab },
      ];
    });

    if (type === "session") {
      let existing = (char.sessions || []).find(
        (s: any) => s.title?.toLowerCase() === keyword.toLowerCase(),
      );
      let isNew = false;
      if (!existing) {
        existing = {
          id: Date.now().toString(),
          title: keyword,
          subtitle: "Nuovo Diario",
          description: "",
          timestamp: Date.now(),
        };
        const newSessions = [...(char.sessions || []), existing];
        setChar((p: any) => ({ ...p, sessions: newSessions }));
        saveToSlot({ ...char, sessions: newSessions });
        isNew = true;
      }
      setOpenSessionIds((prev) => Array.from(new Set([...prev, existing.id])));
      if (isNew) {
        setInlineEditSessionIds((prev) =>
          Array.from(new Set([...prev, existing.id])),
        );
      }
      setSelectedCompanionId(null);
      setSelectedNpcId(null);
      setActiveTab("sessions");
      setTimeout(() => {
        document
          .getElementById(`session-${existing.id}`)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else if (type === "npc") {
      let charName = keyword;
      let heritage = "Sconosciuta";

      let parsedCharName = keyword.trim();
      let parsedHeritage = "";
      if (keyword.includes("-")) {
        const parts = keyword.split("-");
        parsedCharName = parts[0].trim();
        parsedHeritage = parts.slice(1).join("-").trim();
        charName = parsedCharName;
        if (parsedHeritage) heritage = parsedHeritage;
      }

      const matchName = (n: any) => {
        const nName = (n.charName || "Senza Nome").toLowerCase().trim();
        const nHeritage = (n.heritage || "").toLowerCase().trim();
        const kw = keyword.toLowerCase().trim();
        const kwSpaced = kw.replace(/-/g, " ").replace(/\s+/g, " ");
        const nFull = `${nName}${nHeritage ? ` ${nHeritage}` : ""}`.trim();
        const nFullHyphen =
          `${nName}${nHeritage ? `-${nHeritage}` : ""}`.trim();
        const nFullHyphenSpace =
          `${nName}${nHeritage ? ` - ${nHeritage}` : ""}`.trim();

        if (
          nFull === kw ||
          nFull === kwSpaced ||
          nFullHyphen === kw ||
          nFullHyphenSpace === kw ||
          nName === kw
        )
          return true;
        if (
          parsedHeritage &&
          nName === parsedCharName.toLowerCase() &&
          nHeritage === parsedHeritage.toLowerCase()
        )
          return true;
        return false;
      };

      // Try finding existing first by matching full keyword or name
      let existingCompanion = (char.companions || []).find(matchName);
      if (existingCompanion) {
        setSelectedCompanionId(existingCompanion.id);
        setSelectedNpcId(null);
        // keep current activeTab or switch? modal logic
        return;
      }

      let existing = (char.npcs || []).find(matchName);
      if (!existing) {
        existing = {
          id: Date.now().toString(),
          portrait: null,
          charName: charName,
          heritage: heritage,
          description: "",
          relationships: [],
        };
        const newNpcs = [...(char.npcs || []), existing];
        setChar((p: any) => ({ ...p, npcs: newNpcs }));
        saveToSlot({ ...char, npcs: newNpcs });
        setIsEditingNpc(true);
        setOriginalNpcSnapshot({ ...existing });
      }
      setSelectedNpcId(existing.id);
      setSelectedCompanionId(null);
    }
  };

  const renderTextWithLinks = (text: string) => {
    if (!text) return text;
    const parts = text.split(/(#[^#\n]+#|@[^@\n]+@)/g);
    return parts.map((part, i) => {
      if (part.startsWith("#") && part.endsWith("#") && part.length > 2) {
        const keyword = part.slice(1, -1);
        return (
          <span
            key={i}
            className="text-yellow-600 font-bold cursor-pointer hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              handleLinkClick("session", keyword);
            }}
          >
            {keyword}
          </span>
        );
      } else if (
        part.startsWith("@") &&
        part.endsWith("@") &&
        part.length > 2
      ) {
        const keyword = part.slice(1, -1);
        return (
          <span
            key={i}
            className="text-yellow-600 font-bold cursor-pointer hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              handleLinkClick("npc", keyword);
            }}
          >
            {keyword}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const renderSessionDescription = (session: any) => {
    if (!session.description) return "Nessuna nota per questa sessione.";
    const parts = session.description.split(/(\[IMG:[^\]]+\])/);
    return parts.map((part: string, i: number) => {
      if (part.startsWith("[IMG:") && part.endsWith("]")) {
        const imgId = part.slice(5, -1);
        const imgSrc = session.images?.[imgId];
        if (imgSrc) {
          return (
            <img
              key={i}
              src={imgSrc}
              className="w-full h-auto mt-2 mb-2 rounded-xl border border-white/10"
            />
          );
        }
        return null;
      }
      return (
        <span key={i} className="whitespace-pre-wrap">
          {renderTextWithLinks(part)}
        </span>
      );
    });
  };

  const renderSessionCard = (
    session: any,
    mode: "default" | "left" | "right" = "default",
  ) => {
    const isInlineEditing =
      inlineEditSessionIds.includes(session.id) && !isEditMode;
    // se left mode aperto forzatamente se no la sua vera natura
    const isOpen =
      mode === "left"
        ? true
        : mode === "right"
          ? false
          : openSessionIds.includes(session.id);

    return (
      <div
        key={session.id}
        className={`bg-white/[0.03] border border-white/10 rounded-2xl overflow-visible shadow-lg flex flex-col ${
          mode === "right" && openSessionIds.includes(session.id)
            ? "border-yellow-600/50 bg-white/10"
            : ""
        } ${mode === "left" ? "flex-1 h-full min-h-0" : ""}`}
      >
        <div
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors shrink-0"
          onClick={() => {
            if (mode === "right") {
              setOpenSessionIds([session.id]);
            } else if (mode === "left") {
              // Non chiuderlo se premuto a sinistra
            } else {
              setOpenSessionIds((prev) =>
                prev.includes(session.id)
                  ? prev.filter((i) => i !== session.id)
                  : [...prev, session.id],
              );
            }
          }}
        >
          <div className="flex-grow flex flex-col items-start justify-center pr-4 relative">
            {isInlineEditing ? (
              <>
                <input
                  value={session.title}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    updateSession(session.id, "title", e.target.value)
                  }
                  className="bg-transparent w-full text-white font-cinzel font-bold text-lg outline-none placeholder:text-white/20"
                  placeholder="Titolo Sessione..."
                />
                <div className="relative w-full">
                  <input
                    value={localSubtitles[session.id] ?? session.subtitle ?? ""}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFocusedSessionSubtitleId(session.id);
                    }}
                    onFocus={(e) => {
                      setFocusedSessionSubtitleId(session.id);
                      setLocalSubtitles((prev) => ({
                        ...prev,
                        [session.id]: session.subtitle || "",
                      }));
                    }}
                    onChange={(e) =>
                      setLocalSubtitles((prev) => ({
                        ...prev,
                        [session.id]: e.target.value,
                      }))
                    }
                    onBlur={() => {
                      if (localSubtitles[session.id] !== undefined) {
                        updateSession(
                          session.id,
                          "subtitle",
                          localSubtitles[session.id],
                        );
                      }
                      setTimeout(() => setFocusedSessionSubtitleId(null), 200);
                    }}
                    className="bg-transparent text-yellow-600 font-sans w-full text-[10px] font-bold uppercase tracking-[0.2em] outline-none mt-1 placeholder:text-yellow-600/30 relative z-10"
                    placeholder="Categoria / Sottotitolo..."
                  />
                  {focusedSessionSubtitleId === session.id &&
                    availableSessionCategories.filter(
                      (c) =>
                        !(localSubtitles[session.id] ?? session.subtitle) ||
                        c
                          .toLowerCase()
                          .startsWith(
                            (
                              (localSubtitles[session.id] ??
                                session.subtitle) ||
                              ""
                            ).toLowerCase(),
                          ),
                    ).length > 0 && (
                      <div
                        className="absolute top-full left-0 mt-1 w-full sm:w-64 bg-slate-900 border border-white/20 rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto"
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        {availableSessionCategories
                          .filter(
                            (c) =>
                              !(
                                localSubtitles[session.id] ?? session.subtitle
                              ) ||
                              c
                                .toLowerCase()
                                .startsWith(
                                  (
                                    (localSubtitles[session.id] ??
                                      session.subtitle) ||
                                    ""
                                  ).toLowerCase(),
                                ),
                          )
                          .map((c) => (
                            <div
                              key={c}
                              onClick={(e) => {
                                e.stopPropagation();
                                setLocalSubtitles((prev) => {
                                  const next = { ...prev };
                                  delete next[session.id];
                                  return next;
                                });
                                updateSession(session.id, "subtitle", c);
                                setFocusedSessionSubtitleId(null);
                              }}
                              className="px-3 py-2 text-[10px] uppercase font-bold text-white hover:bg-white/10 cursor-pointer tracking-widest"
                            >
                              {c}
                            </div>
                          ))}
                      </div>
                    )}
                </div>
              </>
            ) : (
              <>
                <h3 className="text-white font-cinzel font-bold text-lg">
                  {session.title || "Sessione Senza Titolo"}
                </h3>
                {session.subtitle && (
                  <div className="text-yellow-600 font-sans text-[10px] font-bold uppercase tracking-[0.2em] mt-1">
                    {session.subtitle}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-2">
            {isEditMode ? (
              mode !== "left" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeSession(session.id);
                  }}
                  className="p-2 text-red-500/60 hover:text-red-500 transition-colors z-10"
                >
                  <Trash2 size={16} />
                </button>
              )
            ) : (
              <div
                className="flex items-center"
                onClick={(e) => e.stopPropagation()}
              >
                {isInlineEditing && (
                  <div className="relative p-2 text-white/40 hover:text-white transition-colors cursor-pointer mr-0 sm:mr-1 z-10">
                    <Paperclip size={16} />
                    <input
                      type="file"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          processImage(e.target.files[0], (data) =>
                            handleImageUpload(session.id, data),
                          );
                          e.target.value = "";
                        }
                      }}
                    />
                  </div>
                )}
                {mode !== "right" && (
                  <button
                    onClick={() => {
                      if (!isOpen && !isInlineEditing) {
                        setOpenSessionIds((prev) => [...prev, session.id]);
                      }
                      setInlineEditSessionIds((prev) =>
                        prev.includes(session.id)
                          ? prev.filter((id) => id !== session.id)
                          : [...prev, session.id],
                      );
                    }}
                    className={`p-2 transition-colors z-10 ${isInlineEditing ? "text-yellow-600" : "text-white/40 hover:text-yellow-600"}`}
                  >
                    <Feather size={16} />
                  </button>
                )}
              </div>
            )}
            {mode === "default" && (
              <div className="text-white/40 z-10 p-2 pointer-events-none">
                {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: mode === "left" ? "100%" : 0, opacity: 0 }}
              animate={{
                height: mode === "left" ? "100%" : "auto",
                opacity: 1,
              }}
              exit={{ height: 0, opacity: 0 }}
              style={{ display: "flex", flexDirection: "column" }}
              className={`border-t border-white/5 overflow-hidden ${mode === "left" ? "flex-1 min-h-0" : ""}`}
            >
              <div
                className={`p-4 flex flex-col ${mode === "left" ? "flex-1 h-full min-h-0" : ""}`}
              >
                {isInlineEditing ? (
                  <div
                    className={`w-full bg-black/40 rounded-xl p-4 border border-white/10 flex flex-col focus-within:border-yellow-600/40 ${mode === "left" ? "flex-1 h-full min-h-0 overflow-y-auto hide-scrollbar" : "min-h-[150px]"}`}
                  >
                    {(session.description || "")
                      .split(/(\[IMG:[^\]]+\])/)
                      .map((part: string, idx: number) => {
                        if (part.startsWith("[IMG:") && part.endsWith("]")) {
                          const imgId = part.slice(5, -1);
                          const imgSrc = session.images?.[imgId];
                          if (imgSrc) {
                            return (
                              <div
                                key={idx}
                                className="relative group mt-2 mb-2"
                              >
                                <img
                                  src={imgSrc}
                                  className="w-full h-auto rounded-xl border border-white/10"
                                />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const newParts = (
                                      session.description || ""
                                    ).split(/(\[IMG:[^\]]+\])/);
                                    newParts.splice(idx, 1);
                                    updateSession(
                                      session.id,
                                      "description",
                                      newParts.join(""),
                                    );
                                  }}
                                  className="absolute top-2 right-2 p-2 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80 z-10"
                                >
                                  <X size={16} />
                                </button>
                              </div>
                            );
                          }
                          return null;
                        }

                        return (
                          <textarea
                            key={idx}
                            id={`session-textarea-${session.id}-${idx}`}
                            value={part}
                            ref={(el) => {
                              if (el) {
                                el.style.height = "auto";
                                el.style.height = el.scrollHeight + "px";
                              }
                            }}
                            onClick={(e) => e.stopPropagation()}
                            onFocus={() =>
                              setLastFocusedSessionTextarea({
                                sessionId: session.id,
                                index: idx,
                              })
                            }
                            onChange={(e) => {
                              const target = e.target;
                              target.style.height = "auto";
                              target.style.height = target.scrollHeight + "px";
                              const val = target.value.replace(
                                /(^|\n)- /g,
                                "$1• ",
                              );
                              handleTextareaTagging(e, val, (newVal) => {
                                const newParts = (
                                  session.description || ""
                                ).split(/(\[IMG:[^\]]+\])/);
                                newParts[idx] = newVal;
                                updateSession(
                                  session.id,
                                  "description",
                                  newParts.join(""),
                                );
                              });
                            }}
                            onBlur={() =>
                              setTimeout(() => setTagSuggestion(null), 200)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                const target = e.currentTarget;
                                const cursorPos = target.selectionStart;
                                const textBeforeCursor = target.value.substring(
                                  0,
                                  cursorPos,
                                );
                                const textAfterCursor =
                                  target.value.substring(cursorPos);
                                const lines = textBeforeCursor.split("\n");
                                const lastLine = lines[lines.length - 1];

                                if (lastLine === "• ") {
                                  e.preventDefault();
                                  const newVal =
                                    textBeforeCursor.substring(
                                      0,
                                      textBeforeCursor.length - 2,
                                    ) +
                                    "\n" +
                                    textAfterCursor;
                                  const newParts = (
                                    session.description || ""
                                  ).split(/(\[IMG:[^\]]+\])/);
                                  newParts[idx] = newVal;
                                  updateSession(
                                    session.id,
                                    "description",
                                    newParts.join(""),
                                  );
                                  setTimeout(() => {
                                    target.selectionStart =
                                      target.selectionEnd = cursorPos - 1;
                                  }, 0);
                                } else if (lastLine.startsWith("• ")) {
                                  e.preventDefault();
                                  const newVal =
                                    textBeforeCursor + "\n• " + textAfterCursor;
                                  const newParts = (
                                    session.description || ""
                                  ).split(/(\[IMG:[^\]]+\])/);
                                  newParts[idx] = newVal;
                                  updateSession(
                                    session.id,
                                    "description",
                                    newParts.join(""),
                                  );
                                  setTimeout(() => {
                                    target.selectionStart =
                                      target.selectionEnd = cursorPos + 3;
                                  }, 0);
                                }
                              }
                            }}
                            className={`w-full bg-transparent resize-none outline-none focus:ring-0 text-sm text-white/70 font-sans italic leading-relaxed border-none empty:h-6 placeholder:text-white/30 ${mode === "left" ? "flex-1 h-full min-h-0" : ""}`}
                            style={{ minHeight: "30px" }}
                            placeholder={idx === 0 ? "Note..." : ""}
                          />
                        );
                      })}
                  </div>
                ) : (
                  <div
                    className={`text-sm text-white/70 font-sans italic leading-relaxed ${mode === "left" ? "flex-1 overflow-y-auto hide-scrollbar min-h-0" : ""}`}
                  >
                    {renderSessionDescription(session)}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const [showArmorModal, setShowArmorModal] = useState(false);
  const [showDiceRollerModal, setShowDiceRollerModal] = useState(false);
  const [showSecondWindModal, setShowSecondWindModal] = useState(false);
  const [showRelentlessModal, setShowRelentlessModal] = useState(false);

  useEffect(() => {
    if (char.hp?.current === 0) {
      const isMezzorco = (char.heritage || "").toLowerCase().trim() === "mezzorco";
      if (isMezzorco && !char.relentless_endurance_used) {
        setShowRelentlessModal(true);
      }
    }
  }, [char.hp?.current, char.heritage, char.relentless_endurance_used]);

  const [weaponForDamage, setWeaponForDamage] = useState<SheetWeapon | null>(
    null,
  );
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [pendingDamage, setPendingDamage] = useState<{ amount: number } | null>(
    null,
  );
  const [hpInput, setHpInput] = useState<string>("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const companionsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [activeTab]);

  const handleDamageClick = (baseAmount: number) => {
    const availableArmor = effArmorSlotsMax - char.armorSlots.current;
    if (availableArmor > 0) {
      setPendingDamage({ amount: baseAmount });
    } else {
      applyDamage(baseAmount, false);
    }
  };

  const applyDamage = (baseAmount: number, useArmor: boolean) => {
    let finalDamage = baseAmount;
    let newArmor = char.armorSlots.current;

    if (useArmor && newArmor < effArmorSlotsMax) {
      newArmor += 1; // Mark an armor slot as used (active)
      finalDamage = Math.max(0, finalDamage - 1);
      updateDeep("armorSlots", "current", newArmor);
    }

    let dmg = finalDamage;
    let newTemp = char.hp?.temp || 0;
    if (newTemp > 0) {
      if (dmg >= newTemp) {
        dmg -= newTemp;
        newTemp = 0;
      } else {
        newTemp -= dmg;
        dmg = 0;
      }
      updateDeep("hp", "temp", newTemp);
    }
    if (dmg > 0) {
      const newHp = Math.max(0, (char.hp?.current || 0) - dmg);
      updateDeep("hp", "current", newHp);
    }
    setPendingDamage(null);
  };

  const saveToSlot = (data: any) => {
    try {
      const savedSlots = JSON.parse(
        localStorage.getItem("dh_companion_slots") || "[]",
      );
      const newSlots = [...Array(5)].map((_, i) => savedSlots[i] || null);

      if (!data.name || data.name.trim() === "Nuovo Eroe") {
        data.name = `${data.heritage} - ${data.classes?.[0]?.name || ""}`;
      }

      newSlots[slotIndex] = data;
      localStorage.setItem("dh_companion_slots", JSON.stringify(newSlots));
    } catch (e: any) {
      console.error("Errore salvataggio slot:", e);
      alert(
        "Errore nel salvataggio. Le immagini potrebbero essere troppo pesanti. Prova a caricare immagini più leggere.",
      );
    }
  };

  const handleBack = () => {
    saveToSlot(char);
    onBack();
  };

  const processImage = (file: File, callback: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_W = 600;
        const MAX_H = 600;
        let width = img.width;
        let height = img.height;

        if (width > height && width > MAX_W) {
          height *= MAX_W / width;
          width = MAX_W;
        } else if (height > MAX_H) {
          width *= MAX_H / height;
          height = MAX_H;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL("image/jpeg", 0.6));
      };
      if (e.target?.result) img.src = e.target.result as string;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!isEditMode) {
      saveToSlot(char);
    }
  }, [char, isEditMode]);

  const validateTraits = (traitsToCheck: any) => {
    const values = (Object.values(traitsToCheck) as number[])
      .map((v) => {
        const score = getDnDScore(v);
        return getDnDModifier(score);
      })
      .sort((a, b) => b - a);
    const required = [...STANDARD_ARRAY].sort((a, b) => b - a);
    return JSON.stringify(values) === JSON.stringify(required);
  };

  const handleToggleEdit = () => {
    if (!isEditMode) {
      setOriginalTraits({ ...char.traits });
      setIsEditMode(true);
    } else {
      setIsEditMode(false);
      setOriginalTraits(null);
    }
  };

  const resetToSnapshot = () => {
    if (originalTraits) {
      setChar((p: any) => ({ ...p, traits: { ...originalTraits } }));
    }
  };

  const update = (f: string, v: any) => setChar((p: any) => ({ ...p, [f]: v }));
  const updateDeep = (cat: string, field: string, val: any) =>
    setChar((p: any) => ({ ...p, [cat]: { ...p[cat], [field]: val } }));

  const handleClassChange = (direction: "next" | "prev", index: number = 0) => {
    const currentClassName = char.classes?.[index]?.name || "";
    const nextClassName = getNextValue(
      DND_CLASSES,
      currentClassName,
      direction,
    );
    const subclasses = DND_SUBCLASSES_MAP[nextClassName] || ["Generico"];
    const defaultSubclass = subclasses[0];
    const cls = char.classes?.[index] || {};
    const updatedClasses = [...(char.classes || [])];
    updatedClasses[index] = { ...cls, name: nextClassName, subclass: defaultSubclass };
    update("classes", updatedClasses);
  };

  const handleSubclassChange = (direction: "next" | "prev", index: number = 0) => {
    const currentClassName = char.classes?.[index]?.name || DND_CLASSES[0];
    const list = DND_SUBCLASSES_MAP[currentClassName] || ["Generico"];
    const currentSubclass = char.classes?.[index]?.subclass || "";
    const nextSubclass = getNextValue(list, currentSubclass, direction);
    const cls = char.classes?.[index] || {};
    const updatedClasses = [...(char.classes || [])];
    updatedClasses[index] = { ...cls, subclass: nextSubclass };
    update("classes", updatedClasses);
  };

  const addCompanion = () => {
    const newCompanion = {
      id: Date.now().toString(),
      portrait: null,
      charName: "",
      playerName: "",
      heritage: "",
      origin: "",
      community: "",
      className: "",
      description: "",
      relationships: [],
      posX: 50,
      posY: 50,
      zoom: 1,
    };
    update("companions", [...(char.companions || []), newCompanion]);
    setOriginalCompanionSnapshot(null);
    setNavigationHistory([]);
    setSelectedCompanionId(newCompanion.id);
    if (!isEditMode) setIsEditMode(true);
  };

  const updateCompanion = (id: string, field: string, value: any) => {
    setChar((p: any) => ({
      ...p,
      companions: (p.companions || []).map((c: any) =>
        c.id === id ? { ...c, [field]: value } : c,
      ),
    }));
  };

  const addNpc = () => {
    const newNpc = {
      id: Date.now().toString(),
      portrait: null,
      charName: "",
      heritage: "",
      description: "",
      relationships: [],
      posX: 50,
      posY: 50,
      zoom: 1,
    };
    setChar((p: any) => ({
      ...p,
      npcs: [...(p.npcs || []), newNpc],
    }));
    setOriginalNpcSnapshot(null);
    setNavigationHistory([]);
    setSelectedNpcId(newNpc.id);
    setIsEditingNpc(true);
  };

  const updateNpc = (id: string, field: string, value: any) => {
    setChar((p: any) => ({
      ...p,
      npcs: (p.npcs || []).map((c: any) =>
        c.id === id ? { ...c, [field]: value } : c,
      ),
    }));
  };

  const addSession = () => {
    const newSession = {
      id: Date.now().toString(),
      title: "",
      subtitle: "",
      description: "",
    };
    setChar((p: any) => ({
      ...p,
      sessions: [newSession, ...(p.sessions || [])],
    }));
    setOpenSessionIds((prev) => [...prev, newSession.id]);
    setInlineEditSessionIds((prev) => [...prev, newSession.id]);
  };

  const updateSession = (id: string, field: string, value: any) => {
    setChar((p: any) => {
      let updatedChar = { ...p };

      if (field === "title") {
        const oldSession = (p.sessions || []).find((s: any) => s.id === id);
        if (oldSession && oldSession.title !== value) {
          const oldTitle = oldSession.title || "Nuovo Diario";
          const newTitle = value || "Nuovo Diario";

          function escapeRegExp(str: string) {
            return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          }
          const regex = new RegExp("#" + escapeRegExp(oldTitle) + "#", "gi");
          const replaceTag = (desc: string) =>
            desc ? desc.replace(regex, `#${newTitle}#`) : desc;

          if (updatedChar.npcs) {
            updatedChar.npcs = updatedChar.npcs.map((n: any) => ({
              ...n,
              description: replaceTag(n.description),
            }));
          }
          if (updatedChar.companions) {
            updatedChar.companions = updatedChar.companions.map((c: any) => ({
              ...c,
              description: replaceTag(c.description),
            }));
          }
          if (updatedChar.sessions) {
            updatedChar.sessions = updatedChar.sessions.map((s: any) => ({
              ...s,
              description: replaceTag(s.description),
            }));
          }
        }
      }

      updatedChar.sessions = (updatedChar.sessions || []).map((s: any) =>
        s.id === id ? { ...s, [field]: value } : s,
      );

      return updatedChar;
    });
  };

  const removeSession = (id: string) => {
    setChar((p: any) => {
      let updatedChar = { ...p };
      const toDelete = (p.sessions || []).find((s: any) => s.id === id);
      if (toDelete) {
        const title = toDelete.title || "Nuovo Diario";
        function escapeRegExp(str: string) {
          return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        }
        const regex = new RegExp("#" + escapeRegExp(title) + "#", "gi");
        const replaceTag = (desc: string) =>
          desc ? desc.replace(regex, title) : desc;
        if (updatedChar.npcs) {
          updatedChar.npcs = updatedChar.npcs.map((n: any) => ({
            ...n,
            description: replaceTag(n.description),
          }));
        }
        if (updatedChar.companions) {
          updatedChar.companions = updatedChar.companions.map((c: any) => ({
            ...c,
            description: replaceTag(c.description),
          }));
        }
        if (updatedChar.sessions) {
          updatedChar.sessions = updatedChar.sessions.map((s: any) => ({
            ...s,
            description: replaceTag(s.description),
          }));
        }
      }
      updatedChar.sessions = (updatedChar.sessions || []).filter(
        (s: any) => s.id !== id,
      );
      return updatedChar;
    });
  };

  const handleBuyItem = (item: CardData, category: string) => {
    setChar((p: any) => ({
      ...p,
      shopItems: [
        ...(p.shopItems || []),
        { ...item, _shopCategory: category, _instanceId: Date.now() },
      ],
    }));
  };

  const removeShopItem = (instanceId: number | string) => {
    setChar((p: any) => ({
      ...p,
      shopItems: (p.shopItems || []).filter(
        (i: any) => i._instanceId !== instanceId && i.id !== instanceId,
      ),
      weapons: (p.weapons || []).filter(
        (w: any) => w.id !== instanceId && w._instanceId !== instanceId,
      ),
    }));
  };

  const removeCompanion = (id: string) => {
    update(
      "companions",
      (char.companions || []).filter((c: any) => c.id !== id),
    );
  };

  const createOriginalCardForWeapon = (w: any) => {
    if (w.originalCard) return w.originalCard;
    const traitKey =
      Object.keys(TRAIT_MAP).find((k) => TRAIT_MAP[k] === w.trait) || "Destrezza";
    return {
      id: w.id,
      name: w.name,
      type: getWeaponShopCategory(w),
      equipmentStats: {
        primaryTrait: traitKey,
        damageString: w.damageRows
          ? w.damageRows
              .map((r: any) => `${r.count}${r.die}${r.mod ? `+${r.mod}` : ""}`)
              .join("+")
          : "1d8",
        damageFlatBonus: w.damageRows?.[0]?.mod || 0,
        damageType: w.type === "MAGICO" ? "Magic" : "Physical",
        range: w.range || "Mischia",
        hands: w.grip === "Due mani" ? 2 : 1,
        featureName: w.featureName || "",
        featureDescription: w.featureDescription || "",
        statImpact: w.statImpact,
      },
    };
  };

  const createOriginalCardForArmor = (a: any) => {
    if (a.originalCard) return a.originalCard;
    return {
      name: a.name,
      equipmentStats: {
        armorScore: a.baseScore || 0,
        thresholdString: a.baseThresholds || "5 / 10 / 15",
        featureDescription: a.feature || "",
        statImpact: a.statImpact,
      },
    };
  };

  const getWeaponShopCategory = (w: any) => {
    if (w.originalCard && w.originalCard._shopCategory) {
      const parentCat = String(w.originalCard._shopCategory).toLowerCase();
      if (parentCat.includes("armi") || parentCat.includes("scudi")) {
        return "Armi";
      }
      return w.originalCard._shopCategory;
    }
    return "Armi";
  };

  const depositWeapon = (weaponId: string | number) => {
    setChar((p: any) => {
      const weaponToDeposit = p.weapons.find((w: any) => w.id === weaponId);
      if (!weaponToDeposit) return p;

      let currentBroken = p.armorSlots?.current || 0;
      if (weaponToDeposit.activeSlot === "secondary") {
        const wMax = getItemArmorSlots(weaponToDeposit);
        const brokenToSave = Math.min(currentBroken, wMax);
        currentBroken = Math.max(0, currentBroken - brokenToSave);
      }

      const updatedWeapons = p.weapons.map((w: any) => {
        if (w.id === weaponId) {
          return { ...w, activeSlot: "none" };
        }
        return w;
      });

      return {
        ...p,
        armorSlots: { ...p.armorSlots, current: currentBroken },
        weapons: updatedWeapons,
      };
    });
  };

  const depositArmor = () => {
    setChar((p: any) => {
      if (p.activeArmor?.name === "Nessuna") return p;

      const secondaryWeapon = p.weapons.find(
        (w: any) => w.activeSlot === "secondary",
      );
      const shieldMax = getItemArmorSlots(secondaryWeapon);
      const currentBroken = p.armorSlots?.current || 0;
      const shieldBroken = Math.min(currentBroken, shieldMax);
      const brokenToSave = Math.max(0, currentBroken - shieldMax);

      const newShopItems = [...(p.shopItems || [])];
      newShopItems.push({
        ...createOriginalCardForArmor(p.activeArmor),
        _shopCategory: "Armature",
        _instanceId: Date.now(),
        _brokenSlots: brokenToSave,
      });

      return {
        ...p,
        activeArmor: {
          name: "Nessuna",
          baseScore: 0,
          baseThresholds: "5 / 10 / 15",
          feature: "",
        },
        armorSlots: {
          current: shieldBroken,
          max: Math.max(
            0,
            (p.armorSlots?.max || 0) - (p.activeArmor?.baseScore || 0),
          ),
        },
        shopItems: newShopItems,
      };
    });
  };

  const equipFromInventory = (
    item: any,
    category: string,
    targetSlot?: "primary" | "secondary" | "ranged",
  ) => {
    setChar((p: any) => {
      const newShopItems = (p.shopItems || []).filter(
        (i: any) => i._instanceId !== item._instanceId,
      );

      let newWeapons = [...p.weapons];
      let newActiveArmor = { ...p.activeArmor };
      let newArmorSlots = { ...p.armorSlots };
      let newThresholds = { ...p.thresholds };

      let currentBroken = newArmorSlots.current || 0;

      if (category.toLowerCase().includes("armature")) {
        if (p.activeArmor?.name !== "Nessuna") {
          const secondaryWeaponLocal = p.weapons.find(
            (w: any) => w.activeSlot === "secondary",
          );
          const shieldMax = getItemArmorSlots(secondaryWeaponLocal);
          const shieldBroken = Math.min(currentBroken, shieldMax);
          const brokenToSave = Math.max(0, currentBroken - shieldMax);
          currentBroken = shieldBroken;
          newShopItems.push({
            ...createOriginalCardForArmor(p.activeArmor),
            _shopCategory: "Armature",
            _instanceId: Date.now(),
            _brokenSlots: brokenToSave,
          });
        }
        currentBroken = currentBroken + (item._brokenSlots || 0);

        newActiveArmor = {
          name: item.name,
          baseScore: item.equipmentStats?.armorScore || 0,
          baseThresholds: item.equipmentStats?.thresholdString || "5 / 10 / 15",
          feature: item.equipmentStats?.featureDescription || "",
          statImpact: item.equipmentStats?.statImpact,
          originalCard: item,
        };
        newArmorSlots = {
          current: currentBroken,
          max: item.equipmentStats?.armorScore || 0,
        };
        if (item.equipmentStats?.thresholdMajor)
          newThresholds.major = item.equipmentStats.thresholdMajor;
        if (item.equipmentStats?.thresholdSevere)
          newThresholds.severe = item.equipmentStats.thresholdSevere;
      } else if (
        item.name.toLowerCase().includes("scudo") ||
        (category.toLowerCase().includes("scudi") &&
          (!item.equipmentStats || !item.equipmentStats.damageString))
      ) {
        // Deactivate existing secondary slot:
        newWeapons = newWeapons.map((w: any) => {
          if (w.activeSlot === "secondary") {
            return { ...w, activeSlot: "none" };
          }
          return w;
        });

        currentBroken = currentBroken + (item._brokenSlots || 0);
        newArmorSlots.current = currentBroken;

        let newWeapon = newWeapons.find(
          (w: any) => w.id === item._instanceId || w.id === item.id,
        );
        if (!newWeapon) {
          newWeapon = mapCardToWeapon(item, "secondary");
        }
        if (!newWeapon || !item.equipmentStats?.damageString) {
          newWeapon = {
            id: item._instanceId || item.id || Date.now().toString(),
            name: item.name,
            trait: "agility",
            range: "Mischia",
            grip: "Una mano",
            type: "FISICO",
            category: item.type || category,
            activeSlot: "secondary",
            damageRows: [],
            featureName: item.equipmentStats?.featureName,
            featureDescription: item.equipmentStats?.featureDescription,
            statImpact: item.equipmentStats?.statImpact,
            originalCard: item,
          };
        }
        newWeapon.activeSlot = "secondary";

        if (!newWeapons.some((w: any) => w.id === newWeapon.id)) {
          newWeapons.push(newWeapon);
        } else {
          newWeapons = newWeapons.map((w: any) => {
            if (w.id === newWeapon.id) {
              return { ...w, activeSlot: "secondary" };
            }
            return w;
          });
        }
      } else if (category.toLowerCase().includes("armi")) {
        const isAmmunitionWeapon = !!(
          item.raw?.combat_logic?.requires_ammunition ||
          item.combat_logic?.requires_ammunition ||
          (item.equipmentStats?.properties || []).some((p: string) =>
            p.toLowerCase().includes("munizion"),
          ) ||
          (item.raw?.combat_logic?.properties || []).some((p: string) =>
            p.toLowerCase().includes("munizion"),
          ) ||
          (item.raw?.properties || []).some((p: string) =>
            p.toLowerCase().includes("munizion"),
          )
        );

        const isHandCrossbow = item.name
          ?.toLowerCase()
          .includes("balestra a mano");

        const isTwoHandedInput = !!(
          (item.grip || "").toLowerCase().includes("due mani") ||
          (item.raw?.combat_logic?.grip || "")
            .toLowerCase()
            .includes("due mani") ||
          (item.equipmentStats?.properties || []).some((p: string) =>
            p.toLowerCase().includes("due mani"),
          ) ||
          (item.raw?.properties || []).some((p: string) =>
            p.toLowerCase().includes("due mani"),
          ) ||
          (isAmmunitionWeapon && !isHandCrossbow)
        );

        const defaultSlot =
          targetSlot ||
          (isTwoHandedInput
            ? "primary"
            : item.name.toLowerCase().includes("scudo")
              ? "secondary"
              : "primary");

        let finalSlot = targetSlot || defaultSlot;

        let newWeapon = newWeapons.find(
          (w: any) => w.id === item._instanceId || w.id === item.id,
        );
        if (!newWeapon) {
          newWeapon = mapCardToWeapon(item, finalSlot);
        }
        if (!newWeapon) {
          newWeapon = {
            id: item._instanceId || item.id || Date.now().toString(),
            name: item.name,
            trait: "agility",
            range: "Mischia",
            grip: item.grip || "Una mano",
            type: "FISICO",
            category: item.type || category,
            activeSlot: finalSlot,
            damageRows: [],
            featureName: item.equipmentStats?.featureName,
            featureDescription: item.equipmentStats?.featureDescription,
            statImpact: item.equipmentStats?.statImpact,
            originalCard: item,
          };
        }

        newWeapon.activeSlot = finalSlot;

        // Deactivate existing item in finalSlot
        newWeapons = newWeapons.map((w: any) => {
          if (w.activeSlot === finalSlot) {
            return { ...w, activeSlot: "none" };
          }
          return w;
        });

        // Add or update back in list
        if (!newWeapons.some((w: any) => w.id === newWeapon.id)) {
          newWeapons.push(newWeapon);
        } else {
          newWeapons = newWeapons.map((w: any) => {
            if (w.id === newWeapon.id) {
              return { ...w, activeSlot: finalSlot };
            }
            return w;
          });
        }

        if (finalSlot === "secondary") {
          currentBroken = currentBroken + (item._brokenSlots || 0);
        }
        newArmorSlots.current = currentBroken;
      } else {
        newShopItems.push(item);
      }

      return {
        ...p,
        weapons: newWeapons,
        activeArmor: newActiveArmor,
        armorSlots: newArmorSlots,
        thresholds: newThresholds,
        shopItems: newShopItems,
      };
    });
  };

  const equipWeapon = (weaponId: string | number) => {
    const weaponToEquip = char.weapons?.find((w: any) => w.id === weaponId);
    if (!weaponToEquip) return;

    const isAmmoWeapon = !!(
      (weaponToEquip.properties || []).some((p: string) =>
        p.toLowerCase().includes("munizion"),
      ) ||
      (weaponToEquip.originalCard?.raw?.combat_logic?.properties || []).some(
        (p: string) => p.toLowerCase().includes("munizion"),
      ) ||
      (weaponToEquip.originalCard?.raw?.properties || []).some((p: string) =>
        p.toLowerCase().includes("munizion"),
      ) ||
      (weaponToEquip.raw?.properties || []).some((p: string) =>
        p.toLowerCase().includes("munizion"),
      ) ||
      weaponToEquip.originalCard?.raw?.combat_logic?.requires_ammunition ||
      weaponToEquip.raw?.combat_logic?.requires_ammunition
    );
    const isHandCrossbow = (weaponToEquip.name || "")
      .toLowerCase()
      .includes("balestra a mano");
    const isTwoHanded =
      weaponToEquip.grip === "Due mani" ||
      (weaponToEquip.properties || []).some((p: string) =>
        p.toLowerCase().includes("due mani"),
      ) ||
      (isAmmoWeapon && !isHandCrossbow);

    setChar((p: any) => {
      let newWeapons = p.weapons.map((w: any) => ({ ...w }));

      const checkTwoHanded = (w: any) => {
        if (!w) return false;
        const isAmmo = !!(
          (w.properties || []).some(
            (p: string) =>
              p.toLowerCase().includes("munizion") ||
              p.toLowerCase().includes("ammunition"),
          ) ||
          (w.originalCard?.raw?.combat_logic?.properties || []).some(
            (p: string) =>
              p.toLowerCase().includes("munizion") ||
              p.toLowerCase().includes("ammunition"),
          ) ||
          (w.originalCard?.raw?.properties || []).some(
            (p: string) =>
              p.toLowerCase().includes("munizion") ||
              p.toLowerCase().includes("ammunition"),
          ) ||
          (w.raw?.properties || []).some(
            (p: string) =>
              p.toLowerCase().includes("munizion") ||
              p.toLowerCase().includes("ammunition"),
          ) ||
          w.originalCard?.raw?.combat_logic?.requires_ammunition ||
          w.raw?.combat_logic?.requires_ammunition
        );
        const isHandCross = (w.name || "")
          .toLowerCase()
          .includes("balestra a mano");
        const handledAsTwoHanded = isAmmo && !isHandCross;
        const hasTwoHandedGrip =
          (w.grip || "").toLowerCase().includes("due mani") ||
          (w.originalCard?.raw?.combat_logic?.grip || "")
            .toLowerCase()
            .includes("due mani") ||
          (w.raw?.combat_logic?.grip || "").toLowerCase().includes("due mani");
        const hasTwoHandedProp =
          (w.properties || []).some((p: string) =>
            p.toLowerCase().includes("due mani"),
          ) ||
          (w.originalCard?.raw?.properties || []).some((p: string) =>
            p.toLowerCase().includes("due mani"),
          ) ||
          (w.raw?.properties || []).some((p: string) =>
            p.toLowerCase().includes("due mani"),
          );
        return (
          hasTwoHandedGrip ||
          hasTwoHandedProp ||
          handledAsTwoHanded ||
          p.weaponModes?.[w.id] === true
        );
      };

      if (isAmmoWeapon && !isHandCrossbow) {
        newWeapons = newWeapons.map((w: any) =>
          w.activeSlot === "ranged" ? { ...w, activeSlot: "none" } : w,
        );
        const t = newWeapons.find((w: any) => w.id === weaponId);
        if (t) t.activeSlot = "ranged";
      } else {
        const t = newWeapons.find((w: any) => w.id === weaponId);
        if (t) {
          const primaryFilled = newWeapons.some(
            (w: any) => w.activeSlot === "primary",
          );
          if (!primaryFilled) {
            t.activeSlot = "primary";
          } else {
            const secondaryFilled = newWeapons.some(
              (w: any) => w.activeSlot === "secondary",
            );
            if (!secondaryFilled) {
              t.activeSlot = "secondary";
            } else {
              newWeapons = newWeapons.map((w: any) =>
                w.activeSlot === "primary" ? { ...w, activeSlot: "none" } : w,
              );
              t.activeSlot = "primary";
            }
          }
        }
      }
      return { ...p, weapons: newWeapons };
    });
  };

  const subclassDisplay = useMemo(() => {
    const fullSubclass = char.classes?.[0]?.subclass || "";
    return fullSubclass.split("-")[0].trim();
  }, [char.classes]);

  const experiencesToDisplay = useMemo(() => {
    return (char.experiences || []).filter(
      (exp: any) => isEditMode || (exp.text && exp.text.trim() !== ""),
    );
  }, [char.experiences, isEditMode]);

  const traitsModified = useMemo(() => {
    if (!originalTraits) return false;
    return JSON.stringify(char.traits) !== JSON.stringify(originalTraits);
  }, [char.traits, originalTraits]);

  const armorPassiveImpacts = useMemo(() => {
    if (!char.activeArmor.statImpact) return null;
    return Object.entries(char.activeArmor.statImpact || {})
      .map(([k, v]) => {
        const label = STAT_LABELS_MAP[k.toLowerCase()] || k.toUpperCase();
        return `${(v as number) >= 0 ? "+" : ""}${v} a ${label.toUpperCase()}`;
      })
      .join(", ");
  }, [char.activeArmor.statImpact]);

  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>(
    {},
  );
  const toggleAccordion = (id: string) =>
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));

  const primaryWeaponOriginal = char.weapons?.find(
    (w: any) => w.activeSlot === "primary",
  );
  const secondaryWeaponOriginal = char.weapons?.find(
    (w: any) => w.activeSlot === "secondary",
  );
  const rangedWeaponOriginal = char.weapons?.find(
    (w: any) => w.activeSlot === "ranged",
  );

  const equippedFeatures = useMemo(() => {
    const features: any[] = [];
    const items = [
      primaryWeaponOriginal,
      secondaryWeaponOriginal,
      rangedWeaponOriginal,
      char.activeArmor,
    ];
    items.forEach((item) => {
      if (!item) return;

      if (item.originalCard?.raw) {
        const raw = item.originalCard.raw;
        if (raw.features && Array.isArray(raw.features)) {
          features.push(...raw.features);
        } else if (raw.feature && typeof raw.feature === "object") {
          features.push(raw.feature);
        }
      }

      // Automatically map statImpact (which contains defensive logic passives) into a virtual feature
      // so that generic trait logic, armor slots, and evasion can seamlessly use it
      if (item.statImpact) {
        features.push({
          name: "Equipment Passive",
          activation_trigger: "passive",
          effect_target: "character",
          modifiers: {
            traits: item.statImpact,
            armor_slots:
              item.statImpact.armor_slots ??
              item.statImpact.armor_bonus ??
              item.statImpact.slot_armatura,
            evasion: item.statImpact.evasion ?? item.statImpact.Evasione,
          },
        });
      }
    });
    return features;
  }, [
    primaryWeaponOriginal,
    secondaryWeaponOriginal,
    rangedWeaponOriginal,
    char.activeArmor,
  ]);

  const computedTotalLevel = useMemo(() => {
    return char.classes && char.classes.length > 0 
      ? char.classes.reduce((acc, c) => acc + (c.level || 1), 0)
      : (char.level || 1);
  }, [char.classes, char.level]);

  const computedCharacterTraits = useMemo(() => {
    let baseTraits = { ...char.traits };
    equippedFeatures.forEach((feature: any) => {
      if (
        (!feature.activation_trigger ||
          feature.activation_trigger.toLowerCase().includes("passive")) &&
        feature.effect_target === "character"
      ) {
        if (feature.modifiers?.traits) {
          for (const [key, val] of Object.entries(feature.modifiers.traits)) {
            let engKey = key.toLowerCase();
            const capitalizedKey =
              key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
            if (TRAIT_MAP[capitalizedKey]) {
              engKey = TRAIT_MAP[capitalizedKey];
            }
            if (baseTraits[engKey] !== undefined) {
              baseTraits[engKey] += parseInt(val as string) || 0;
            }
          }
        }
      }
    });

    console.log("Computed Traits:", baseTraits);
    return baseTraits;
  }, [char.traits, equippedFeatures]);

  const handleToggleReckless = useCallback(() => {
    setChar((prev: any) => {
      const isCurrentlyReckless = !!prev.is_reckless;
      const updated = { ...prev, is_reckless: !isCurrentlyReckless };
      saveToSlot(updated);
      return updated;
    });
  }, [setChar, saveToSlot]);

  const handleToggleRage = useCallback(() => {
    setChar((prev: any) => {
      const isCurrentlyRaging = !!prev.is_raging;
      if (isCurrentlyRaging) {
        const updated = { ...prev, is_raging: false };
        saveToSlot(updated);
        return updated;
      } else {
        const maxRage = getMaxRageSlots(prev);
        const currentSlots =
          prev.rage_slots !== undefined ? prev.rage_slots : maxRage;
        if (currentSlots <= 0) {
          alert(
            "Non hai abbastanza usi di Ira rimasti! Completa un Riposo Lungo per ricaricarli.",
          );
          return prev;
        }
        const updated = {
          ...prev,
          is_raging: true,
          rage_slots: currentSlots - 1,
        };
        saveToSlot(updated);
        return updated;
      }
    });
  }, [saveToSlot]);

  const handleLongRest = useCallback(() => {
    setChar((prev: any) => {
      const updated = {
        ...prev,
        rage_slots: getMaxRageSlots(prev),
        is_raging: false,
        second_wind_used: false,
        action_surge_used: false,
        relentless_endurance_used: false,
        army_of_shadow_used: false,
        manifestare_eco_active: false,
        main_echo: { ...(prev.main_echo || { title: "Eco" }), counter: 1, dead: false },
        incarnazione_slots: undefined,
        customWeaponsBoxes: (prev.customWeaponsBoxes || []).map((b: any) => ({ ...b, used: false, dead: false, counter: 1 })),
        hp: {
          ...prev.hp,
          current: prev.hp?.max !== undefined ? prev.hp.max : 6,
        },
      };
      saveToSlot(updated);
      alert("Riposo Lungo completato!");
      return updated;
    });
  }, [saveToSlot]);

  const handleShortRest = useCallback(() => {
    setChar((prev: any) => {
      const healedStr = prompt(
        "Quanti Punti Ferita vuoi recuperare spendendo i Dadi Vita durante questo Riposo Breve?",
        "0",
      );
      if (healedStr === null) return prev;
      const healed = parseInt(healedStr, 10) || 0;

      const currentHP = prev.hp?.current !== undefined ? prev.hp.current : 6;
      const maxHP = prev.hp?.max !== undefined ? prev.hp.max : 6;
      const newHP = Math.min(maxHP, currentHP + healed);

      const updated = {
        ...prev,
        second_wind_used: false,
        action_surge_used: false,
        customWeaponsBoxes: (prev.customWeaponsBoxes || []).map((b: any) => ({ ...b, used: false, counter: 1 })),
        hp: {
          ...prev.hp,
          current: newHP,
        },
      };
      saveToSlot(updated);
      alert(`Riposo Breve completato! Hai recuperato ${healed} Punti Ferita e ripristinato i privilegi a ricarica breve.`);
      return updated;
    });
  }, [saveToSlot]);

    const getWeaponModifiers = useCallback((w: any) => {
    let attackBonus = 0;
    let damageBonus = 0;
    let attackFeatureName = "";
    let offhandModifierAllow = false;
    
    if (!w || !char.featureChoices || !fetchedFightingStyles) {
      return { attackBonus, damageBonus, attackFeatureName, offhandModifierAllow };
    }

    const rawProps = w.properties || w.originalCard?.raw?.properties || [];
    const properties = Array.isArray(rawProps) ? rawProps : (typeof rawProps === 'string' ? rawProps.split(',') : []);
    const typeStr = (w.type || w.originalCard?.raw?.type || "").toLowerCase();
    const isRanged = w.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
        const lower = p.trim().toLowerCase();
        return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
    });
    const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));
    const isTwoHandedProp = properties.some((p: string) => p.trim().toLowerCase().includes("due mani"));
    const isTwoHandedMode = char.weaponModes?.[w.id] || false;
    const isTwoHanded = isTwoHandedProp || isTwoHandedMode;
    const activeWeapons = char.weapons?.filter((weapon: any) => {
        if (weapon.activeSlot !== "primary" && weapon.activeSlot !== "secondary") return false;
        const cat = (weapon.category || weapon.originalCard?.raw?.category || "").toLowerCase();
        const typeStr = (weapon.type || weapon.originalCard?.raw?.type || "").toLowerCase();
        const wName = (weapon.name || "").toLowerCase();
        if (cat.includes("scudo") || typeStr.includes("scudo") || wName.includes("scudo")) return false;
        return true;
    }) || [];
    
    const selectedStyles = Object.values(char.featureChoices);
    fetchedFightingStyles.forEach((style: any) => {
      if (selectedStyles.includes(style.name) && style.system_modifiers) {
        const mods = style.system_modifiers;
        
        if (mods.offhand_modifier_allow) {
            offhandModifierAllow = true;
        }

        // Attack Bonus (Tiro, etc.)
        if (mods.attack_bonus) {
          const wTypeRestriction = mods.weapon_type_restriction;
          if (!wTypeRestriction || (wTypeRestriction === 'distanza' && isRanged) || (wTypeRestriction === 'mischia' && isMelee)) {
            attackBonus += mods.attack_bonus;
            attackFeatureName = attackFeatureName ? attackFeatureName + " & " + style.name : style.name;
          }
        }
        
        // Damage Bonus (Duellare, etc.)
        if (mods.damage_bonus) {
          const restrict = mods.weapon_restriction;
          if (!restrict || (restrict === 'one_handed_melee_only' && isMelee && !isTwoHanded && activeWeapons.length === 1)) {
            damageBonus += mods.damage_bonus;
          }
        }
      }
    });

    return { attackBonus, damageBonus, attackFeatureName, offhandModifierAllow };
  }, [char.featureChoices, fetchedFightingStyles, char.weapons]);

  const calculateTotalEvasion = useCallback(() => {
    const isBarbarian = char.classes?.some((c: any) => {
      const name = (c.name || "").toLowerCase().trim();
      return name === "barbaro" || name.includes("barbarian");
    });
    const hasArmor =
      char.activeArmor &&
      char.activeArmor.name &&
      char.activeArmor.name.toLowerCase() !== "nessuna" &&
      char.activeArmor.name.toLowerCase() !== "nessuno" &&
      char.activeArmor.name.toLowerCase() !== "none";

    const agilityVal = Number(
      computedCharacterTraits?.agility !== undefined
        ? computedCharacterTraits.agility
        : char.traits?.agility !== undefined
          ? char.traits.agility
          : 0,
    );
    const agilityScore = getDnDScore(agilityVal);
    const agilityMod = getDnDModifier(agilityScore);

    const finesseVal = Number(
      computedCharacterTraits?.finesse !== undefined
        ? computedCharacterTraits.finesse
        : char.traits?.finesse !== undefined
          ? char.traits.finesse
          : 0,
    );
    const finesseScore = getDnDScore(finesseVal);
    const finesseMod = getDnDModifier(finesseScore);

    let baseEvasion = 10 + agilityMod;

    if (isBarbarian && !hasArmor) {
      baseEvasion = 10 + agilityMod + finesseMod;
    }

    let modEquip = 0;

    const equipments = [
      primaryWeaponOriginal,
      secondaryWeaponOriginal,
      char.activeArmor,
    ].filter(Boolean);

    const findEvasionMod = (obj: any, seen = new Set<any>()): number => {
      if (!obj || typeof obj !== "object" || seen.has(obj)) return 0;
      seen.add(obj);
      let total = 0;
      for (const [key, val] of Object.entries(obj)) {
        if (val == null) continue;
        const lowerKey = key.toLowerCase();
        if (lowerKey === "evasion" || lowerKey === "evasione") {
          if (typeof val === "number") total += val;
          else if (typeof val === "string" && !isNaN(parseInt(val, 10)))
            total += parseInt(val, 10);
        } else if (typeof val === "object") {
          total += findEvasionMod(val, seen);
        }
      }
      return total;
    };

    equipments.forEach((item: any) => {
      let itemMod = 0;

      if (item.originalCard?.raw) {
        itemMod += findEvasionMod(item.originalCard.raw);
      }

      if (itemMod === 0 && item.statImpact) {
        if (item.statImpact.evasion !== undefined) {
          itemMod += parseInt(item.statImpact.evasion as string, 10) || 0;
        } else if (item.statImpact.Evasione !== undefined) {
          itemMod += parseInt(item.statImpact.Evasione as string, 10) || 0;
        }
      }

      modEquip += itemMod;
    });

    let fightingStyleAcBonus = 0;
    if (hasArmor && char.featureChoices && fetchedFightingStyles) {
      const selectedStyles = Object.values(char.featureChoices);
      fetchedFightingStyles.forEach(style => {
        if (selectedStyles.includes(style.name) && style.system_modifiers?.ac_bonus) {
          fightingStyleAcBonus += style.system_modifiers.ac_bonus;
        }
      });
    }

    return { total: baseEvasion + modEquip + fightingStyleAcBonus, base: baseEvasion, mod: modEquip + fightingStyleAcBonus };
  }, [
    computedCharacterTraits.agility,
    computedCharacterTraits.finesse,
    primaryWeaponOriginal,
    secondaryWeaponOriginal,
    char.activeArmor,
    char.classes,
    char.featureChoices,
    fetchedFightingStyles,
  ]);

  const effEvasion = calculateTotalEvasion().total;
  
  const fightingStyleAcBonus = useMemo(() => {
    let bonus = 0;
    const isBarbarian = char.classes?.some((c: any) => {
      const name = (c.name || "").toLowerCase().trim();
      return name === "barbaro" || name.includes("barbarian");
    });
    const hasArmor =
      char.activeArmor &&
      char.activeArmor.name &&
      char.activeArmor.name.toLowerCase() !== "nessuna" &&
      char.activeArmor.name.toLowerCase() !== "nessuno" &&
      char.activeArmor.name.toLowerCase() !== "none";
      
    if (hasArmor && char.featureChoices && fetchedFightingStyles) {
      const selectedStyles = Object.values(char.featureChoices);
      fetchedFightingStyles.forEach((style: any) => {
        if (selectedStyles.includes(style.name) && style.system_modifiers?.ac_bonus) {
          bonus += style.system_modifiers.ac_bonus;
        }
      });
    }
    return bonus;
  }, [char.activeArmor, char.featureChoices, fetchedFightingStyles, char.classes]);

  const isBarbarian = useMemo(() => {
    return char.classes?.some((c: any) => {
      const name = (c.name || "").toLowerCase().trim();
      return name === "barbaro" || name.includes("barbarian");
    });
  }, [char.classes]);

  const hasArmor = useMemo(() => {
    return (
      char.activeArmor &&
      char.activeArmor.name &&
      char.activeArmor.name.toLowerCase() !== "nessuna" &&
      char.activeArmor.name.toLowerCase() !== "nessuno" &&
      char.activeArmor.name.toLowerCase() !== "none"
    );
  }, [char.activeArmor]);

  const effArmorSlotsMax = useMemo(() => {
    let maxSlots = char.armorSlots.max || 0;
    equippedFeatures.forEach((feature: any) => {
      // Check for legacy/general armor slots modifiers
      if (
        (!feature.activation_trigger ||
          feature.activation_trigger.toLowerCase().includes("passive")) &&
        feature.effect_target === "character"
      ) {
        const armorSlotsModifier =
          feature.modifiers?.armor_slots ??
          feature.modifiers?.slot_armatura ??
          feature.modifiers?.armorSlots;
        if (armorSlotsModifier !== undefined) {
          maxSlots += parseInt(armorSlotsModifier as string) || 0;
        }
      }

      // Check for stat_impact armor_bonus
      const armorBonus = feature.modifiers?.stat_impact?.armor_bonus;
      if (armorBonus !== undefined) {
        maxSlots += parseInt(armorBonus as string) || 0;
      }
    });
    return Math.max(0, maxSlots);
  }, [char.armorSlots.max, equippedFeatures]);

  const getItemArmorSlots = useCallback((item: any) => {
    if (!item) return 0;
    let slots = 0;
    if (item.baseScore !== undefined) slots += item.baseScore;

    let itemFeatures = [];
    if (
      item.originalCard?.raw?.features &&
      Array.isArray(item.originalCard.raw.features)
    ) {
      itemFeatures.push(...item.originalCard.raw.features);
    } else if (
      item.originalCard?.raw?.feature &&
      typeof item.originalCard.raw.feature === "object"
    ) {
      itemFeatures.push(item.originalCard.raw.feature);
    }

    if (item.statImpact) {
      itemFeatures.push({
        modifiers: {
          armor_slots:
            item.statImpact.armor_slots ??
            item.statImpact.armor_bonus ??
            item.statImpact.slot_armatura,
        },
      });
    }

    itemFeatures.forEach((feature: any) => {
      if (!feature) return;
      const armorSlotsModifier =
        feature.modifiers?.armor_slots ??
        feature.modifiers?.slot_armatura ??
        feature.modifiers?.armorSlots;
      if (armorSlotsModifier !== undefined) {
        slots += parseInt(armorSlotsModifier as string) || 0;
      }

      const armorBonus = feature.modifiers?.stat_impact?.armor_bonus;
      if (armorBonus !== undefined) {
        slots += parseInt(armorBonus as string) || 0;
      }
    });

    return Math.max(0, slots);
  }, []);

  const shieldDurability = useMemo(() => {
    const max = getItemArmorSlots(secondaryWeaponOriginal);
    const broken = Math.min(char.armorSlots.current, max);
    return { max, broken };
  }, [secondaryWeaponOriginal, char.armorSlots.current, getItemArmorSlots]);

  const armorDurability = useMemo(() => {
    // To accommodate any character trait modifiers, we consider the armor's max to be whatever is left
    const shieldMax = getItemArmorSlots(secondaryWeaponOriginal);
    const max = Math.max(0, effArmorSlotsMax - shieldMax);
    const broken = Math.max(0, char.armorSlots.current - shieldMax);
    return { max, broken };
  }, [
    effArmorSlotsMax,
    secondaryWeaponOriginal,
    char.armorSlots.current,
    getItemArmorSlots,
  ]);

  const checkWeaponCompetence = (w: any): boolean => {
    if (!w) return false;
    const profs = char.customProficiencies !== undefined
      ? char.customProficiencies
      : (char.customProficienciesAndLanguages || []).filter((x: string) => !x.toLowerCase().includes("lingua"));

    const lowercaseProfs = profs.map((p: string) => p.toLowerCase().trim());
    
    const wName = (w.name || "").toLowerCase();
    const wCategory = (w.category || "").toLowerCase();
    const wType = (w.originalCard?.type || "").toLowerCase();
    
    for (const prof of lowercaseProfs) {
      if (prof === "armi semplici" && (wCategory.includes("semplic") || wType.includes("semplic"))) {
        return true;
      }
      if (prof === "armi da guerra" && (wCategory.includes("guerra") || wType.includes("guerra"))) {
        return true;
      }
      if (wCategory.includes(prof) || wType.includes(prof) || wName.includes(prof)) {
        return true;
      }
    }

    const isBarbarian = char.classes?.some((c: any) => {
      const name = (c.name || "").toLowerCase().trim();
      return name === "barbaro" || name.includes("barbarian");
    });
    if (isBarbarian) {
      return true;
    }

    return false;
  };

  const rollAttack = (w: any, isEchoAttack: boolean = false) => {
    if (!w) return;
    const rawVal = computedCharacterTraits[w.trait] || 0;
    let baseMod = getDnDModifier(getDnDScore(rawVal));

    let bonus = 0;
    let featureName = "";

    if (!isEchoAttack) {
      bonus =
        w.attackModifierBonus ||
        w.originalCard?.raw?.combat_logic?.attack_modifier_bonus ||
        0;

      // Find matching feature name if it exists, otherwise default to "Affidabile"
      featureName = "Affidabile";
      if (bonus !== 0 && w.originalCard?.raw?.features) {
        const featureWithBonus = w.originalCard.raw.features.find(
          (f: any) => f.combat_logic?.attack_modifier_bonus,
        );
        if (featureWithBonus && featureWithBonus.name) {
          featureName = featureWithBonus.name;
        }
      } else if (bonus !== 0 && w.originalCard?.raw?.featureName) {
        featureName = w.originalCard.raw.featureName;
      } else if (bonus === 0) {
        featureName = "";
      }
    }

    const profBonus = char.proficiency?.current || 2;
    
    const rawProps = w.properties || w.originalCard?.raw?.properties || [];
    const properties = Array.isArray(rawProps) ? rawProps : (typeof rawProps === 'string' ? rawProps.split(',') : []);
    const typeStr = (w.type || w.originalCard?.raw?.type || "").toLowerCase();
    const isRanged = w.activeSlot === 'ranged' || typeStr.includes("distanza") || properties.some((p: string) => {
        const lower = p.trim().toLowerCase();
        return lower.includes("distanza") || lower.includes("munizioni") || lower.includes("gettata");
    });
    const isMelee = !isRanged || typeStr.includes("mischia") || properties.some((p: string) => p.trim().toLowerCase().includes("mischia"));
    
    const { attackBonus, attackFeatureName } = getWeaponModifiers(w);
    baseMod += attackBonus; // Add to base modifier
    if (attackFeatureName) {
      featureName = featureName ? featureName + " & " + attackFeatureName : attackFeatureName;
    }

    setDiceModal({
      open: true,
      trait: isEchoAttack ? (isEchoAttack === "main" ? `Attacco Eco` : `Attacco Ombra`) : (REVERSE_TRAIT_MAP[w.trait] || w.trait),
      mod: baseMod,
      featureBonus: bonus,
      featureName: featureName,
      proficiencyBonus: profBonus,
      weaponName: isEchoAttack ? (isEchoAttack === "main" ? "dell'Eco" : "dell'Ombra") : w.name,
      weaponId: w.id,
      isAttack: true,
      weaponTrait: w.trait,
      isMeleeWeapon: isMelee,
      isEcho: isEchoAttack,
    });
  };

  const primaryWeapon = useMemo(() => {
    if (!primaryWeaponOriginal) return undefined;
    let weapon = {
      ...primaryWeaponOriginal,
      damageRows: [...(primaryWeaponOriginal.damageRows || [])].map(
        (r: any) => ({ ...r }),
      ),
    };

    // Finesse Override
    const cLogic =
      weapon.originalCard?.raw?.combat_logic || weapon.raw?.combat_logic;
    const rData = weapon.originalCard?.raw || weapon.raw || {};
    const hasFinesse = !!(cLogic?.finesse_options || rData?.finesse_options);
    if (hasFinesse) {
      const selectedTrait = char.weaponTraits?.[weapon.id] || "Forza";
      weapon.trait = selectedTrait === "Destrezza" ? "agility" : "strength";
    }

    // Versatile Override
    const hasVersatile = !!(
      cLogic?.versatile_options || rData?.versatile_options
    );
    const inTwoHandedMode = char.weaponModes?.[weapon.id] || false;
    if (hasVersatile && inTwoHandedMode) {
      const alternativeDamage =
        cLogic?.versatile_options?.two_handed_damage_dice ||
        rData?.versatile_options?.two_handed_damage_dice ||
        "1d10";
      const match = alternativeDamage.match(
        /(?:(\d+)\s*)?[dD](\d+)(?:\s*\+\s*(\d+))?/,
      );
      if (match) {
        weapon.damageRows = [
          {
            count: match[1] ? parseInt(match[1]) : 1,
            die: `d${match[2]}`,
            mod: match[3] ? parseInt(match[3]) : 0,
            type: weapon.damageRows?.[0]?.type || "fis",
          },
        ];
      }
    }

    equippedFeatures.forEach((feature: any) => {
      if (
        (!feature.activation_trigger ||
          feature.activation_trigger.toLowerCase().includes("passive")) &&
        feature.effect_target === "primary_weapon"
      ) {
        let match = true;
        if (feature.target_requirements) {
          for (const [key, value] of Object.entries(
            feature.target_requirements,
          )) {
            if (primaryWeaponOriginal.originalCard?.raw?.[key] !== value) {
              match = false;
              break;
            }
          }
        }
        if (match && feature.modifiers) {
          const damageMod = parseInt(
            feature.modifiers.damage_flat_bonus ||
              feature.modifiers.damage_modifier ||
              feature.modifiers.damage ||
              0,
          );
          if (damageMod && weapon.damageRows.length > 0) {
            weapon.damageRows[0].mod2 =
              (weapon.damageRows[0].mod2 || 0) + damageMod;
          }
        }
      }
    });
    return weapon;
  }, [
    primaryWeaponOriginal,
    equippedFeatures,
    char.weaponTraits,
    char.weaponModes,
  ]);

  const secondaryWeapon = useMemo(() => {
    if (!secondaryWeaponOriginal) return undefined;
    let weapon = {
      ...secondaryWeaponOriginal,
      damageRows: [...(secondaryWeaponOriginal.damageRows || [])].map(
        (r: any) => ({ ...r }),
      ),
    };

    // Finesse Override
    const cLogic =
      weapon.originalCard?.raw?.combat_logic || weapon.raw?.combat_logic;
    const rData = weapon.originalCard?.raw || weapon.raw || {};
    const hasFinesse = !!(cLogic?.finesse_options || rData?.finesse_options);
    if (hasFinesse) {
      const selectedTrait = char.weaponTraits?.[weapon.id] || "Forza";
      weapon.trait = selectedTrait === "Destrezza" ? "agility" : "strength";
    }

    // Versatile Override
    const hasVersatile = !!(
      cLogic?.versatile_options || rData?.versatile_options
    );
    const inTwoHandedMode = char.weaponModes?.[weapon.id] || false;
    if (hasVersatile && inTwoHandedMode) {
      const alternativeDamage =
        cLogic?.versatile_options?.two_handed_damage_dice ||
        rData?.versatile_options?.two_handed_damage_dice ||
        "1d10";
      const match = alternativeDamage.match(
        /(?:(\d+)\s*)?[dD](\d+)(?:\s*\+\s*(\d+))?/,
      );
      if (match) {
        weapon.damageRows = [
          {
            count: match[1] ? parseInt(match[1]) : 1,
            die: `d${match[2]}`,
            mod: match[3] ? parseInt(match[3]) : 0,
            type: weapon.damageRows?.[0]?.type || "fis",
          },
        ];
      }
    }
    return weapon;
  }, [secondaryWeaponOriginal, char.weaponTraits, char.weaponModes]);

  const rangedWeapon = useMemo(() => {
    if (!rangedWeaponOriginal) return undefined;
    let weapon = {
      ...rangedWeaponOriginal,
      damageRows: [...(rangedWeaponOriginal.damageRows || [])].map(
        (r: any) => ({ ...r }),
      ),
    };

    // Finesse Override
    const cLogic =
      weapon.originalCard?.raw?.combat_logic || weapon.raw?.combat_logic;
    const rData = weapon.originalCard?.raw || weapon.raw || {};
    const hasFinesse = !!(cLogic?.finesse_options || rData?.finesse_options);
    if (hasFinesse) {
      const selectedTrait = char.weaponTraits?.[weapon.id] || "Forza";
      weapon.trait = selectedTrait === "Destrezza" ? "agility" : "strength";
    }

    // Versatile Override
    const hasVersatile = !!(
      cLogic?.versatile_options || rData?.versatile_options
    );
    const inTwoHandedMode = char.weaponModes?.[weapon.id] || false;
    if (hasVersatile && inTwoHandedMode) {
      const alternativeDamage =
        cLogic?.versatile_options?.two_handed_damage_dice ||
        rData?.versatile_options?.two_handed_damage_dice ||
        "1d10";
      const match = alternativeDamage.match(
        /(?:(\d+)\s*)?[dD](\d+)(?:\s*\+\s*(\d+))?/,
      );
      if (match) {
        weapon.damageRows = [
          {
            count: match[1] ? parseInt(match[1]) : 1,
            die: `d${match[2]}`,
            mod: match[3] ? parseInt(match[3]) : 0,
            type: weapon.damageRows?.[0]?.type || "fis",
          },
        ];
      }
    }
    return weapon;
  }, [rangedWeaponOriginal, char.weaponTraits, char.weaponModes]);

  const isWeaponTwoHanded = useCallback(
    (w: any) => {
      if (!w) return false;
      const gripLower = (w.grip || "").toLowerCase();
      const origGripLower = (
        w.originalCard?.raw?.combat_logic?.grip || ""
      ).toLowerCase();
      const rawGripLower = (w.raw?.combat_logic?.grip || "").toLowerCase();

      const hasTwoHandedGrip =
        gripLower.includes("due mani") ||
        origGripLower.includes("due mani") ||
        rawGripLower.includes("due mani");

      const hasTwoHandedProp =
        (w.properties || []).some((p: string) =>
          p.toLowerCase().includes("due mani"),
        ) ||
        (w.originalCard?.raw?.properties || []).some((p: string) =>
          p.toLowerCase().includes("due mani"),
        ) ||
        (w.raw?.properties || []).some((p: string) =>
          p.toLowerCase().includes("due mani"),
        ) ||
        (w.raw?.combat_logic?.properties || []).some((p: string) =>
          p.toLowerCase().includes("due mani"),
        ) ||
        (w.originalCard?.raw?.combat_logic?.properties || []).some(
          (p: string) => p.toLowerCase().includes("due mani"),
        );

      const isVersatile = !!(
        w.originalCard?.raw?.combat_logic?.versatile_options ||
        w.raw?.combat_logic?.versatile_options
      );
      const isVersatileTwoHanded =
        isVersatile && char.weaponModes?.[w.id] === true;

      const isAmmo = !!(
        (w.properties || []).some(
          (p: string) =>
            p.toLowerCase().includes("munizion") ||
            p.toLowerCase().includes("ammunition"),
        ) ||
        (w.originalCard?.raw?.combat_logic?.properties || []).some(
          (p: string) =>
            p.toLowerCase().includes("munizion") ||
            p.toLowerCase().includes("ammunition"),
        ) ||
        (w.originalCard?.raw?.properties || []).some(
          (p: string) =>
            p.toLowerCase().includes("munizion") ||
            p.toLowerCase().includes("ammunition"),
        ) ||
        (w.raw?.properties || []).some(
          (p: string) =>
            p.toLowerCase().includes("munizion") ||
            p.toLowerCase().includes("ammunition"),
        ) ||
        w.originalCard?.raw?.combat_logic?.requires_ammunition ||
        w.raw?.combat_logic?.requires_ammunition
      );
      const isHandCrossbow = (w.name || "")
        .toLowerCase()
        .includes("balestra a mano");
      const treatedAsTwoHanded = isAmmo && !isHandCrossbow;

      return (
        hasTwoHandedGrip ||
        hasTwoHandedProp ||
        isVersatileTwoHanded ||
        treatedAsTwoHanded
      );
    },
    [char.weaponModes],
  );

  const isPrimaryTwoHanded = useMemo(
    () => isWeaponTwoHanded(primaryWeapon),
    [primaryWeapon, isWeaponTwoHanded],
  );
  const isSecondaryTwoHanded = useMemo(
    () => isWeaponTwoHanded(secondaryWeapon),
    [secondaryWeapon, isWeaponTwoHanded],
  );

  const isTwoHanded = isPrimaryTwoHanded;

  return (
    <>
      <style>{CUSTOM_STYLES}</style>
      <div className="w-full h-full bg-[#0a0a0a] text-gray-200 overflow-hidden select-none flex flex-col">
        <nav className="shrink-0 h-14 bg-black/60 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 sm:px-6 shadow-2xl z-50 relative">
          <div className="w-10 shrink-0">
            {navigationHistory.length > 0 &&
              !selectedCompanionId &&
              !selectedNpcId && (
                <button
                  onClick={() => {
                    const last =
                      navigationHistory[navigationHistory.length - 1];
                    setNavigationHistory((prev) => prev.slice(0, -1));
                    if (last.type === "npc") {
                      setSelectedCompanionId(null);
                      setSelectedNpcId(last.id || null);
                    } else if (last.type === "companion") {
                      setSelectedNpcId(null);
                      setSelectedCompanionId(last.id || null);
                    } else if (last.type === "tab") {
                      setSelectedNpcId(null);
                      setSelectedCompanionId(null);
                      if (last.tabId) setActiveTab(last.tabId as any);
                    }
                  }}
                  className="flex items-center justify-center w-10 h-10 -ml-2 text-white/40 hover:text-white transition-colors rounded-full hover:bg-white/5"
                  title="Indietro"
                >
                  <ChevronLeft size={24} />
                </button>
              )}
          </div>

          {/* Icons row aligned perfectly to the center axis of the screen */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 h-full max-w-[calc(100vw-120px)] overflow-x-auto scrollbar-hide py-1">
            {/* Nuova icona Home */}
            <button
              onClick={handleBack}
              title="Home"
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 self-center"
            >
              <Home className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
            </button>

            {[
              {
                id: "profile",
                icon: (
                  <User className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                ),
              },
              {
                id: "sheet",
                icon: (
                  <ScrollText className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                ),
              },
              {
                id: "dice",
                icon: (
                  <Dices className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                ),
                action: () => setShowDiceRollerModal(true),
              },
              {
                id: "inventory",
                icon: (
                  <Backpack className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                ),
              },
              {
                id: "npcs",
                icon: (
                  <span className="font-cinzel font-[900] text-[10px] sm:text-[11px] leading-none">
                    NPC
                  </span>
                ),
              },
              {
                id: "sessions",
                icon: (
                  <Book className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                ),
              },
            ].map((tab: any) => (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.action) {
                    tab.action();
                  } else if (!tab.disabled) {
                    setNavigationHistory([]);
                    setActiveTab(tab.id as any);
                  }
                }}
                className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border self-center ${
                  activeTab === tab.id && !tab.action
                    ? "bg-yellow-600 text-black border-yellow-600 shadow-[0_0_10px_rgba(202,138,4,0.3)] z-20"
                    : tab.disabled
                      ? "bg-white/[0.02] border-white/5 text-white/[0.05] cursor-default"
                      : "bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10"
                }`}
              >
                {tab.icon}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 z-20">
            {/* Tasto Riposo Breve */}
            <button
              onClick={handleShortRest}
              title="Esegui un Riposo Breve per spendere Dadi Vita"
              className="px-2.5 sm:px-3 h-8 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 self-center cursor-pointer shadow-sm shadow-black/10"
            >
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider font-sans">
                Riposo Breve
              </span>
            </button>

            {/* Tasto Riposo Lungo */}
            <button
              onClick={handleLongRest}
              title="Esegui un Riposo Lungo per curarti e ripristinare slot Ira"
              className="px-2.5 sm:px-3 h-8 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 self-center cursor-pointer shadow-sm shadow-black/10"
            >
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider font-sans">
                Riposo Lungo
              </span>
            </button>

            <button
              onClick={handleToggleEdit}
              className={`p-2 transition-all rounded-full shrink-0 ${isEditMode ? "bg-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.4)]" : "text-white/40 hover:text-yellow-600 hover:bg-white/5"}`}
            >
              {isEditMode ? <Unlock size={18} /> : <Lock size={18} />}
            </button>
          </div>
        </nav>

        <div className="flex-1 overflow-hidden flex flex-col max-w-md md:max-w-5xl lg:max-w-6xl mx-auto w-full transition-all duration-300">
          <div className="border-b border-yellow-600/10 w-full shrink-0" />

          <div
            ref={scrollContainerRef}
            className={`flex-1 hide-scrollbar pt-3 px-3 pb-2 space-y-2 ${activeTab === "profile" || activeTab === "cards" || activeTab === "inventory" ? "overflow-hidden" : "overflow-y-auto"}`}
          >
            {activeTab === "profile" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={
                  isWideScreen
                    ? "flex flex-row gap-6 w-full h-full pb-0 items-stretch overflow-hidden px-2 md:px-4"
                    : `flex flex-col pb-0 ${!isCompanionsOpen ? "h-full justify-between" : "h-full gap-2"}`
                }
              >
                {(!isCompanionsOpen || isWideScreen) && (
                  <div
                    className={
                      isWideScreen
                        ? "flex-[1.2] flex flex-col min-h-0 justify-between relative overflow-hidden"
                        : "flex-grow flex flex-col min-h-0"
                    }
                  >
                    <div
                      className={
                        isWideScreen
                          ? `${isEditMode ? "h-auto py-1.5" : "h-[60px]"} shrink-0 text-center z-10 relative px-2 mb-1 max-w-full overflow-hidden flex flex-col justify-center`
                          : "shrink-0 text-center z-10 relative px-2 mb-1 max-w-full overflow-hidden"
                      }
                    >
                      {isEditMode ? (
                        <input
                          value={char.name}
                          onChange={(e) => update("name", e.target.value)}
                          onFocus={(e) => e.target.select()}
                          className="font-cinzel text-white font-bold text-3xl w-full bg-transparent text-center border-b border-yellow-600/40 mb-0.5 outline-none uppercase tracking-wide"
                        />
                      ) : (
                        <h1
                          title={char.name}
                          className="font-cinzel text-white font-bold text-4xl mb-0.5 tracking-tight drop-shadow-lg truncate whitespace-nowrap"
                        >
                          {char.name}
                        </h1>
                      )}
                      {isEditMode ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full px-1 mt-2.5">
                          {/* RAZZA Selector */}
                          <div className="flex flex-col items-center justify-center bg-black/40 border border-white/10 rounded-xl py-1 px-1.5 relative transition-all duration-300 hover:border-yellow-600/30 group overflow-hidden">
                            <span className="text-[6.5px] font-black tracking-widest text-yellow-600/60 uppercase select-none mb-0.5">
                              Razza
                            </span>
                            <div className="flex items-center justify-between w-full overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  update(
                                    "heritage",
                                    getNextValue(
                                      DND_RACES,
                                      char.heritage || "",
                                      "prev",
                                    ),
                                  )
                                }
                                className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                              >
                                <ChevronLeft size={11} />
                              </button>
                              <MarqueeText>{char.heritage || "Umano"}</MarqueeText>
                              <button
                                type="button"
                                onClick={() =>
                                  update(
                                    "heritage",
                                    getNextValue(
                                      DND_RACES,
                                      char.heritage || "",
                                      "next",
                                    ),
                                  )
                                }
                                className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                              >
                                <ChevronRight size={11} />
                              </button>
                            </div>
                          </div>
                          {/* BACKGROUND Selector */}
                          <div className="flex flex-col items-center justify-center bg-black/40 border border-white/10 rounded-xl py-1 px-1.5 relative transition-all duration-300 hover:border-yellow-600/30 group overflow-hidden">
                            <span className="text-[6.5px] font-black tracking-widest text-yellow-600/60 uppercase select-none mb-0.5">
                              Background
                            </span>
                            <div className="flex items-center justify-between w-full overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  update(
                                    "community",
                                    getNextValue(
                                      DND_BACKGROUNDS,
                                      char.community || "",
                                      "prev",
                                    ),
                                  )
                                }
                                className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                              >
                                <ChevronLeft size={11} />
                              </button>
                              <MarqueeText>{char.community || "Accolito"}</MarqueeText>
                              <button
                                type="button"
                                onClick={() =>
                                  update(
                                    "community",
                                    getNextValue(
                                      DND_BACKGROUNDS,
                                      char.community || "",
                                      "next",
                                    ),
                                  )
                                }
                                className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                              >
                                <ChevronRight size={11} />
                              </button>
                            </div>
                          </div>
                          
                          {(char.classes?.length ? char.classes : [{name: "Guerriero", level: char.level || 1, subclass: char.subclass || "Generico"}]).map((cls: any, index: number) => (
                            <React.Fragment key={index}>
                              {index > 0 && <div className="hidden sm:block sm:col-span-2"></div>}
                              {/* CLASSE Selector */}
                              <div className="flex flex-col items-center justify-center bg-black/40 border border-white/10 rounded-xl py-1 px-1.5 relative transition-all duration-300 hover:border-yellow-600/30 group overflow-hidden">
                                <span className="text-[6.5px] font-black tracking-widest text-yellow-600/60 uppercase select-none mb-0.5">
                                  Classe {char.classes?.length > 1 ? index + 1 : ""}
                                </span>
                                <div className="flex items-center justify-between w-full overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => handleClassChange("prev", index)}
                                    className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                                  >
                                    <ChevronLeft size={11} />
                                  </button>
                                  <MarqueeText>{cls.name || "Guerriero"} Liv. {cls.level || 1}</MarqueeText>
                                  <button
                                    type="button"
                                    onClick={() => handleClassChange("next", index)}
                                    className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                                  >
                                    <ChevronRight size={11} />
                                  </button>
                                </div>
                              </div>
                              {/* SOTTOCLASSE Selector */}
                              <div className="flex flex-col items-center justify-center bg-black/40 border border-white/10 rounded-xl py-1 px-1.5 relative transition-all duration-300 hover:border-yellow-600/30 group overflow-hidden">
                                <span className="text-[6.5px] font-black tracking-widest text-yellow-600/60 uppercase select-none mb-0.5">
                                  Sottoclasse {char.classes?.length > 1 ? index + 1 : ""}
                                </span>
                                <div className="flex items-center justify-between w-full overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => handleSubclassChange("prev", index)}
                                    className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                                  >
                                    <ChevronLeft size={11} />
                                  </button>
                                  <MarqueeText>{cls.subclass || "Generico"}</MarqueeText>
                                  <button
                                    type="button"
                                    onClick={() => handleSubclassChange("next", index)}
                                    className="text-white/40 hover:text-yellow-600 transition-colors p-0.5 hover:bg-white/[0.04] rounded flex items-center justify-center shrink-0"
                                  >
                                    <ChevronRight size={11} />
                                  </button>
                                </div>
                              </div>
                            </React.Fragment>
                          ))}
                        </div>
                      ) : (
                        <div
                          title={`${char.heritage} — ${char.community} — ${char.classes?.map((c: any) => `${c.name} Liv. ${c.level || 1}`).join(" / ")}`}
                          className="text-[8.5px] sm:text-[9px] uppercase tracking-widest font-black text-yellow-600/90 leading-relaxed truncate px-1 whitespace-nowrap"
                        >
                          {char.heritage || "Razza"} —{" "}
                          {char.community || "Background"} —{" "}
                          {char.classes?.map((c: any) => `${c.name} Liv. ${c.level || 1}`).join(" / ") || "Classe Liv. 1"}
                        </div>
                      )}
                    </div>

                    <div className="w-full relative flex items-center justify-center flex-1 min-h-0 aspect-[3/4] md:aspect-auto">
                      <div className="relative flex items-center justify-center w-full h-full p-1">
                        <img
                          ref={imgCallbackRef}
                          referrerPolicy="no-referrer"
                          src={
                            char.charImg ||
                            "https://placehold.co/800x600/1a1a1a/666666?text=CARICA+IMMAGINE"
                          }
                          className="block w-full h-full object-cover rounded-2xl border-2 border-yellow-600/40 bg-black/20 shadow-[0_0_50px_rgba(0,0,0,0.7)]"
                        />
                        {imgSize.width > 0 && imgSize.height > 0 && (
                          <div
                            className="absolute pointer-events-none"
                            style={{
                              width: imgSize.width,
                              height: imgSize.height,
                              top: "50%",
                              left: "50%",
                              transform: "translate(-50%, -50%)",
                            }}
                          >
                            {isEditMode && (
                              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center cursor-pointer pointer-events-auto z-10 rounded-2xl border-2 border-transparent">
                                <ImageIcon
                                  className="text-yellow-600"
                                  size={32}
                                />
                                <input
                                  type="file"
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                  accept="image/*"
                                  onChange={(e: any) => {
                                    if (e.target.files[0]) {
                                      processImage(e.target.files[0], (data) =>
                                        update("charImg", data),
                                      );
                                    }
                                  }}
                                />
                              </div>
                            )}
                            <div className="absolute bottom-2 right-2 pointer-events-auto bg-black/80 border border-yellow-600/40 rounded-br-[14px] rounded-tl-xl rounded-tr-sm rounded-bl-sm overflow-hidden flex flex-col items-center justify-center p-1.5 min-w-[3rem] shadow-[0_0_10px_rgba(0,0,0,0.8)] backdrop-blur-md z-20">
                              <span className="text-[7px] font-black uppercase text-yellow-600 tracking-widest leading-tight mb-0.5 mt-0.5">
                                Livello
                              </span>
                              {isEditMode ? (
                                <div className="flex items-center justify-center gap-1.5 px-0.5 pb-0.5">
                                  <button
                                    onClick={() => setLevelModalState("down")}
                                    className="text-white/40 hover:text-white pb-px active:scale-90 font-mono text-xs w-4 h-4 flex items-center justify-center"
                                  >
                                    -
                                  </button>
                                  <span className="text-[13px] font-cinzel font-bold text-white">
                                    {computedTotalLevel}
                                  </span>
                                  <button
                                    onClick={() => setLevelModalState("up")}
                                    className="text-white/40 hover:text-white pb-px active:scale-95 font-mono text-xs w-4 h-4 flex items-center justify-center"
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[13px] font-cinzel font-bold text-white leading-none pb-0.5 font-bold mb-0.5">
                                  {computedTotalLevel}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div
                  ref={companionsSectionRef}
                  className={
                    isWideScreen
                      ? "flex-[1.5] flex flex-col overflow-hidden h-full z-10"
                      : `shrink-0 dh-box !p-3 z-10 mx-2 mb-2 transition-all duration-500 flex flex-col ${isCompanionsOpen ? "flex-1 min-h-0 overflow-hidden mt-0" : "mt-0"}`
                  }
                >
                  {isWideScreen ? (
                    <div className="w-full relative shrink-0 mb-1 h-[60px] flex items-center justify-center">
                      <h3 className="font-cinzel text-sm uppercase font-black text-yellow-600/90 tracking-[0.25em] text-center">
                        Compagni di Viaggio
                      </h3>
                      <button
                        onClick={addCompanion}
                        className="absolute right-0 top-1/2 -translate-y-1/2 px-1.5 sm:px-2 py-1.5 rounded-lg transition-all duration-300 border flex items-center justify-center bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 min-w-[28px] sm:min-w-[34px] active:scale-95 z-20 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                        title="Aggiungi Compagno"
                      >
                        <Plus className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-full relative px-2 shrink-0">
                      <button
                        onClick={() => {
                          const next = !isCompanionsOpen;
                          setIsCompanionsOpen(next);
                          if (!next && scrollContainerRef.current) {
                            scrollContainerRef.current.scrollTo({
                              top: 0,
                              behavior: "smooth",
                            });
                          }
                        }}
                        className="w-full flex items-center justify-between group"
                      >
                        <ChevronLeft
                          size={20}
                          className="text-yellow-600/40 group-hover:text-yellow-600 transition-colors"
                        />
                        <h3 className="font-cinzel text-xs uppercase font-black text-white tracking-[0.25em]">
                          Compagni di Viaggio
                        </h3>
                        <ChevronRight
                          size={20}
                          className="text-yellow-600/40 group-hover:text-yellow-600 transition-colors"
                        />
                      </button>
                      {isCompanionsOpen && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addCompanion();
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 sm:px-2 py-1.5 rounded-lg transition-all duration-300 border flex items-center justify-center bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 min-w-[28px] sm:min-w-[34px] active:scale-95 z-20 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                          title="Aggiungi Compagno"
                        >
                          <Plus className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                        </button>
                      )}
                    </div>
                  )}
                  {(isCompanionsOpen || isWideScreen) && (
                    <div
                      className={`${isWideScreen ? "pt-0 h-full" : "pt-4"} flex flex-col flex-1 min-h-0 relative`}
                    >
                      <div
                        className={`flex-1 pb-2 -mx-1 px-1 mt-1 ${isWideScreen ? "overflow-y-hidden flex flex-col justify-between h-full" : "overflow-y-auto hide-scrollbar"}`}
                      >
                        <div
                          className={`grid ${isWideScreen ? "grid-cols-3 h-full content-between gap-y-1 gap-x-1.5" : "grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-4 sm:gap-y-5"}`}
                        >
                          {(() => {
                            const limit = isWideScreen ? 6 : 4;
                            const companionList = char.companions || [];
                            const items = [...companionList].map((c) => ({
                              ...c,
                              isCompanion: true,
                            }));

                            while (items.length < limit) {
                              items.push({
                                isPlaceholder: true,
                                id: `placeholder-${items.length}`,
                              } as any);
                            }

                            return items.map((comp: any) => {
                              if (comp.isPlaceholder) {
                                return (
                                  <div
                                    key={comp.id}
                                    className="flex flex-col items-center w-full overflow-hidden opacity-40 select-none pointer-events-none"
                                  >
                                    <div className="w-full aspect-[3/4] rounded-xl border border-dashed border-white/5 bg-black/10 flex flex-col items-center justify-center text-white/[0.03] shadow-md">
                                      <User size={24} />
                                    </div>
                                    <div
                                      className={`flex flex-col items-center justify-center w-full mb-1 ${isWideScreen ? "mt-1" : "mt-2"}`}
                                    >
                                      <div className="text-transparent font-cinzel text-[11px] sm:text-[14px] font-bold leading-tight">
                                        -
                                      </div>
                                      <div className="text-transparent font-cinzel text-[11px] sm:text-[14px] font-bold leading-tight mt-0.5">
                                        -
                                      </div>
                                    </div>
                                    <div className="text-transparent font-sans text-[10px] sm:text-[11px]">
                                      -
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <div
                                  key={comp.id}
                                  className="flex flex-col items-center text-center group shrink-0 w-full overflow-hidden"
                                >
                                  <div
                                    className={`w-full aspect-[3/4] rounded-xl border border-yellow-600/30 overflow-hidden ${isWideScreen ? "mb-1" : "mb-2"} bg-black/40 relative shadow-lg`}
                                  >
                                    <motion.div
                                      onClick={() => {
                                        if (!centeringCompanionId) {
                                          setNavigationHistory([]);
                                          setOriginalCompanionSnapshot(
                                            cloneCompanion(comp),
                                          );
                                          setSelectedCompanionId(comp.id);
                                        }
                                      }}
                                      onPan={(e, info) => {
                                        if (
                                          centeringCompanionId !== comp.id ||
                                          !comp.portrait
                                        )
                                          return;
                                        const sensitivity = 0.4;
                                        const newX = Math.max(
                                          0,
                                          Math.min(
                                            100,
                                            (comp.posX || 50) -
                                              info.delta.x * sensitivity,
                                          ),
                                        );
                                        const newY = Math.max(
                                          0,
                                          Math.min(
                                            100,
                                            (comp.posY || 50) -
                                              info.delta.y * sensitivity,
                                          ),
                                        );
                                        updateCompanion(comp.id, "posX", newX);
                                        updateCompanion(comp.id, "posY", newY);
                                      }}
                                      className={`w-full h-full cursor-pointer touch-none transition-all duration-300 ${isEditMode && centeringCompanionId !== comp.id ? "blur-sm" : ""}`}
                                    >
                                      {comp.portrait ? (
                                        <img
                                          referrerPolicy="no-referrer"
                                          src={comp.portrait}
                                          className="w-full h-full object-cover pointer-events-none"
                                          style={{
                                            objectPosition: `${comp.posX || 50}% ${comp.posY || 50}%`,
                                            transform: `scale(${comp.zoom || 1})`,
                                          }}
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-white/5">
                                          <User size={32} />
                                        </div>
                                      )}
                                    </motion.div>

                                    {isEditMode && comp.portrait && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCenteringCompanionId(
                                            centeringCompanionId === comp.id
                                              ? null
                                              : comp.id,
                                          );
                                        }}
                                        className={`absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-all z-20 ${centeringCompanionId === comp.id ? "bg-yellow-600 text-black scale-110" : "bg-black/60 text-yellow-600 hover:bg-black/80"}`}
                                      >
                                        <Move size={16} />
                                      </button>
                                    )}

                                    {isEditMode &&
                                      centeringCompanionId === comp.id && (
                                        <div className="absolute inset-0 pointer-events-none border-2 border-yellow-600 rounded-xl z-10 animate-pulse" />
                                      )}
                                  </div>
                                  <div className="flex flex-col items-center justify-center w-full mb-1">
                                    <div className="text-white font-cinzel text-[11px] sm:text-[14px] font-bold whitespace-normal break-words overflow-hidden max-h-[40px] w-full uppercase tracking-wider leading-tight flex items-center justify-center gap-1">
                                      <span className="truncate">
                                        {comp.charName || "Senza Nome"}
                                      </span>
                                      {comp.gender && (
                                        <span
                                          className={`text-[12px] shrink-0 ${GENDER_SYMBOLS[comp.gender]?.color || ""}`}
                                        >
                                          {GENDER_SYMBOLS[comp.gender]?.symbol}
                                        </span>
                                      )}
                                    </div>
                                    {comp.heritage && (
                                      <div className="text-white font-cinzel text-[11px] sm:text-[14px] font-bold whitespace-normal break-words overflow-hidden max-h-[40px] w-full uppercase tracking-wider leading-tight mt-0.5">
                                        {comp.heritage}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-col items-center w-full mt-0.5">
                                    <div className="text-yellow-600/80 font-sans text-[8px] sm:text-[9px] uppercase tracking-widest leading-none mb-0.5">
                                      Giocato da
                                    </div>
                                    <div className="text-yellow-600 font-sans text-[10px] sm:text-[11px] truncate w-full uppercase tracking-widest font-medium leading-none">
                                      {comp.playerName || "Senza Nome"}
                                    </div>
                                  </div>
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "traits" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col h-[70vh] md:h-full pb-2"
              >
                <div className="flex flex-col flex-1 pb-1 min-h-[0]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 flex-1 min-h-[0] items-stretch grid-rows-6 md:grid-rows-3 auto-rows-[1fr]">
                    {Object.keys(DND_CHARACTERISTICS).map((k) => (
                      <StatBox
                        key={k}
                        label={DND_CHARACTERISTICS[k].name}
                        value={computedCharacterTraits[k]}
                        baseValue={char.traits[k]}
                        statKey={k}
                        onChange={(key, val) => {
                          if (isEditMode) {
                            updateDeep("traits", key, val);
                          }
                        }}
                        isEditMode={isEditMode}
                        setDiceModal={setDiceModal}
                        className="h-full"
                        char={char}
                        updateDeep={updateDeep}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === "sheet" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full min-h-0 w-full"
              >
                {/* COLONNA SINISTRA: Caratteristiche divisa in due sub-colonne (sinistra: box e punteggio, destra: lista unica tiri salvezza/abilità) */}
                <div className="flex gap-3 h-[70vh] md:h-full w-full min-h-0">
                  {/* Sub-colonna sinistra: i box con il modificatore e il punteggio */}
                  <div className="w-[32%] flex flex-col gap-2 shrink-0 h-full select-none">
                    {Object.keys(DND_CHARACTERISTICS).map((k) => {
                      const value = computedCharacterTraits[k];
                      const baseValue = char.traits[k];
                      const currentVal =
                        Number(baseValue !== undefined ? baseValue : value) ||
                        0;
                      const dndScore = getDnDScore(currentVal);
                      const dndMod = getDnDModifier(dndScore);
                      const charInfo = DND_CHARACTERISTICS[k];

                      const handleChange = (e: any, delta: number) => {
                        e.stopPropagation();
                        const newScore = dndScore + delta;
                        if (newScore >= 1 && newScore <= 30) {
                          updateDeep("traits", k, newScore);
                        }
                      };

                      return (
                        <div
                          key={k}
                          className="flex-1 flex flex-col gap-1 min-h-0 select-none"
                        >
                          {/* Rettangolo verticalizzato/compatto con il nome della caratteristica e bonus */}
                          <div
                            onClick={() => {
                              if (!isEditMode && setDiceModal) {
                                setDiceModal({
                                  open: true,
                                  trait: `${charInfo.name} (Prova di Caratteristica)`,
                                  mod: dndMod,
                                  rollType: "caratteristica",
                                  characteristicName: charInfo.name,
                                });
                              }
                            }}
                            className={`flex-1 w-full rounded-xl border bg-black/40 flex flex-col items-center justify-center relative transition-all duration-300 min-h-0 ${
                              isEditMode
                                ? "border-yellow-600/30 bg-yellow-600/[0.02]"
                                : "border-white/10 hover:border-white/30 hover:bg-white/10 cursor-pointer shadow-lg"
                            }`}
                          >
                            {/* Nome Caratteristica in alto */}
                            <div className="absolute top-[4px] sm:top-[6px] left-0 right-0 flex items-center justify-center">
                              <span className="text-[7.5px] xs:text-[8px] sm:text-[9.2px] md:text-[10.2px] lg:text-[11px] tracking-wider text-yellow-600 font-cinzel font-black text-center px-1 truncate max-w-full uppercase">
                                {charInfo.name}
                              </span>
                            </div>
                            {/* Modificatore in grande */}
                            <div className="font-cinzel font-bold text-xl sm:text-2xl md:text-3xl text-white drop-shadow-md mt-2">
                              {dndMod >= 0 ? `+${dndMod}` : dndMod}
                            </div>
                          </div>

                          {/* Rettangolo sotto per il Punteggio */}
                          <div
                            className={`h-[22px] sm:h-[26px] md:h-[28px] w-full rounded-lg border bg-black/40 flex items-center justify-center transition-all duration-300 overflow-hidden shrink-0 ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-sm"}`}
                          >
                            {isEditMode ? (
                              <div className="flex items-center justify-between w-full px-1.5 h-full">
                                <button
                                  onClick={(e) => handleChange(e, -1)}
                                  className="text-white/40 hover:text-white transition-colors cursor-pointer p-0.5 shrink-0"
                                  title="Diminuisci"
                                >
                                  <ChevronLeft size={11} />
                                </button>
                                <span className="font-cinzel font-bold text-[9.5px] sm:text-[11px] md:text-[12px] text-yellow-600/90 shrink-0">
                                  {dndScore}
                                </span>
                                <button
                                  onClick={(e) => handleChange(e, 1)}
                                  className="text-white/40 hover:text-white transition-colors cursor-pointer p-0.5 shrink-0"
                                  title="Aumenta"
                                >
                                  <ChevronRight size={11} />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center h-full w-full">
                                <span className="font-cinzel font-black text-[11px] sm:text-[13px] md:text-[13.5px] text-white/80">
                                  {dndScore}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Sub-colonna destra: una lista unica di tiri salvezza e abilità divisi solo dal nome caratteristica */}
                  <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl pt-[4px] pb-[4px] px-2.5 sm:pt-[5px] sm:pb-[5px] sm:px-3 flex flex-col select-none h-full overflow-hidden min-h-[0]">
                    {(() => {
                      const flattenedItems: any[] = [];
                      Object.keys(DND_CHARACTERISTICS).forEach((k) => {
                        const value = computedCharacterTraits[k];
                        const baseValue = char.traits[k];
                        const currentVal =
                          Number(baseValue !== undefined ? baseValue : value) ||
                          0;
                        const dndScore = getDnDScore(currentVal);
                        const dndMod = getDnDModifier(dndScore);
                        const charInfo = DND_CHARACTERISTICS[k];

                        // Divider
                        flattenedItems.push({
                          isDivider: true,
                          key: `divider-${k}`,
                          name: charInfo.name,
                        });

                        const items = [
                          { name: "Tiro Salvezza", type: "salvezza" },
                          ...charInfo.skills.map((s) => ({
                            name: s,
                            type: "skill",
                          })),
                        ];

                        items.forEach((item, index) => {
                          flattenedItems.push({
                            isDivider: false,
                            key: `item-${k}-${index}`,
                            charKey: k,
                            charInfo,
                            item,
                            dndMod,
                          });
                        });
                      });

                      const itemTextSize = "text-[9px] xl:text-[9.5px]";
                      const itemPadding =
                        "flex-1 px-1.5 flex items-center justify-between";

                      return flattenedItems.map((flatItem) => {
                        if (flatItem.isDivider) {
                          return (
                            <div
                              key={flatItem.key}
                              className="text-[8.5px] sm:text-[9.5px] md:text-[10px] tracking-wider text-white/50 font-cinzel font-black uppercase border-b border-white/5 pb-[1px] pt-[3px] first:pt-0 mb-[1px] select-none shrink-0"
                            >
                              {flatItem.name}
                            </div>
                          );
                        }

                        const { item, dndMod, charInfo, charKey } = flatItem;
                        let actualMod = dndMod;
                        if (
                          item.type === "salvezza" &&
                          char.dndProficiencies?.saves?.includes(charKey)
                        ) {
                          actualMod += char.proficiency?.current || 2;
                        } else if (item.type === "skill") {
                          if (
                            char.dndProficiencies?.skills?.includes(item.name)
                          )
                            actualMod += char.proficiency?.current || 2;
                          if (
                            char.dndProficiencies?.expertise?.includes(
                              item.name,
                            )
                          )
                            actualMod += char.proficiency?.current || 2;
                        }
                        const formattedMod =
                          actualMod >= 0 ? `+${actualMod}` : `${actualMod}`;

                        return (
                          <div
                            key={flatItem.key}
                            onClick={() => {
                              if (!isEditMode && setDiceModal) {
                                setDiceModal({
                                  open: true,
                                  trait: `${charInfo.abbr} (${item.name})`,
                                  mod: actualMod,
                                  rollType: item.type,
                                  characteristicName: charInfo.name,
                                  skillName: item.name,
                                });
                              }
                            }}
                            className={`group flex items-center justify-between rounded-md border transition-all duration-200 min-h-[0] mb-[1px] last:mb-0 ${itemPadding} ${itemTextSize} ${
                              isEditMode
                                ? "bg-white/[0.03] border-white/5 cursor-default"
                                : "bg-white/[0.03] border-white/5 hover:border-yellow-600/30 hover:bg-yellow-600/[0.04] cursor-pointer"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-[0] h-full">
                              {item.type === "salvezza" ? (
                                <span
                                  onClick={(e) => {
                                    if (isEditMode) {
                                      e.stopPropagation();
                                      const saves =
                                        char.dndProficiencies?.saves || [];
                                      updateDeep(
                                        "dndProficiencies",
                                        "saves",
                                        saves.includes(charKey)
                                          ? saves.filter(
                                              (x: string) => x !== charKey,
                                            )
                                          : [...saves, charKey],
                                      );
                                    }
                                  }}
                                  className={`w-[6px] h-[6px] rounded-full shrink-0 transition-all ${
                                    isEditMode
                                      ? "cursor-pointer hover:scale-125"
                                      : ""
                                  } ${
                                    char.dndProficiencies?.saves?.includes(
                                      charKey,
                                    )
                                      ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                      : "bg-white/10 hover:bg-white/30"
                                  }`}
                                />
                              ) : (
                                <div className="flex items-center gap-[5.5px] shrink-0">
                                  <span
                                    onClick={(e) => {
                                      if (isEditMode) {
                                        e.stopPropagation();
                                        const skills =
                                          char.dndProficiencies?.skills || [];
                                        const exp =
                                          char.dndProficiencies?.expertise ||
                                          [];
                                        const hasProf = skills.includes(
                                          item.name,
                                        );
                                        updateDeep(
                                          "dndProficiencies",
                                          "skills",
                                          hasProf
                                            ? skills.filter(
                                                (x: string) => x !== item.name,
                                              )
                                            : [...skills, item.name],
                                        );
                                        if (hasProf)
                                          updateDeep(
                                            "dndProficiencies",
                                            "expertise",
                                            exp.filter(
                                              (x: string) => x !== item.name,
                                            ),
                                          );
                                      }
                                    }}
                                    className={`w-[5px] h-[5px] rounded-full shrink-0 transition-all ${
                                      isEditMode
                                        ? "cursor-pointer hover:scale-125"
                                        : ""
                                    } ${
                                      char.dndProficiencies?.skills?.includes(
                                        item.name,
                                      )
                                        ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                        : "bg-white/10 hover:bg-white/30"
                                    }`}
                                  />
                                  <span
                                    onClick={(e) => {
                                      if (isEditMode) {
                                        e.stopPropagation();
                                        const skills =
                                          char.dndProficiencies?.skills || [];
                                        const exp =
                                          char.dndProficiencies?.expertise ||
                                          [];
                                        if (!skills.includes(item.name)) return;
                                        updateDeep(
                                          "dndProficiencies",
                                          "expertise",
                                          exp.includes(item.name)
                                            ? exp.filter(
                                                (x: string) => x !== item.name,
                                              )
                                            : [...exp, item.name],
                                        );
                                      }
                                    }}
                                    className={`w-[5px] h-[5px] rotate-45 shrink-0 transition-all ${
                                      isEditMode
                                        ? char.dndProficiencies?.skills?.includes(
                                            item.name,
                                          )
                                          ? "cursor-pointer hover:scale-125"
                                          : "cursor-not-allowed opacity-50"
                                        : ""
                                    } ${
                                      char.dndProficiencies?.expertise?.includes(
                                        item.name,
                                      )
                                        ? "bg-yellow-600 shadow-[0_0_8px_rgba(202,138,4,0.6)]"
                                        : "bg-white/10 hover:bg-white/30"
                                    }`}
                                  />
                                </div>
                              )}
                              <span
                                className={`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide ${
                                  item.type === "salvezza"
                                    ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                                    : "text-white group-hover:text-white"
                                }`}
                              >
                                {item.name}
                              </span>
                            </div>
                            <span
                              className={`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform ${
                                item.type === "salvezza"
                                  ? "text-yellow-600 group-hover:text-yellow-500"
                                  : "text-white group-hover:text-white"
                              }`}
                            >
                              {formattedMod}
                            </span>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
                {/* COLONNA CENTRALE */}
                <div className="flex flex-col h-[50vh] md:h-full w-full min-h-0 bg-black/40 border border-white/10 rounded-2xl p-2 sm:p-2.5 relative overflow-y-hidden overflow-x-hidden custom-scrollbar-thin justify-start gap-1 shadow-lg">
                  <div className="flex flex-col gap-1 w-full shrink-0">
                    {/* Left: Shield, Right: HP Bars and Buttons */}
                    <div className="flex items-stretch gap-2.5 w-full">
                      {/* Scudo grande */}
                      <div className="aspect-square relative shadow-sm shrink h-[68px] xs:h-[76px] sm:h-[88px] md:h-[100px] w-[68px] xs:w-[76px] sm:w-[88px] md:w-[100px] min-h-[50px] min-w-[50px] transition-all">
                        <svg
                          viewBox="0 0 100 100"
                          className="absolute inset-0 w-full h-full transition-all duration-300"
                          preserveAspectRatio="none"
                          fill={
                            isEditMode
                              ? "rgba(202, 138, 4, 0.02)"
                              : "rgba(0, 0, 0, 0.4)"
                          }
                        >
                          <path
                            d="M 50 2 L 98 12 L 98 60 C 98 85 50 98 50 98 C 50 98 2 85 2 60 L 2 12 Z"
                            stroke={
                              isEditMode
                                ? "rgba(202, 138, 4, 0.3)"
                                : "rgba(255, 255, 255, 0.1)"
                            }
                            strokeWidth="1"
                            vectorEffect="non-scaling-stroke"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[7.5px] xs:text-[8px] sm:text-[9.5px] text-yellow-600 uppercase tracking-widest font-black -mt-0.5 sm:-mt-1">
                            C.A.
                          </span>
                          {isEditMode ? (
                            <input
                              type="number"
                              disabled={isBarbarian && !hasArmor}
                              value={
                                isBarbarian && !hasArmor
                                  ? effEvasion
                                  : char.dndArmorClass === ""
                                    ? ""
                                    : (char.dndArmorClass ? char.dndArmorClass : 10) + fightingStyleAcBonus
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                setChar((p: any) => ({
                                  ...p,
                                  dndArmorClass: val === "" ? "" : (parseInt(val) || 0) - fightingStyleAcBonus,
                                }));
                              }}
                              className={`w-10 bg-transparent text-center font-cinzel font-bold text-sm xs:text-base sm:text-xl text-white focus:outline-none pointer-events-auto ${isBarbarian && !hasArmor ? "opacity-75 cursor-not-allowed text-cyan-400" : ""}`}
                              placeholder="10"
                              onFocus={(e) => e.target.select()}
                            />
                          ) : (
                            <span
                              className={`font-cinzel font-black text-sm xs:text-base sm:text-xl md:text-2xl drop-shadow-md mt-0.5 ${isBarbarian && !hasArmor ? "text-cyan-400" : "text-white/90"}`}
                              title={
                                isBarbarian && !hasArmor
                                  ? "Difesa Senza Armatura Attiva"
                                  : undefined
                              }
                            >
                              {isBarbarian && !hasArmor
                                ? effEvasion
                                : (typeof char.dndArmorClass === 'number' ? char.dndArmorClass : 10) + fightingStyleAcBonus}
                            </span>
                          )}
                        </div>

                        {/* Scudo piccolo in basso a destra */}
                        <div
                          className={`absolute bottom-0 right-0 h-5 xs:h-6 sm:h-8 w-5 xs:w-6 sm:w-8 z-20 ${isEditMode ? "cursor-pointer" : ""}`}
                          onClick={() => {
                            if (isEditMode) {
                              setChar((p: any) => ({
                                ...p,
                                dndShieldIndicator: !p.dndShieldIndicator,
                              }));
                            }
                          }}
                        >
                          <svg
                            viewBox="0 0 100 100"
                            className="absolute inset-0 w-full h-full transition-all duration-300 pointer-events-none"
                            preserveAspectRatio="none"
                            fill={
                              char.dndShieldIndicator
                                ? "rgba(23, 37, 84, 1)"
                                : "#0a0a0a"
                            }
                          >
                            <path
                              d="M 50 2 L 98 12 L 98 60 C 98 85 50 98 50 98 C 50 98 2 85 2 60 L 2 12 Z"
                              stroke={
                                isEditMode
                                  ? "rgba(202, 138, 4, 0.3)"
                                  : "rgba(255, 255, 255, 0.1)"
                              }
                              strokeWidth="1"
                              vectorEffect="non-scaling-stroke"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </div>

                      {/* Right side: HP bars and relative buttons */}
                      <div className="flex-1 flex flex-col justify-between gap-1 xs:gap-1.5 min-h-0 min-w-0">
                        {/* Temp HP Bar */}
                        <div className="relative w-full h-[18px] xs:h-[22px] sm:h-6 bg-blue-900/20 rounded-md border border-blue-500/30 overflow-hidden flex items-center justify-center shrink max-h-[24px]">
                          <div
                            className={`absolute top-0 left-0 h-full bg-blue-500/50 transition-all ${char.hp?.temp ? "w-full" : "w-0"}`}
                          ></div>
                          <div className="relative z-10 flex items-center justify-center text-[8.5px] xs:text-[10px] sm:text-xs font-bold font-mono text-blue-100 drop-shadow-md w-full h-full">
                            <span className="mr-1 text-blue-200/50 text-[7.5px] xs:text-[9px] sm:text-[11px] font-sans font-medium">
                              <span className="hidden sm:inline">
                                punti ferita temporanei:
                              </span>
                              <span className="inline sm:hidden">pf temp:</span>
                            </span>
                            <input
                              type="number"
                              value={char.hp?.temp || ""}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                const val =
                                  e.target.value === ""
                                    ? 0
                                    : parseInt(e.target.value);
                                updateDeep("hp", "temp", val);
                              }}
                              placeholder="0"
                              className="w-6 xs:w-8 text-center bg-transparent focus:outline-none placeholder:text-blue-200/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none font-bold font-mono text-blue-100"
                            />
                          </div>
                        </div>

                        {/* Current HP Bar */}
                        <div className="relative w-full h-[22px] xs:h-[26px] sm:h-8 bg-red-950/40 rounded-md border border-red-500/30 overflow-hidden flex items-center justify-center shrink max-h-[32px]">
                          <div
                            className="absolute top-0 left-0 h-full bg-red-600/60 transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, ((char.hp?.current || 0) / (char.hp?.max || 1)) * 100))}%`,
                            }}
                          ></div>
                          <div className="relative z-10 font-black text-[9px] xs:text-xs sm:text-sm text-white drop-shadow-md flex items-center justify-center">
                            <span className="mr-1 xs:mr-1.5 text-red-200/50 text-[7.5px] xs:text-[9px] sm:text-[11px] font-sans font-medium">
                              <span className="hidden sm:inline">
                                punti ferita:
                              </span>
                              <span className="inline sm:hidden">pf:</span>
                            </span>
                            <span>{char.hp?.current || 0}&nbsp;/</span>
                            {isEditMode ? (
                              <input
                                type="number"
                                value={char.hp?.max || 0}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => {
                                  const val =
                                    e.target.value === ""
                                      ? 0
                                      : parseInt(e.target.value);
                                  updateDeep("hp", "max", val || 0);
                                }}
                                className="w-8 xs:w-10 sm:w-12 text-center bg-transparent focus:outline-none placeholder:text-white/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none border-b border-white/20 ml-0.5 sm:ml-1"
                              />
                            ) : (
                              <span>&nbsp;{char.hp?.max || 0}</span>
                            )}
                          </div>
                        </div>

                        {/* Bottom Row: Cura / Input / Danni */}
                        <div className="flex w-full gap-1.5 xs:gap-2 mt-0.5 sm:mt-auto shrink h-6 xs:h-[28px] sm:h-8 max-h-[32px]">
                          <button
                            onClick={() => {
                              const val = parseInt(hpInput) || 0;
                              if (val > 0) {
                                updateDeep(
                                  "hp",
                                  "current",
                                  Math.min(
                                    char.hp?.max || 0,
                                    (char.hp?.current || 0) + val,
                                  ),
                                );
                                setHpInput("");
                              }
                            }}
                            className="flex-1 min-w-0 text-[8px] xs:text-[9px] sm:text-[10px] uppercase font-black text-green-400 bg-white/[0.03] hover:bg-white/10 border border-white/5 rounded transition-all flex items-center justify-center cursor-pointer"
                          >
                            Cura
                          </button>
                          <input
                            type="number"
                            value={hpInput}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => setHpInput(e.target.value)}
                            placeholder="0"
                            className="w-10 sm:w-12 shrink-0 bg-black/40 border border-white/10 rounded text-center text-xs sm:text-sm text-white font-black px-1 focus:outline-none focus:border-yellow-600/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            onClick={() => {
                              const val = parseInt(hpInput) || 0;
                              if (val > 0) {
                                let dmg = val;
                                let newTemp = char.hp?.temp || 0;
                                if (newTemp > 0) {
                                  if (dmg >= newTemp) {
                                    dmg -= newTemp;
                                    newTemp = 0;
                                  } else {
                                    newTemp -= dmg;
                                    dmg = 0;
                                  }
                                  updateDeep("hp", "temp", newTemp);
                                }
                                if (dmg > 0) {
                                  updateDeep(
                                    "hp",
                                    "current",
                                    Math.max(0, (char.hp?.current || 0) - dmg),
                                  );
                                }
                                setHpInput("");
                              }
                            }}
                            className="flex-1 min-w-0 text-[9px] sm:text-[10px] uppercase font-black text-red-500 bg-white/[0.03] hover:bg-white/10 border border-white/5 rounded transition-all flex items-center justify-center cursor-pointer"
                          >
                            Danni
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Competenza, Iniziativa, Velocità, Scurovisione Row */}
                    {(() => {
                      const agilityVal = Number(
                        computedCharacterTraits?.agility !== undefined
                          ? computedCharacterTraits.agility
                          : char.traits?.agility !== undefined
                            ? char.traits.agility
                            : 0,
                      );
                      const agilityScore = getDnDScore(agilityVal);
                      const agilityMod = getDnDModifier(agilityScore);
                      const calculatedIni =
                        agilityMod >= 0 ? `+${agilityMod}` : `${agilityMod}`;

                      return (
                        <div className="grid grid-cols-4 gap-1 sm:gap-2 w-full shrink-0 mt-0">
                          {/* Competenza */}
                          <div
                            className={`rounded-xl border bg-black/40 flex flex-col items-center justify-center h-[38px] xs:h-[46px] sm:h-[54px] relative transition-all duration-300 min-w-0 ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-lg"}`}
                          >
                            <span className="text-[6.5px] xs:text-[7.5px] sm:text-[8.5px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full px-0.5">
                              Competenza
                            </span>
                            {isEditMode ? (
                              <input
                                type="number"
                                value={char.proficiency?.current || ""}
                                onChange={(e) =>
                                  updateDeep(
                                    "proficiency",
                                    "current",
                                    parseInt(e.target.value) || 0,
                                  )
                                }
                                className="w-8 bg-transparent text-center font-cinzel font-bold text-[10px] xs:text-xs sm:text-sm text-white focus:outline-none -mt-0.5"
                                placeholder="2"
                                onFocus={(e) => e.target.select()}
                              />
                            ) : (
                              <span className="font-cinzel font-bold text-[10px] xs:text-xs sm:text-sm md:text-base text-white drop-shadow-md mt-0.5 truncate max-w-full px-0.5">
                                +{char.proficiency?.current || 2}
                              </span>
                            )}
                          </div>

                          {/* Iniziativa */}
                          <div
                            onClick={() => {
                              if (!isEditMode && setDiceModal) {
                                const overrideVal =
                                  char.dndInitiative !== undefined &&
                                  char.dndInitiative !== ""
                                    ? parseInt(char.dndInitiative) || 0
                                    : agilityMod;
                                setDiceModal({
                                  open: true,
                                  trait: "Iniziativa",
                                  mod: overrideVal,
                                });
                              }
                            }}
                            className={`rounded-xl border bg-black/40 flex flex-col items-center justify-center h-[38px] xs:h-[46px] sm:h-[54px] relative transition-all duration-300 min-w-0 ${
                              isEditMode
                                ? "border-yellow-600/30 bg-yellow-600/[0.02]"
                                : "border-white/10 shadow-lg hover:border-white/30 hover:bg-white/10 cursor-pointer"
                            }`}
                          >
                            <span className="text-[6.5px] xs:text-[7.5px] sm:text-[8.5px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full px-0.5">
                              Iniziativa
                            </span>
                            {isEditMode ? (
                              <input
                                type="text"
                                value={
                                  char.dndInitiative !== undefined
                                    ? char.dndInitiative
                                    : ""
                                }
                                onChange={(e) =>
                                  setChar((p: any) => ({
                                    ...p,
                                    dndInitiative: e.target.value,
                                  }))
                                }
                                className="w-8 bg-transparent text-center font-cinzel font-bold text-[10px] xs:text-xs sm:text-sm text-white focus:outline-none -mt-0.5"
                                placeholder={calculatedIni}
                                onFocus={(e) => e.target.select()}
                              />
                            ) : (
                              <span className="font-cinzel font-bold text-[10px] xs:text-xs sm:text-sm md:text-base text-white drop-shadow-md mt-0.5 truncate max-w-full px-0.5">
                                {char.dndInitiative !== undefined &&
                                char.dndInitiative !== ""
                                  ? char.dndInitiative
                                  : calculatedIni}
                              </span>
                            )}
                          </div>

                          {/* Velocità */}
                          <div
                            className={`rounded-xl border bg-black/40 flex flex-col items-center justify-center h-[38px] xs:h-[46px] sm:h-[54px] relative transition-all duration-300 min-w-0 ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-lg"}`}
                          >
                            <span className="text-[6.5px] xs:text-[7.5px] sm:text-[8.5px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full px-0.5">
                              Velocità
                            </span>
                            {isEditMode ? (
                              <div className="flex items-center -mt-0.5">
                                <input
                                  type="number"
                                  value={char.dndSpeed || ""}
                                  onChange={(e) =>
                                    setChar((p: any) => ({
                                      ...p,
                                      dndSpeed: parseInt(e.target.value) || 0,
                                    }))
                                  }
                                  className="w-5 bg-transparent text-right font-cinzel font-bold text-[10px] xs:text-xs text-white focus:outline-none"
                                  placeholder="9"
                                  onFocus={(e) => e.target.select()}
                                />
                                <span className="font-cinzel text-[8px] xs:text-[9px] text-white/60 ml-0.5">
                                  m
                                </span>
                              </div>
                            ) : (
                              <span className="font-cinzel font-black text-[10px] xs:text-xs sm:text-sm md:text-base text-white drop-shadow-md mt-0.5 truncate max-w-full px-0.5">
                                {char.dndSpeed || 9}m
                              </span>
                            )}
                          </div>

                          {/* Scurovisione */}
                          <div
                            className={`rounded-xl border bg-black/40 flex flex-col items-center justify-center h-[38px] xs:h-[46px] sm:h-[54px] relative transition-all duration-300 min-w-0 ${isEditMode ? "border-yellow-600/30 bg-yellow-600/[0.02]" : "border-white/10 shadow-lg"}`}
                          >
                            <span className="text-[6.5px] xs:text-[7.5px] sm:text-[8.5px] text-yellow-600 uppercase tracking-widest font-black text-center truncate w-full px-0.5">
                              Scurovisione
                            </span>
                            {isEditMode ? (
                              <input
                                type="text"
                                value={char.dndDarkvision || ""}
                                onChange={(e) =>
                                  setChar((p: any) => ({
                                    ...p,
                                    dndDarkvision: e.target.value,
                                  }))
                                }
                                className="w-full bg-transparent text-center font-cinzel font-bold text-[8.5px] xs:text-[10px] sm:text-xs text-white focus:outline-none -mt-0.5 px-0.5"
                                placeholder="Normale"
                                onFocus={(e) => e.target.select()}
                              />
                            ) : (
                              <span className="font-cinzel font-black text-[8.5px] xs:text-[10px] sm:text-xs md:text-sm text-white drop-shadow-md mt-0.5 truncate max-w-full px-1">
                                {char.dndDarkvision || "-"}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Tiri Salvezza contro Morte */}
                    <div className="w-full shrink-0 flex flex-col items-center justify-center pt-0 pb-0 mt-0">
                      <span className="text-[7.5px] sm:text-[8.5px] text-yellow-600 uppercase tracking-widest font-black mb-1 sm:mb-1.5">
                        Tiri Salvezza contro Morte
                      </span>
                      <div className="flex items-center justify-between w-full gap-1 xs:gap-1.5 sm:gap-2">
                        {/* Successi */}
                        <div className="flex-1 flex flex-col items-center justify-center gap-1 min-w-0">
                          <div className="flex gap-1 xs:gap-1.5 sm:gap-2">
                            {[3, 2, 1].map((i) => (
                              <div
                                key={`succ-${i}`}
                                onClick={() =>
                                  updateDeep(
                                    "dndDeathSaves",
                                    "successes",
                                    char.dndDeathSaves?.successes === i
                                      ? i - 1
                                      : i,
                                  )
                                }
                                className={`w-2.5 h-2.5 xs:w-3.5 xs:h-3.5 sm:w-[16px] sm:h-[16px] md:w-[18px] md:h-[18px] rounded-full border cursor-pointer transition-all hover:scale-110 shrink-0 ${
                                  (char.dndDeathSaves?.successes || 0) >= i
                                    ? "bg-green-500 border-green-400 shadow-[0_0_8px_rgba(34,197,94,0.6)]"
                                    : "bg-white/5 border-white/20 hover:bg-white/10"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] md:text-[9.5px] uppercase font-black text-white/50 tracking-widest leading-none text-center">
                            Successi
                          </span>
                        </div>

                        {/* Pulsante D20 */}
                        <div
                          className="w-8 xs:w-10 sm:w-12 shrink-0 cursor-pointer hover:scale-110 transition-all group flex items-center justify-center text-yellow-600/80 hover:text-yellow-500"
                          onClick={() => {
                            if (setDiceModal) {
                              setDiceModal({
                                open: true,
                                trait: "Tiri Salvezza contro Morte",
                                mod: 0,
                              });
                            }
                          }}
                        >
                          <svg
                            viewBox="0 0 24 28"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-6 h-7 xs:w-[28px] xs:h-[32px] sm:w-[34px] sm:h-[38px] drop-shadow-md transition-colors"
                          >
                            <path
                              d="M12 1L23 7.5V20.5L12 27L1 20.5V7.5L12 1Z"
                              fill="rgba(80,80,80,0.5)"
                              stroke="currentColor"
                            />
                            <path d="M12 1L12 7" />
                            <path d="M1 7.5L12 7L23 7.5" />
                            <path d="M12 7L7 16L1 7.5" />
                            <path d="M12 7L17 16L23 7.5" />
                            <path d="M7 16L17 16" />
                            <path d="M1 20.5L7 16L12 27" />
                            <path d="M23 20.5L17 16L12 27" />
                          </svg>
                        </div>

                        {/* Fallimenti */}
                        <div className="flex-1 flex flex-col items-center justify-center gap-1 min-w-0">
                          <div className="flex gap-1 xs:gap-1.5 sm:gap-2">
                            {[1, 2, 3].map((i) => (
                              <div
                                key={`fail-${i}`}
                                onClick={() =>
                                  updateDeep(
                                    "dndDeathSaves",
                                    "failures",
                                    char.dndDeathSaves?.failures === i
                                      ? i - 1
                                      : i,
                                  )
                                }
                                className={`w-2.5 h-2.5 xs:w-3.5 xs:h-3.5 sm:w-[16px] sm:h-[16px] md:w-[18px] md:h-[18px] rounded-full border cursor-pointer transition-all hover:scale-110 shrink-0 ${
                                  (char.dndDeathSaves?.failures || 0) >= i
                                    ? "bg-red-500 border-red-400 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                                    : "bg-white/5 border-white/20 hover:bg-white/10"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] md:text-[9.5px] uppercase font-black text-white/50 tracking-widest leading-none text-center">
                            Fallimenti
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Armi Equipaggiate (Accordion) */}
                  {(() => {
                    const weapons = [
                      {
                        w: primaryWeapon,
                        label: "ARMA PRIMARIA",
                        isBlockedByTwoHanded: isSecondaryTwoHanded,
                      },
                      {
                        w: secondaryWeapon,
                        label: "ARMA SECONDARIA",
                        isBlockedByTwoHanded: isPrimaryTwoHanded,
                      },
                      {
                        w: rangedWeapon,
                        label: "ARMA A DISTANZA",
                        isBlockedByTwoHanded: false,
                      },
                    ];

                    return (
                      <AccordionWeaponsList
                        weapons={weapons}
                        char={char}
                        computedCharacterTraits={computedCharacterTraits}
                        rollAttack={rollAttack}
                        setWeaponForDamage={setWeaponForDamage}
                        handleToggleWeaponMode={handleToggleWeaponMode}
                        handleSetWeaponTrait={handleSetWeaponTrait}
                        handleSetWeaponAmmo={handleSetWeaponAmmo}
                        isEditMode={isEditMode}
                        setChar={setChar}
                        setShowD4Modal={setShowD4Modal}
                        computedTotalLevel={computedTotalLevel}
                        setSelectedEcho={setSelectedEcho}
                        setShowEchoAttackModal={setShowEchoAttackModal}
                        setViewingEcho={setViewingEcho}
                        getWeaponModifiers={getWeaponModifiers}
                        primaryWeapon={primaryWeapon}
                      />
                    );
                  })()}

                  {/* Passive Skills */}
                  {(() => {
                    const getPassive = (skillName: string, charKey: string) => {
                      const value = computedCharacterTraits[charKey];
                      const baseValue = char.traits?.[charKey];
                      const currentVal =
                        Number(baseValue !== undefined ? baseValue : value) ||
                        0;
                      const dndScore = getDnDScore(currentVal);
                      let actualMod = getDnDModifier(dndScore);

                      if (char.dndProficiencies?.skills?.includes(skillName)) {
                        actualMod += char.proficiency?.current || 2;
                      }
                      if (
                        char.dndProficiencies?.expertise?.includes(skillName)
                      ) {
                        actualMod += char.proficiency?.current || 2;
                      }
                      return 10 + actualMod;
                    };

                    const passives = [
                      {
                        label: "Percezione Passiva",
                        attr: "(Saggezza)",
                        value: getPassive("Percezione", "instinct"),
                      },
                      {
                        label: "Intuizione Passiva",
                        attr: "(Saggezza)",
                        value: getPassive("Intuizione", "instinct"),
                      },
                      {
                        label: "Indagine Passiva",
                        attr: "(Intelligenza)",
                        value: getPassive("Indagare", "knowledge"),
                      },
                    ];

                    return (
                      <div className="flex flex-col gap-2 w-full shrink-0 mt-auto">
                        {passives.map((p, i) => (
                          <div
                            key={i}
                            className="h-[26px] sm:h-[30px] md:h-[32px] flex items-center gap-2 sm:gap-3 w-full bg-black/40 border border-white/10 rounded-xl shrink-0 overflow-hidden pr-2 shadow-sm hover:border-white/20 transition-all duration-300"
                          >
                            <div className="h-full aspect-square bg-white/5 border-r border-white/10 flex items-center justify-center font-bold font-cinzel text-xs sm:text-sm md:text-base text-white shrink-0">
                              {p.value}
                            </div>
                            <span className="flex items-center h-full text-[8px] sm:text-[9px] md:text-[10px] uppercase font-black tracking-widest leading-none truncate font-cinzel pt-px min-w-0 flex-1">
                              <span className="text-white/60 truncate">
                                <span className="hidden xs:inline">
                                  {p.label}
                                </span>
                                <span className="inline xs:hidden">
                                  {p.label.replace(" Passiva", " P.")}
                                </span>
                                &nbsp;
                              </span>
                              <span className="text-yellow-600 shrink-0">
                                {p.attr}
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
                <div className="flex flex-col h-[50vh] md:h-full w-full min-h-0 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4 shadow-lg overflow-hidden relative">
                  {viewingEcho && (
                    <div className="absolute inset-0 bg-[#0a0a0a] z-50 p-2 sm:p-2.5 flex flex-col">
                      <EchoSheetView selectedEcho={selectedEcho} 
                        char={char} 
                        setChar={setChar} 
                        onBack={() => setViewingEcho(false)} 
                        isEditing={isEditMode} 
                        onRollCharacteristic={(attr, bonus) => {
                          setDiceModal({
                            open: true,
                            trait: `${attr} (Prova di Caratteristica)`,
                            mod: bonus,
                            rollType: "caratteristica",
                            characteristicName: attr,
                            isEcho: true,
                          });
                        }}
                      />
                    </div>
                  )}
                  {/* BARRA DI RICERCA & FILTRI */}
                  <div className="flex flex-col gap-1.5 mb-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Search
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                        />
                        <input
                          type="text"
                          placeholder="Cerca per razza, classe, talento..."
                          value={rightColumnSearch}
                          onChange={(e) => setRightColumnSearch(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-yellow-600/50 transition-all font-semibold font-sans"
                        />
                        {rightColumnSearch && (
                          <button
                            onClick={() => setRightColumnSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>

                      {/* Pulsante Filtri */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setShowFiltersDropdown(!showFiltersDropdown)
                          }
                          className={`p-2 rounded-xl border transition-all flex items-center justify-center shrink-0 ${
                            selectedColumnFilters.length > 0
                              ? "bg-yellow-600/15 border-yellow-600/50 text-yellow-500 font-bold"
                              : "bg-black/40 border-white/10 text-white/60 hover:text-white hover:border-white/20"
                          }`}
                          title="Filtri"
                        >
                          <SlidersHorizontal size={14} />
                        </button>

                        {/* Dropdown Filtri */}
                        {showFiltersDropdown && (
                          <>
                            <div
                              className="fixed inset-0 z-45"
                              onClick={() => setShowFiltersDropdown(false)}
                            />
                            <div className="absolute right-0 top-full mt-2 w-52 bg-neutral-900 border border-white/10 rounded-xl p-3 shadow-2xl z-50 backdrop-blur-xl flex flex-col gap-1 text-left">
                              <div className="text-[8px] font-black uppercase tracking-widest text-white/30 mb-1.5 border-b border-white/5 pb-1 font-sans">
                                Filtra per Categoria
                              </div>

                              {[
                                { id: "razza", label: "Razza" },
                                ...(char.classes || []).map((c: any) => ({
                                  id: `classe_${(c.name || "Guerriero").toLowerCase()}`,
                                  label: `Classe: ${c.name || "Guerriero"}`
                                })),
                                { id: "background", label: "Background" },
                                {
                                  id: "personalizzato",
                                  label: "Altri Privilegi",
                                },
                              ].map((f) => {
                                const active = selectedColumnFilters.includes(
                                  f.id,
                                );
                                return (
                                  <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedColumnFilters((p) =>
                                        p.includes(f.id)
                                          ? p.filter((x) => x !== f.id)
                                          : [...p, f.id],
                                      );
                                    }}
                                    className={`flex items-center justify-between px-2.5 py-1.5 text-[11px] rounded-lg transition-colors font-medium font-sans ${
                                      active
                                        ? "bg-yellow-600/10 text-yellow-500 font-bold"
                                        : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                                    }`}
                                  >
                                    <span>{f.label}</span>
                                    {active && (
                                      <span className="text-[8px] text-yellow-500 font-black">
                                        ●
                                      </span>
                                    )}
                                  </button>
                                );
                              })}

                              <div className="text-[8px] font-black uppercase tracking-widest text-white/30 mt-2 mb-1.5 border-b border-white/5 pb-1 font-sans">
                                Competenze & Linguaggi
                              </div>

                              {[
                                { id: "competenze", label: "Competenze" },
                                { id: "linguaggi", label: "Linguaggi" },
                              ].map((f) => {
                                const active = selectedColumnFilters.includes(
                                  f.id,
                                );
                                return (
                                  <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedColumnFilters((p) =>
                                        p.includes(f.id)
                                          ? p.filter((x) => x !== f.id)
                                          : [...p, f.id],
                                      );
                                    }}
                                    className={`flex items-center justify-between px-2.5 py-1.5 text-[11px] rounded-lg transition-colors font-medium font-sans ${
                                      active
                                        ? "bg-yellow-600/10 text-yellow-500 font-bold"
                                        : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                                    }`}
                                  >
                                    <span>{f.label}</span>
                                    {active && (
                                      <span className="text-[8px] text-yellow-500 font-black">
                                        ●
                                      </span>
                                    )}
                                  </button>
                                );
                              })}

                              {selectedColumnFilters.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedColumnFilters([])}
                                  className="mt-2 pt-2 border-t border-white/5 text-center text-[9px] font-black uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors"
                                >
                                  Azzera Filtri
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* INTESTAZIONE PRINCIPALE */}
                  <div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">
                        Privilegi & Tratti
                      </span>
                      {isFetchingDnd && (
                        <span className="text-[8px] text-yellow-600/70 uppercase font-bold animate-pulse font-sans">
                          (Aggiornamento...)
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {isEditMode && (
                        <button
                          type="button"
                          onClick={() => {
                            const currentList =
                              char.customFeaturesAndTraits || [];
                            const newList = [
                              ...currentList,
                              {
                                id: Date.now().toString(),
                                title: "Nuovo Privilegio",
                                desc: "Descrizione del nuovo privilegio o tratto.",
                              },
                            ];
                            setChar((p: any) => {
                              const updated = {
                                ...p,
                                customFeaturesAndTraits: newList,
                              };
                              saveToSlot(updated);
                              return updated;
                            });
                          }}
                          className="text-[9px] sm:text-[10px] font-bold text-yellow-600 hover:text-yellow-500 transition-colors flex items-center gap-0.5"
                        >
                          <Plus size={11} /> Aggiungi
                        </button>
                      )}
                    </div>
                  </div>

                  {/* UNICA AREA DI SCROLL */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar-thin flex flex-col gap-4 pr-1">
                    {(() => {
                      // 1. Resolve Race & Community/Background Privileges
                      const racePrivileges: any[] = [];
                      if (
                        fetchedRaceData?.origine?.automatismi_base
                          ?.privilegi_nascosti
                      ) {
                        fetchedRaceData.origine.automatismi_base.privilegi_nascosti.forEach(
                          (p: any) => {
                            racePrivileges.push({
                              id: `dnd-race-${p.id}`,
                              title: p.nome,
                              desc:
                                p.descrizione ||
                                formatEffects(p.effetti) ||
                                "Privilegio razziale di base.",
                              badge: "Razza",
                            });
                          },
                        );
                      }

                      // Fallback to static race privileges if empty
                      if (racePrivileges.length === 0) {
                        const rawHeritage = (char.heritage || "Umano")
                          .toLowerCase()
                          .trim();
                        const staticRace =
                          STATIC_RACE_PRIVILEGES[rawHeritage] ||
                          STATIC_RACE_PRIVILEGES["umano"];
                        staticRace.forEach((p, idx) => {
                          racePrivileges.push({
                            id: `static-race-${rawHeritage}-${idx}`,
                            title: p.nome,
                            desc: p.descrizione,
                            badge: "Razza",
                          });
                        });
                      }

                      // Find background
                      const selectedComm =
                        fetchedRaceData?.origine?.comunita?.find((c: any) => {
                          const cNome = (c.nome || "").toLowerCase().trim();
                          const charComm = (char.community || "")
                            .toLowerCase()
                            .trim();
                          return (
                            cNome === charComm ||
                            cNome.includes(charComm) ||
                            charComm.includes(cNome)
                          );
                        });
                      if (
                        selectedComm?.automatismi_comunita?.privilegi_nascosti
                      ) {
                        selectedComm.automatismi_comunita.privilegi_nascosti.forEach(
                          (p: any) => {
                            racePrivileges.push({
                              id: `dnd-comm-${p.id}`,
                              title: p.nome,
                              desc:
                                p.descrizione ||
                                formatEffects(p.effetti) ||
                                "Privilegio proveniente dal tuo Background.",
                              badge: "Background",
                            });
                          },
                        );
                      }

                      // 2. Resolve Class & Subclass (Archetype) Privileges
                      const classPrivilegesList: { className: string; level: number; privileges: any[] }[] = [];

                      (char.classes || [{ name: "Guerriero", subclass: "Generico", level: computedTotalLevel }]).forEach((clsInfo: any) => {
                        const maxLvl = clsInfo.level || 1;
                        const cName = clsInfo.name || "Guerriero";
                        const cSub = clsInfo.subclass || "";
                        const clsData = fetchedClassData?.[cName] || null;

                        const privilegesByLevel: Record<number, any[]> = {};

                        if (clsData?.classe?.progressione_mazzo) {
                          clsData.classe.progressione_mazzo.forEach(
                            (prog: any) => {
                              const lvl = prog.livello;
                              if (lvl <= maxLvl) {
                                if (prog.privilegi_sbloccati) {
                                  prog.privilegi_sbloccati.forEach((p: any) => {
                                    if (!privilegesByLevel[lvl])
                                      privilegesByLevel[lvl] = [];
                                    
                                    let options = undefined;
                                    let choiceKey = undefined;
                                    let title = p.nome;
                                    let desc = p.descrizione || formatEffects(p.effetti) || "Privilegio di classe.";
                                    
                                    if (p.id === "stile_combattimento" || p.effetti?.scelta_stile) {
                                      options = fetchedFightingStyles || [];
                                      choiceKey = `dnd-class-${cName}-${lvl}-${p.id}`;
                                      title = p.nome + " (Scelta)";
                                    }
                                    
                                    privilegesByLevel[lvl].push({
                                      id: `dnd-class-${cName}-${lvl}-${p.id}`,
                                      title: title,
                                      desc: desc,
                                      badge: "Classe",
                                      className: cName,
                                      options: options,
                                      choiceKey: choiceKey
                                    });
                                  });
                                }
                              }
                            },
                          );
                        }

                        console.log("clsData:", cName, cSub, clsData?.archetipi);
const selectedSub = clsData?.archetipi?.find(
                          (arc: any) => {
                            const arcNome = (arc.nome || arc.name || "").toLowerCase().trim();
                            const charSub = cSub.toLowerCase().trim();
                            return (
                              arcNome === charSub ||
                              arcNome.includes(charSub) ||
                              charSub.includes(arcNome)
                            );
                          }
                        ) || (clsData?.archetipi?.length === 1 ? clsData.archetipi[0] : undefined);

                        if (selectedSub?.progressione_archetipo) {
                          selectedSub.progressione_archetipo.forEach(
                            (prog: any) => {
                              const lvl = prog.livello;
                              if (lvl <= maxLvl) {
                                if (prog.privilegi) {
                                  prog.privilegi.forEach((p: any) => {
                                    if (!privilegesByLevel[lvl])
                                      privilegesByLevel[lvl] = [];
                                    privilegesByLevel[lvl].push({
                                      id: `dnd-subclass-${cName}-${lvl}-${p.id}`,
                                      title: p.nome,
                                      desc:
                                        p.descrizione ||
                                        formatEffects(p.effetti) ||
                                        "Privilegio di sottoclasse.",
                                      badge: "Sottoclasse",
                                      className: cName,
                                    });
                                  });
                                }
                              }
                            },
                          );
                        console.log("selectedSub found:", selectedSub?.name);
} else if (selectedSub?.progression) {
                          selectedSub.progression.forEach(
                            (prog: any) => {
                              const lvl = prog.level;
                              if (lvl <= maxLvl) {
                                if (prog.features_unlocked) {
                                  prog.features_unlocked.forEach((p: any) => {
                                    if (!privilegesByLevel[lvl])
                                      privilegesByLevel[lvl] = [];
                                    
                                    let fullDesc = p.description || "Privilegio di sottoclasse.";
                                    
                                    // if (p.choice_trigger && p.choice_trigger.options) {
                                    //   fullDesc += "\n\nOpzioni tra cui scegliere:\n" + p.choice_trigger.options.map((opt: any) => "- " + opt.name + ": " + opt.description).join("\n\n");
                                    // }

                                    privilegesByLevel[lvl].push({
                                      id: `dnd-subclass-${cName}-${lvl}-${p.id || p.name}`,
                                      title: p.name,
                                      desc: fullDesc,
                                      badge: "Sottoclasse",
                                      className: cName,
                                      options: p.choice_trigger?.options || undefined,
                                      choiceKey: p.choice_trigger ? `dnd-subclass-${cName}-${lvl}-${p.id || p.name}` : undefined,
                                    });
                                  });
                                }
                              }
                            },
                          );
                        }

                        const rawClass = cName.toLowerCase().trim();
                        const staticClassMap =
                          STATIC_CLASS_PRIVILEGES[rawClass] ||
                          STATIC_CLASS_PRIVILEGES["guerriero"];

                        for (let l = 1; l <= maxLvl; l++) {
                          if (
                            !privilegesByLevel[l] ||
                            privilegesByLevel[l].length === 0
                          ) {
                            const staticLvlPrivs = staticClassMap[l] || [];
                            if (staticLvlPrivs.length > 0) {
                              if (!privilegesByLevel[l])
                                privilegesByLevel[l] = [];
                              staticLvlPrivs.forEach((p, idx) => {
                                privilegesByLevel[l].push({
                                  id: `static-class-${rawClass}-${l}-${idx}`,
                                  title: p.nome,
                                  desc: p.descrizione,
                                  badge: "Classe",
                                  className: cName,
                                });
                              });
                            } else {
                              const dynLvlPrivs = getDynamicClassFeature(rawClass, l);
                              if (dynLvlPrivs.length > 0) {
                                if (!privilegesByLevel[l])
                                  privilegesByLevel[l] = [];
                                dynLvlPrivs.forEach((p, idx) => {
                                  privilegesByLevel[l].push({
                                    id: `dyn-class-${rawClass}-${l}-${idx}`,
                                    title: p.nome,
                                    desc: p.descrizione,
                                    badge: "Classe",
                                    className: cName,
                                  });
                                });
                              }
                            }
                          }
                        }

                        
  Object.keys(privilegesByLevel).map(Number).sort((a,b)=>a-b).forEach(lvl => {
                          classPrivilegesList.push({
                            className: cName,
                            level: lvl,
                            privileges: privilegesByLevel[lvl],
                          });
                        });
                      });

                      // 3. Custom privileges
                      const customList = char.customFeaturesAndTraits || [];

                      // Proficiencies and languages lists
                      const profList =
                        char.customProficiencies !== undefined
                          ? char.customProficiencies
                          : (() => {
                              const base =
                                char.customProficienciesAndLanguages || [
                                  "Lingua Comune",
                                  "Armature Leggere",
                                  "Armi Semplici",
                                ];
                              return base.filter(
                                (x: string) =>
                                  !x.toLowerCase().includes("lingua"),
                              );
                            })();

                      const langList =
                        char.customLanguages !== undefined
                          ? char.customLanguages
                          : (() => {
                              const base =
                                char.customProficienciesAndLanguages || [
                                  "Lingua Comune",
                                  "Armature Leggere",
                                  "Armi Semplici",
                                ];
                              return base.filter((x: string) =>
                                x.toLowerCase().includes("lingua"),
                              );
                            })();

                      // Filter calculations
                      const query = rightColumnSearch.toLowerCase().trim();
                      const matchesSearch = (text: string) => {
                        if (!query) return true;
                        return (text || "").toLowerCase().includes(query);
                      };

                      const charRace = (char.heritage || "Umano").toLowerCase();
                      const charClass = (char.classes || [])
                        .map((c: any) => c.name || "Guerriero")
                        .join(" ")
                        .toLowerCase();
                      const charSubclass = (char.classes || [])
                        .map((c: any) => c.subclass || "")
                        .join(" ")
                        .toLowerCase();
                      const charBackground = (
                        char.community || ""
                      ).toLowerCase();

                      const isRaceMatch = query && charRace.includes(query);
                      const isClassMatch =
                        query &&
                        (charClass.includes(query) ||
                          charSubclass.includes(query));
                      const isBackgroundMatch =
                        query && charBackground.includes(query);

                      const filterPrivilegeList = (
                        list: any[],
                        badgeType:
                          | "Razza"
                          | "Background"
                          | "Classe"
                          | "Sottoclasse"
                          | "Personalizzato",
                      ) => {
                        return list.filter((item) => {
                          if (!query) return true;
                          if (
                            matchesSearch(item.title) ||
                            matchesSearch(item.desc)
                          )
                            return true;
                          if (badgeType === "Razza" && isRaceMatch) return true;
                          if (
                            (badgeType === "Classe" ||
                              badgeType === "Sottoclasse") &&
                            isClassMatch
                          )
                            return true;
                          if (badgeType === "Background" && isBackgroundMatch)
                            return true;
                          return false;
                        });
                      };

                      const filteredRacePrivs = filterPrivilegeList(
                        racePrivileges.filter((p) => p.badge === "Razza"),
                        "Razza",
                      );
                      const filteredBackgroundPrivs = filterPrivilegeList(
                        racePrivileges.filter((p) => p.badge === "Background"),
                        "Background",
                      );

                      const filteredClassPrivilegesList: { className: string; level: number; privileges: any[] }[] = [];
                      classPrivilegesList.forEach((group) => {
                        const filteredList = filterPrivilegeList(group.privileges, "Classe");
                        if (filteredList.length > 0) {
                          filteredClassPrivilegesList.push({
                            ...group,
                            privileges: filteredList,
                          });
                        }
                      });

                      const filteredCustomList = filterPrivilegeList(
                        customList,
                        "Personalizzato",
                      );

                      const filteredProfList = profList.filter(
                        (item: string) => {
                          if (!query) return true;
                          return (
                            matchesSearch(item) ||
                            isClassMatch ||
                            isRaceMatch ||
                            isBackgroundMatch
                          );
                        },
                      );

                      const filteredLangList = langList.filter(
                        (item: string) => {
                          if (!query) return true;
                          return (
                            matchesSearch(item) ||
                            isClassMatch ||
                            isRaceMatch ||
                            isBackgroundMatch
                          );
                        },
                      );

                      const isFilterActive = (id: string) => {
                        if (id.startsWith("classe_")) {
                          const clsName = id.replace("classe_", "");
                          return selectedColumnFilters.length === 0 || selectedColumnFilters.includes(id);
                        }
                        return (
                          selectedColumnFilters.length === 0 ||
                          selectedColumnFilters.includes(id)
                        );
                      };

                      return (
                        <div className="flex flex-col gap-4">
                          {/* SECTION 1: RAZZA */}
                          {isFilterActive("razza") &&
                            filteredRacePrivs.length > 0 && (
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1"><span className="text-[10px] sm:text-xs font-black font-cinzel text-white uppercase tracking-widest">{char.heritage || "Razza"}</span></div><div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">Privilegi di razza: {char.heritage || "Razza"}</div>
                                <div className="flex flex-col gap-2">
                                  {filteredRacePrivs.map((item: any) => {
                                    const isOpen = expandedTraitId === item.id;
                                    const isTenaciaImplacabile =
                                      item.title.toLowerCase().trim() === "tenacia implacabile";

                                    if (isTenaciaImplacabile) {
                                      return (
                                        <div
                                          key={item.id}
                                          className="border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                        >
                                          <div
                                            onClick={() =>
                                              setExpandedTraitId(
                                                isOpen ? null : item.id,
                                              )
                                            }
                                            className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                          >
                                            <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                              <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                {item.title}
                                              </span>
                                              <div className="flex items-center gap-1">
                                                <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono mr-1">
                                                  {char.relentless_endurance_used ? "Usato" : "Pronto"}
                                                </span>
                                                <div
                                                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                    char.relentless_endurance_used ? "border-white/20" : "border-yellow-500"
                                                  }`}
                                                >
                                                  {!char.relentless_endurance_used && (
                                                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                            <ChevronDown
                                              size={13}
                                              className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                            />
                                          </div>
                                          {isOpen && (
                                            <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                                              <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                            </div>
                                          )}
                                        </div>
                                      );
                                    }

                                    return (
                                      <div
                                        key={item.id}
                                        className="border border-white/5 hover:border-white/12 rounded-xl bg-white/[0.015] hover:bg-white/[0.035] transition-all overflow-hidden flex flex-col shrink-0"
                                      >
                                        <div
                                          onClick={() =>
                                            setExpandedTraitId(
                                              isOpen ? null : item.id,
                                            )
                                          }
                                          className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                        >
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black">
                                              {item.title}
                                            </span>
                                          </div>
                                          <ChevronDown
                                            size={13}
                                            className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                          />
                                        </div>
                                        {isOpen && (
                                          <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20">
                                            <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          {/* SECTION 1.5: BACKGROUND */}
                          {isFilterActive("background") &&
                            filteredBackgroundPrivs.length > 0 && (
                              <div className="flex flex-col gap-2">
                                <div className="text-[9px] uppercase tracking-wider text-white/70 font-black font-sans border-b border-white/5 pb-1 select-none">
                                  Privilegi di Background:{" "}
                                  {char.community || "Background"}
                                </div>
                                <div className="flex flex-col gap-2">
                                  {filteredBackgroundPrivs.map((item: any) => {
                                    const isOpen = expandedTraitId === item.id;
                                    return (
                                      <div
                                        key={item.id}
                                        className="border border-white/5 hover:border-white/12 rounded-xl bg-white/[0.015] hover:bg-white/[0.035] transition-all overflow-hidden flex flex-col shrink-0"
                                      >
                                        <div
                                          onClick={() =>
                                            setExpandedTraitId(
                                              isOpen ? null : item.id,
                                            )
                                          }
                                          className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                        >
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black">
                                              {item.title}
                                            </span>
                                          </div>
                                          <ChevronDown
                                            size={13}
                                            className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                          />
                                        </div>
                                        {isOpen && (
                                          <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20">
                                            <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          {/* SECTION 2: CLASSE E SOTTOCLASSE SPLIT BY LEVEL */}
                          {(() => {
                            let lastClassName = "";
                            return filteredClassPrivilegesList.map((group) => {
                              const { className, level, privileges } = group;
                              const filterId = `classe_${className.toLowerCase()}`;
                              if (!isFilterActive(filterId)) return null;
                              if (privileges.length === 0) return null;

                              const isFirstOfClass = lastClassName !== className;
                              lastClassName = className;

                              return (
                                <React.Fragment key={`lvl-group-${className}-${level}`}>
                                  {isFirstOfClass && (
                                    <div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1">
                                      <span className="text-[10px] sm:text-xs font-black font-cinzel text-white uppercase tracking-widest">
                                        {className}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex flex-col gap-2">
                                    <div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">
                                      Privilegi di Classe: {className} Livello {level}
                                    </div>
                                <div className="flex flex-col gap-2">
                                  {privileges.map((item: any) => {
                                    const isOpen =
                                      expandedTraitId === item.id;
                                    const isIra =
                                      item.title.toLowerCase().trim() ===
                                        "ira" ||
                                      item.title.toLowerCase().trim() ===
                                        "ira barbarica";

                                    if (isIra) {
                                        const maxRage = getMaxRageSlots(char);
                                        const currentSlots =
                                          char.rage_slots !== undefined
                                            ? char.rage_slots
                                            : maxRage;
                                        return (
                                          <div
                                            key={item.id}
                                            className={`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl ${
                                              char.is_raging
                                                ? "border-red-500/40 bg-red-950/[0.03] hover:border-red-500/60"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }`}
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>

                                                {/* Minipips logic in header with crossed axes */}
                                                <div
                                                  className="flex items-center gap-1"
                                                  onClick={(e) =>
                                                    e.stopPropagation()
                                                  }
                                                >
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono mr-1">
                                                    Slot:
                                                  </span>
                                                  {[...Array(maxRage)].map((_, i) => {
                                                    const isSpent =
                                                      i >= currentSlots;
                                                    return (
                                                      <div
                                                        key={i}
                                                        className={`w-4 h-4 rounded-full border flex items-center justify-center cursor-default ${
                                                          isSpent ? "border-white/20" : "border-yellow-500"
                                                        }`}
                                                      >
                                                        {!isSpent && (
                                                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                        )}
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-3">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />

                                                {char.is_raging && (
                                                  <div className="rounded-lg bg-red-950/25 border border-red-500/15 p-2 flex flex-col gap-1 text-[9px] sm:text-[10px] text-red-200 font-sans">
                                                    <span className="font-black uppercase tracking-wider text-red-400">
                                                      IRA ATTIVA: Vantaggi
                                                      automatici
                                                    </span>
                                                    <div className="flex flex-col gap-0.5 mt-1 font-medium italic">
                                                      <div>
                                                        • Vantaggio ai{" "}
                                                        <b>
                                                          Tiri Salvezza su Forza
                                                        </b>
                                                      </div>
                                                      <div>
                                                        • Vantaggio alle prove e
                                                        tiri di{" "}
                                                        <b>
                                                          Caratteristica su
                                                          Forza
                                                        </b>{" "}
                                                        e <b>Atletica</b>
                                                      </div>
                                                      <div>
                                                        • Aumento di <b>+{(() => {
                                                            const barbarianClass = char.classes?.find((c: any) => {
                                                              const name = (c.name || "").toLowerCase().trim();
                                                              return name === "barbaro" || name.includes("barbarian");
                                                            });
                                                            const barbarianLevel = barbarianClass ? (barbarianClass.level || 1) : (computedTotalLevel);
                                                            if (barbarianLevel >= 16) return 4;
                                                            if (barbarianLevel >= 9) return 3;
                                                            return 2;
                                                        })()}</b> ai danni con <b>Armi da Mischia</b>
                                                      </div>
                                                      <div className="text-red-400/70 mt-0.5">
                                                        •{" "}
                                                        <i>
                                                          Dimezzamento e calcoli
                                                          di danno restano
                                                          manuali
                                                        </i>
                                                      </div>
                                                    </div>
                                                  </div>
                                                )}

                                                <div className="flex gap-2">
                                                  {char.is_raging ? (
                                                    <button
                                                      type="button"
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleToggleRage();
                                                      }}
                                                      className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest py-2 px-3 rounded-lg transition-all duration-200 cursor-pointer text-center animate-pulse"
                                                    >
                                                      Disattiva Ira
                                                    </button>
                                                  ) : (
                                                    <button
                                                      type="button"
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleToggleRage();
                                                      }}
                                                      className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest py-2 px-3 rounded-lg transition-all duration-200 cursor-pointer text-center"
                                                    >
                                                      Attiva Ira
                                                    </button>
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      const isAzioneImpetuosa =
                                        item.title.toLowerCase().trim() === "azione impetuosa" ||
                                        item.title.toLowerCase().trim() === "action surge";

                                      if (isAzioneImpetuosa) {
                                        return (
                                          <div
                                            key={item.id}
                                            className="border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono mr-1">
                                                    {char.action_surge_used ? "Usato" : "Pronto"}
                                                  </span>
                                                  <div
                                                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                      char.action_surge_used ? "border-white/20" : "border-yellow-500"
                                                    }`}
                                                  >
                                                    {!char.action_surge_used && (
                                                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                                {!char.action_surge_used && (
                                                  <button
                                                    onClick={() => {
                                                      setChar((p: any) => {
                                                        const updated = { ...p, action_surge_used: true };
                                                        saveToSlot(updated);
                                                        return updated;
                                                      });
                                                    }}
                                                    className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all"
                                                  >
                                                    Attiva privilegio
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      const isIrruente =
                                        item.title.toLowerCase().trim() ===
                                          "attacco irruente" ||
                                        item.title.toLowerCase().trim() ===
                                          "attacco irruente (reckless attack)" ||
                                        item.title.toLowerCase().trim() ===
                                          "reckless attack";

                                      if (isIrruente) {
                                        return (
                                          <div
                                            key={item.id}
                                            className={`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl ${
                                              char.is_reckless
                                                ? "border-red-500/40 bg-red-950/[0.03] hover:border-red-500/60"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }`}
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono">
                                                    {char.is_reckless ? "Attivo" : "Pronto"}
                                                  </span>
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-3">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                                <div className="flex gap-2 mt-1">
                                                  <button
                                                    type="button"
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      handleToggleReckless();
                                                    }}
                                                    className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all"
                                                  >
                                                    {char.is_reckless ? "Disattiva privilegio" : "Attiva privilegio"}
                                                  </button>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      const isDifesaSemplicità =
                                        (item.title || "")
                                          .toLowerCase()
                                          .includes("difesa senza armatura") ||
                                        (item.title || "")
                                          .toLowerCase()
                                          .includes("unarmored defense");
                                      if (isDifesaSemplicità) {
                                        const isBarbarianClass =
                                          char.classes?.some((c: any) => {
                                            const name = (c.name || "")
                                              .toLowerCase()
                                              .trim();
                                            return (
                                              name === "barbaro" ||
                                              name.includes("barbarian")
                                            );
                                          });
                                        const hasArmor =
                                          char.activeArmor &&
                                          char.activeArmor.name &&
                                          char.activeArmor.name.toLowerCase() !==
                                            "nessuna" &&
                                          char.activeArmor.name.toLowerCase() !==
                                            "nessuno" &&
                                          char.activeArmor.name.toLowerCase() !==
                                            "none";

                                        const isUnarmoredDefActive =
                                          isBarbarianClass && !hasArmor;

                                        return (
                                          <div
                                            key={item.id}
                                            className={`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl ${
                                              isUnarmoredDefActive
                                                ? "border-cyan-500/25 bg-cyan-950/[0.015] hover:border-cyan-500/40"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }`}
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center gap-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2.5">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      
                                      const isManifestareEco = (item.title || "").toLowerCase().trim() === "manifestare eco";
                                      if (isManifestareEco) {
                                        return (
                                          <div
                                            key={item.id}
                                            className={`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl ${
                                              char.manifestare_eco_active
                                                ? "border-cyan-500/25 bg-cyan-950/[0.015] hover:border-cyan-500/40"
                                                : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"
                                            }`}
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono">
                                                    {char.manifestare_eco_active ? "Attivo" : "Pronto"}
                                                  </span>
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                                <button
                                                  onClick={() => {
                                                    const isArmyActive = char.army_of_shadow_used && [0, 1, 2, 3].some(i => !char.customWeaponsBoxes?.[i]?.dead);
                                                    if (!char.manifestare_eco_active && isArmyActive) {
                                                      setShowManifestareEcoBlockedModal(true);
                                                    } else {
                                                      setChar((p: any) => ({
                                                        ...p,
                                                        manifestare_eco_active: !p.manifestare_eco_active,
                                                        main_echo: !p.manifestare_eco_active ? { ...(p.main_echo || {}), dead: false, counter: 1 } : p.main_echo
                                                      }));
                                                    }
                                                  }}
                                                  className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all mt-1"
                                                >
                                                  {char.manifestare_eco_active ? "Disattiva privilegio" : "Attiva privilegio"}
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      const isIncarnazione = (item.title || "").toLowerCase().trim() === "incarnazione dell'attacco";
                                      if (isIncarnazione) {
                                        const cosVal = Number(char.traits?.finesse !== undefined ? char.traits.finesse : computedCharacterTraits?.finesse) || 0;
                                        const maxSlots = Math.max(1, getDnDModifier(getDnDScore(cosVal)));
                                        const currentSlots = char.incarnazione_slots !== undefined ? char.incarnazione_slots : maxSlots;
                                        
                                        return (
                                          <div
                                            key={item.id}
                                            className="border border-white/5 hover:border-white/12 rounded-xl bg-white/[0.015] hover:bg-white/[0.035] transition-all overflow-hidden flex flex-col shrink-0"
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                                <div
                                                  className="flex items-center gap-1"
                                                  onClick={(e) =>
                                                    e.stopPropagation()
                                                  }
                                                >
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono mr-1">
                                                    Slot:
                                                  </span>
                                                  {[...Array(maxSlots)].map((_, i) => {
                                                    const isSpent =
                                                      i >= currentSlots;
                                                    return (
                                                      <div
                                                        key={i}
                                                        className={`w-4 h-4 rounded-full border flex items-center justify-center cursor-default ${
                                                          isSpent ? "border-white/20" : "border-yellow-500"
                                                        }`}
                                                      >
                                                        {!isSpent && (
                                                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                        )}
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                                {currentSlots > 0 && (
                                                  <button
                                                    onClick={() => update("incarnazione_slots", currentSlots - 1)}
                                                    className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all mt-1"
                                                  >
                                                    Attiva privilegio
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }
                                      
                                      const isRecuperareEnergie = 
                                        (item.title || "").toLowerCase().trim() === "recuperare energie" ||
                                        (item.title || "").toLowerCase().trim() === "second wind";
                                        
                                      if (isRecuperareEnergie) {
                                        return (
                                          <div
                                            key={item.id}
                                            className="border border-white/5 hover:border-white/12 rounded-xl bg-white/[0.015] hover:bg-white/[0.035] transition-all overflow-hidden flex flex-col shrink-0"
                                          >
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <div className="flex items-center justify-between w-full pr-1.5 min-w-0">
                                                <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white truncate font-black flex items-center gap-1.5">
                                                  {item.title}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                  <span className="text-[7.5px] font-black uppercase tracking-widest text-white/40 font-mono mr-1">
                                                    {char.second_wind_used ? "Usato" : "Pronto"}
                                                  </span>
                                                  <div
                                                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                      char.second_wind_used ? "border-white/20" : "border-yellow-500"
                                                    }`}
                                                  >
                                                    {!char.second_wind_used && (
                                                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20 flex flex-col gap-2">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc) }} />
                                                {!char.second_wind_used && (
                                                  <button
                                                    onClick={() => setShowSecondWindModal(true)}
                                                    className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black font-black uppercase text-[10px] tracking-widest rounded transition-all"
                                                  >
                                                    Attiva privilegio
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      let displayTitle = item.title;
                                      let displayDesc = item.desc;
                                      let displayOptions = item.options;
                                      let titleColor = "text-white";
                                      if (item.options && item.options.length > 0 && item.choiceKey) {
                                        const chosenOption = char.featureChoices?.[item.choiceKey];
                                        if (chosenOption) {
                                          if (item.title === "Spirito Totemico (Scelta)") {
                                            let prefix = "di ";
                                            const lower = chosenOption.toLowerCase();
                                            if (lower === "orso" || lower === "aquila" || lower === "alce") prefix = "dell'";
                                            else if (lower === "lupo" || lower === "cinghiale") prefix = "del ";
                                            else if (lower === "tigre" || lower === "pantera") prefix = "della ";
                                            
                                            displayTitle = `Spirito Totemico ${prefix}${chosenOption}`;
                                            titleColor = "text-white";
                                            
                                            if (!isEditMode) {
                                              const optDetails = item.options.find((o: any) => o.name === chosenOption);
                                              if (optDetails) {
                                                displayDesc = optDetails.description;
                                                displayOptions = null;
                                              }
                                            }
                                          } else if (item.title === "Stile di Combattimento (Scelta)") {
                                            displayTitle = "Stile di Combattimento";
                                            titleColor = "text-white";
                                            
                                            if (!isEditMode) {
                                              const optDetails = item.options.find((o: any) => o.name === chosenOption);
                                              if (optDetails) {
                                                displayDesc = `<strong class="text-[9.5px] sm:text-[10px] uppercase tracking-widest text-white font-black font-sans border-b border-white/10 pb-1 block mb-1 mt-2 first:mt-0 select-none">${chosenOption}</strong>${optDetails.description}`;
                                                displayOptions = null;
                                              }
                                            }
                                          } else {
                                            displayTitle = item.title.replace("(Scelta)", `(${chosenOption})`);
                                            titleColor = "text-yellow-600";
                                          }
                                        } else {
                                          if (item.title === "Stile di Combattimento (Scelta)") {
                                            displayTitle = "Stile di Combattimento";
                                          } else {
                                            displayTitle = item.title.replace("(Scelta)", "(Fai la tua scelta)");
                                          }
                                        }
                                      }
                                      
                                      const isSpiritoTotemico = item.title === "Spirito Totemico (Scelta)";
                                      const showRedLayout = char.is_raging && isSpiritoTotemico;
                                      
                                      return (
                                        <div
                                          key={item.id}
                                          className={`border transition-all overflow-hidden flex flex-col shrink-0 rounded-xl ${showRedLayout ? "border-red-500/40 bg-red-950/[0.03] hover:border-red-500/60" : "border-white/5 hover:border-white/12 bg-white/[0.015] hover:bg-white/[0.035]"}`}
                                        >
                                          <div
                                            onClick={() =>
                                              setExpandedTraitId(
                                                isOpen ? null : item.id,
                                              )
                                            }
                                            className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                          >
                                            <div className="flex items-center gap-1.5 min-w-0">
                                              <span className={`font-cinzel font-bold text-[10.5px] sm:text-xs truncate font-black ${titleColor}`}>
                                                {displayTitle}
                                              </span>
                                            </div>
                                            <ChevronDown
                                              size={13}
                                              className={`text-white/40 transition-transform shrink-0 ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                            />
                                          </div>
                                          {isOpen && (
                                            <div className="px-3 pb-3 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-2 bg-black/20">
                                              <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(displayDesc) }} />
                                              {displayOptions && displayOptions.length > 0 && (
                                                <div className="mt-4 flex flex-col gap-2 border border-white/10 p-3 rounded-lg bg-black/40">
                                                  <div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans mb-1 select-none">
                                                    Scegli un'opzione
                                                  </div>
                                                  <div className="flex flex-col gap-2">
                                                    {displayOptions.map((opt: any) => {
                                                      const isSelected = char.featureChoices?.[item.choiceKey] === opt.name;
                                                      const isAlreadyAcquired = !isSelected && Object.values(char.featureChoices || {}).includes(opt.name) && item.choiceKey?.includes('stile_combattimento');
                                                      return (
                                                        <div 
                                                          key={opt.name}
                                                          onClick={() => {
                                                            if (!isEditMode) return;
                                                            if (isSelected || isAlreadyAcquired) return;
                                                            
                                                            if (char.featureChoices?.[item.choiceKey]) {
                                                              setConfirmChoiceDialog({
                                                                choiceKey: item.choiceKey,
                                                                newOptionId: opt.name,
                                                                title: item.title
                                                              });
                                                            } else {
                                                              setChar((prev: any) => ({
                                                                ...prev,
                                                                featureChoices: {
                                                                  ...(prev.featureChoices || {}),
                                                                  [item.choiceKey]: opt.name
                                                                }
                                                              }));
                                                            }
                                                          }}
                                                          className={`p-2.5 rounded-md border flex flex-col gap-1.5 transition-all ${
                                                            isSelected 
                                                              ? "bg-white/[0.02] border-yellow-600/50" 
                                                              : isEditMode
                                                                ? "bg-white/[0.02] border-white/10 hover:border-yellow-600/30 hover:bg-white/[0.05] cursor-pointer"
                                                                : "bg-white/[0.02] border-white/10 opacity-50 cursor-not-allowed"
                                                          }`}
                                                        >
                                                          <div className="flex items-center gap-2">
                                                            <div className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center transition-colors ${isSelected ? "border-yellow-600 bg-yellow-600/30" : "border-white/30"}`}>
                                                              {isSelected && <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />}
                                                            </div>
                                                            <span className={`font-bold font-cinzel text-[11px] sm:text-xs ${isSelected ? "text-yellow-600/70" : "text-white"}`}>
                                                              {opt.name}
                                                            </span>
                                                          </div>
                                                          <div className={`text-[9px] sm:text-[10px] pl-5.5 leading-relaxed ${isSelected ? "text-white" : "text-white/60"}`}>
                                                            {opt.description}
                                                          </div>
                                                        </div>
                                                      );
                                                    })}
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                                </React.Fragment>
                              );
                            });
                          })()}

                          {/* SECTION 3: PERSONALIZZATI */}
                          {isFilterActive("personalizzato") && filteredCustomList.length > 0 && (<div className="flex flex-col gap-2"><div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1"><span className="text-[10px] sm:text-xs font-black font-cinzel text-white uppercase tracking-widest">Altri Privilegi & Tratti</span></div>
                              <div className="flex flex-col gap-2">
                                {filteredCustomList.map(
                                  (item: any, index: number) => {
                                    const origIdx = customList.findIndex(
                                      (x: any) => x.id === item.id,
                                    );
                                    const isOpen = expandedTraitId === item.id;
                                    return (
                                      <div
                                        key={item.id || index}
                                        className="border border-white/5 hover:border-white/15 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-all overflow-hidden flex flex-col shrink-0"
                                      >
                                        {isEditMode && origIdx !== -1 ? (
                                          <div className="p-2 sm:p-2.5 flex flex-col gap-1.5">
                                            <div className="flex items-center gap-2">
                                              <input
                                                type="text"
                                                placeholder="Nome del Privilegio"
                                                value={item.title}
                                                onChange={(e) => {
                                                  const newList = [
                                                    ...customList,
                                                  ];
                                                  newList[origIdx] = {
                                                    ...item,
                                                    title: e.target.value,
                                                  };
                                                  setChar((p: any) => ({
                                                    ...p,
                                                    customFeaturesAndTraits:
                                                      newList,
                                                  }));
                                                }}
                                                className="bg-white/[0.02] border border-white/10 rounded-lg px-2 py-0.5 text-[11px] text-white placeholder:text-white/25 focus:outline-none focus:border-yellow-600/50 flex-1 font-bold font-cinzel"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const newList =
                                                    customList.filter(
                                                      (_, idx: number) =>
                                                        idx !== origIdx,
                                                    );
                                                  setChar((p: any) => ({
                                                    ...p,
                                                    customFeaturesAndTraits:
                                                      newList,
                                                  }));
                                                }}
                                                className="text-red-500/60 hover:text-red-500 transition-colors p-1"
                                              >
                                                <Trash2 size={13} />
                                              </button>
                                            </div>
                                            <textarea
                                              placeholder="Descrizione dell'effetto..."
                                              value={item.desc}
                                              onChange={(e) => {
                                                const newList = [...customList];
                                                newList[origIdx] = {
                                                  ...item,
                                                  desc: e.target.value,
                                                };
                                                setChar((p: any) => ({
                                                  ...p,
                                                  customFeaturesAndTraits:
                                                    newList,
                                                }));
                                              }}
                                              rows={2}
                                              className="bg-white/[0.02] border border-white/10 rounded-lg px-2 py-1 text-[10.5px] text-white/85 placeholder:text-white/20 focus:outline-none focus:border-yellow-600/50 resize-none font-sans custom-scrollbar-thin"
                                            />
                                          </div>
                                        ) : (
                                          <>
                                            <div
                                              onClick={() =>
                                                setExpandedTraitId(
                                                  isOpen ? null : item.id,
                                                )
                                              }
                                              className="p-2 sm:p-2.5 flex items-center justify-between cursor-pointer select-none"
                                            >
                                              <span className="font-cinzel font-bold text-[10.5px] sm:text-xs text-white tracking-wide">
                                                {item.title ||
                                                  "Privilegio senza nome"}
                                              </span>
                                              <ChevronDown
                                                size={13}
                                                className={`text-white/40 transition-transform ${isOpen ? "rotate-180 text-yellow-600" : ""}`}
                                              />
                                            </div>
                                            {isOpen && (
                                              <div className="px-2 sm:px-2.5 pb-2 ml-px mr-px text-[10px] sm:text-[11px] leading-relaxed text-white/70 border-t border-white/5 pt-1.5 bg-black/20">
                                                <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: formatDescHtml(item.desc || "Nessuna descrizione fornita.") }} />
                                              </div>
                                            )}
                                          </>
                                        )}
                                      </div>
                                    );
                                  },
                                )}

                                {filteredCustomList.length === 0 && (
                                  <div className="w-full text-center py-4 text-white/20 text-[10px] sm:text-xs font-cinzel italic">
                                    {rightColumnSearch
                                      ? "Nessun risultato corrispondente."
                                      : "Nessun privilegio personalizzato inserito."}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* SECTION 4: COMPETENZE & LINGUAGGI */}
                          {(isFilterActive("competenze") ||
                            isFilterActive("linguaggi")) && (
                            <div className="flex flex-col gap-4 mt-2">
                              <div className="text-[10px] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest border-b border-white/5 pb-1.5 mb-1">
                                Competenze & Linguaggi
                              </div>

                              {isFilterActive("competenze") && (
                                <div className="flex flex-col gap-2">
                                  <div className="flex items-center justify-between border-b border-white/5 pb-1 shrink-0">
                                    <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-white/55">
                                      Competenze
                                    </span>
                                    {isEditMode && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setChar((p: any) => ({
                                            ...p,
                                            customProficiencies: [
                                              ...profList,
                                              "Nuova competenza",
                                            ],
                                          }));
                                        }}
                                        className="text-[8px] sm:text-[9.5px] font-black text-yellow-600 hover:text-yellow-500 transition-colors flex items-center gap-0.5 uppercase tracking-wider"
                                      >
                                        <Plus size={10} /> Aggiungi
                                      </button>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {filteredProfList.map(
                                      (item: string, index: number) => {
                                        const origIdx = profList.indexOf(item);
                                        return (
                                          <div
                                            key={`prof-${index}`}
                                            className={`px-2 py-1 rounded-lg text-[9.5px] sm:text-xs flex items-center gap-1.5 ${
                                              isEditMode
                                                ? "bg-yellow-600/5 border border-yellow-600/20 text-yellow-100"
                                                : "bg-white/[0.04] border border-white/10 text-white/80 font-medium hover:bg-white/[0.08] hover:border-white/20 transition-all"
                                            }`}
                                          >
                                            {isEditMode && origIdx !== -1 ? (
                                              <>
                                                <input
                                                  type="text"
                                                  value={item}
                                                  onChange={(e) => {
                                                    const newList = [
                                                      ...profList,
                                                    ];
                                                    newList[origIdx] =
                                                      e.target.value;
                                                    setChar((p: any) => ({
                                                      ...p,
                                                      customProficiencies:
                                                        newList,
                                                    }));
                                                  }}
                                                  className="bg-transparent border-none outline-none focus:ring-0 p-0 text-white w-20 sm:w-24 text-[9.5px] sm:text-xs font-medium font-sans"
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const newList =
                                                      profList.filter(
                                                        (_, idx) =>
                                                          idx !== origIdx,
                                                      );
                                                    setChar((p: any) => ({
                                                      ...p,
                                                      customProficiencies:
                                                        newList,
                                                    }));
                                                  }}
                                                  className="text-red-500/60 hover:text-red-500 transition-colors shrink-0"
                                                >
                                                  <X size={11} />
                                                </button>
                                              </>
                                            ) : (
                                              <span>{item}</span>
                                            )}
                                          </div>
                                        );
                                      },
                                    )}
                                    {filteredProfList.length === 0 && (
                                      <span className="text-white/20 text-[9px] sm:text-[10px] italic py-1 pl-1">
                                        {rightColumnSearch
                                          ? "Nessun risultato corrispondente."
                                          : "Nessuna competenza inserita."}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              {isFilterActive("linguaggi") && (
                                <div className="flex flex-col gap-2">
                                  <div className="flex items-center justify-between border-b border-white/5 pb-1 shrink-0">
                                    <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-white/55">
                                      Linguaggi
                                    </span>
                                    {isEditMode && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setChar((p: any) => ({
                                            ...p,
                                            customLanguages: [
                                              ...langList,
                                              "Nuovo linguaggio",
                                            ],
                                          }));
                                        }}
                                        className="text-[8px] sm:text-[9.5px] font-black text-yellow-600 hover:text-yellow-500 transition-colors flex items-center gap-0.5 uppercase tracking-wider"
                                      >
                                        <Plus size={10} /> Aggiungi
                                      </button>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {filteredLangList.map(
                                      (item: string, index: number) => {
                                        const origIdx = langList.indexOf(item);
                                        return (
                                          <div
                                            key={`lang-${index}`}
                                            className={`px-2 py-1 rounded-lg text-[9.5px] sm:text-xs flex items-center gap-1.5 ${
                                              isEditMode
                                                ? "bg-yellow-600/5 border border-yellow-600/20 text-yellow-100"
                                                : "bg-white/[0.04] border border-white/10 text-white/80 font-medium hover:bg-white/[0.08] hover:border-white/20 transition-all"
                                            }`}
                                          >
                                            {isEditMode && origIdx !== -1 ? (
                                              <>
                                                <input
                                                  type="text"
                                                  value={item}
                                                  onChange={(e) => {
                                                    const newList = [
                                                      ...langList,
                                                    ];
                                                    newList[origIdx] =
                                                      e.target.value;
                                                    setChar((p: any) => ({
                                                      ...p,
                                                      customLanguages: newList,
                                                    }));
                                                  }}
                                                  className="bg-transparent border-none outline-none focus:ring-0 p-0 text-white w-20 sm:w-24 text-[9.5px] sm:text-xs font-medium font-sans"
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const newList =
                                                      langList.filter(
                                                        (_, idx) =>
                                                          idx !== origIdx,
                                                      );
                                                    setChar((p: any) => ({
                                                      ...p,
                                                      customLanguages: newList,
                                                    }));
                                                  }}
                                                  className="text-red-500/60 hover:text-red-500 transition-colors shrink-0"
                                                >
                                                  <X size={11} />
                                                </button>
                                              </>
                                            ) : (
                                              <span>{item}</span>
                                            )}
                                          </div>
                                        );
                                      },
                                    )}
                                    {filteredLangList.length === 0 && (
                                      <span className="text-white/20 text-[9px] sm:text-[10px] italic py-1 pl-1">
                                        {rightColumnSearch
                                          ? "Nessun risultato corrispondente."
                                          : "Nessun linguaggio inserito."}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "inventory" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col lg:flex-row w-full gap-8 items-start h-full overflow-hidden"
              >
                <div className="space-y-6 w-full lg:w-[48%] h-full lg:overflow-y-auto lg:pr-4 hide-scrollbar flex flex-col shrink-0">
                  
                  <SectionTitle
                    title="DOTAZIONE EQUIPAGGIATA"
                    className="mb-6 mt-0"
                  />

                  {/* ARMI EQUIPAGGIATE */}
                  <div className="mb-3">
                    <div className="flex items-center gap-3 px-1 mb-3">
                      <div className="h-[1px] flex-1 bg-gradient-to-l from-white/10 to-transparent" />
                      <h4 className="font-cinzel text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                        Armi
                      </h4>
                      <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                    </div>
                    <div className="space-y-2 px-1">
                      {primaryWeapon ? (
                        <HorizontalWeaponCard
                          weapon={primaryWeapon}
                          label="ARMA PRIMARIA"
                          proficiency={char.proficiency.current}
                          characteristicMod={primaryWeapon ? getDnDModifier(getDnDScore(computedCharacterTraits[primaryWeapon.trait] || 0)) + getWeaponModifiers(primaryWeapon).damageBonus : 0}
                          attackMod={primaryWeapon ? getDnDModifier(getDnDScore(computedCharacterTraits[primaryWeapon.trait] || 0)) + getWeaponModifiers(primaryWeapon).attackBonus + char.proficiency.current + (primaryWeapon.originalCard?.raw?.combat_logic?.attack_modifier_bonus || primaryWeapon.attackModifierBonus || 0) : 0}
                          isCrit={!!char.weaponCriticals?.[primaryWeapon?.id]}
                          isRaging={char.is_raging}
                          rageDamageBonus={(() => {
                            const barbarianClass = char.classes?.find((c: any) => {
                              const name = (c.name || "").toLowerCase().trim();
                              return name === "barbaro" || name.includes("barbarian");
                            });
                            const barbarianLevel = barbarianClass ? (barbarianClass.level || 1) : (computedTotalLevel);
                            if (barbarianLevel >= 16) return 4;
                            if (barbarianLevel >= 9) return 3;
                            return 2;
                          })()}
                          onRollAttack={() => rollAttack(primaryWeapon)}
                          onRollDamage={() => setWeaponForDamage(primaryWeapon)}
                          hideButtons={true}
                          actionLabel="Riponi nell'inventario"
                          onAction={() => depositWeapon(primaryWeapon.id)}
                          alternativeMode={char.weaponModes?.[primaryWeapon.id]}
                          onToggleAlternativeMode={() =>
                            handleToggleWeaponMode(primaryWeapon.id)
                          }
                          selectedTrait={
                            char.weaponTraits?.[primaryWeapon.id] || "Forza"
                          }
                          onSelectTrait={(val: string) =>
                            handleSetWeaponTrait(primaryWeapon.id, val)
                          }
                          ammo={
                            char.weaponAmmo?.[primaryWeapon.id] !== undefined
                              ? char.weaponAmmo[primaryWeapon.id]
                              : 20
                          }
                          onSetAmmo={(newAmmo: number) =>
                            handleSetWeaponAmmo(primaryWeapon.id, newAmmo)
                          }
                          requiresAmmo={
                            !!(
                              primaryWeapon.originalCard?.raw?.combat_logic
                                ?.requires_ammunition ||
                              primaryWeapon.raw?.combat_logic
                                ?.requires_ammunition
                            )
                          }
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-4 border border-dashed border-white/10 rounded-lg bg-white/[0.02]">
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                            Slot Arma Primaria Vuoto
                          </span>
                          <span className="text-[9px] uppercase tracking-widest text-yellow-600/70 text-center">
                            equipaggia un'arma primaria dal tuo inventario
                          </span>
                        </div>
                      )}

                      {secondaryWeapon ? (
                        <HorizontalWeaponCard
                          weapon={secondaryWeapon}
                          label="ARMA SECONDARIA"
                          proficiency={char.proficiency.current}
                          characteristicMod={
                            secondaryWeapon
                              ? (getWeaponModifiers(secondaryWeapon).offhandModifierAllow
                                  ? getDnDModifier(getDnDScore(computedCharacterTraits[secondaryWeapon.trait] || 0))
                                  : Math.min(0, getDnDModifier(getDnDScore(computedCharacterTraits[secondaryWeapon.trait] || 0)))) + getWeaponModifiers(secondaryWeapon).damageBonus
                              : 0
                          }
                          attackMod={secondaryWeapon ? getDnDModifier(getDnDScore(computedCharacterTraits[secondaryWeapon.trait] || 0)) + getWeaponModifiers(secondaryWeapon).attackBonus + char.proficiency.current + (secondaryWeapon.originalCard?.raw?.combat_logic?.attack_modifier_bonus || secondaryWeapon.attackModifierBonus || 0) : 0}
                          isCrit={!!char.weaponCriticals?.[secondaryWeapon?.id]}
                          isRaging={char.is_raging}
                          rageDamageBonus={(() => {
                            const barbarianClass = char.classes?.find((c: any) => {
                              const name = (c.name || "").toLowerCase().trim();
                              return name === "barbaro" || name.includes("barbarian");
                            });
                            const barbarianLevel = barbarianClass ? (barbarianClass.level || 1) : (computedTotalLevel);
                            if (barbarianLevel >= 16) return 4;
                            if (barbarianLevel >= 9) return 3;
                            return 2;
                          })()}
                          onRollAttack={() => rollAttack(secondaryWeapon)}
                          onRollDamage={() =>
                            setWeaponForDamage({...secondaryWeapon, isSecondary: true})
                          }
                          hideButtons={true}
                          actionLabel="Riponi nell'inventario"
                          onAction={() => depositWeapon(secondaryWeapon.id)}
                          alternativeMode={
                            char.weaponModes?.[secondaryWeapon.id]
                          }
                          onToggleAlternativeMode={() =>
                            handleToggleWeaponMode(secondaryWeapon.id)
                          }
                          durabilityState={shieldDurability}
                          selectedTrait={
                            char.weaponTraits?.[secondaryWeapon.id] || "Forza"
                          }
                          onSelectTrait={(val: string) =>
                            handleSetWeaponTrait(secondaryWeapon.id, val)
                          }
                          ammo={
                            char.weaponAmmo?.[secondaryWeapon.id] !== undefined
                              ? char.weaponAmmo[secondaryWeapon.id]
                              : 20
                          }
                          onSetAmmo={(newAmmo: number) =>
                            handleSetWeaponAmmo(secondaryWeapon.id, newAmmo)
                          }
                          requiresAmmo={
                            !!(
                              secondaryWeapon.originalCard?.raw?.combat_logic
                                ?.requires_ammunition ||
                              secondaryWeapon.raw?.combat_logic
                                ?.requires_ammunition
                            )
                          }
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-4 border border-dashed border-white/10 rounded-lg bg-white/[0.02]">
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                            Slot Arma Secondaria / Scudo Vuoto
                          </span>
                          <span className="text-[9px] uppercase tracking-widest text-yellow-600/70 text-center">
                            equipaggia un'arma secondaria dal tuo inventario
                          </span>
                        </div>
                      )}


                      {rangedWeapon ? (
                        <HorizontalWeaponCard
                          weapon={rangedWeapon}
                          label="ARMA A DISTANZA"
                          proficiency={char.proficiency.current}
                          characteristicMod={rangedWeapon ? getDnDModifier(getDnDScore(computedCharacterTraits[rangedWeapon.trait] || 0)) + getWeaponModifiers(rangedWeapon).damageBonus : 0}
                          attackMod={rangedWeapon ? getDnDModifier(getDnDScore(computedCharacterTraits[rangedWeapon.trait] || 0)) + getWeaponModifiers(rangedWeapon).attackBonus + char.proficiency.current + (rangedWeapon.originalCard?.raw?.combat_logic?.attack_modifier_bonus || rangedWeapon.attackModifierBonus || 0) : 0}
                          isCrit={!!char.weaponCriticals?.[rangedWeapon?.id]}
                          isRaging={char.is_raging}
                          rageDamageBonus={(() => {
                            const barbarianClass = char.classes?.find((c: any) => {
                              const name = (c.name || "").toLowerCase().trim();
                              return name === "barbaro" || name.includes("barbarian");
                            });
                            const barbarianLevel = barbarianClass ? (barbarianClass.level || 1) : (computedTotalLevel);
                            if (barbarianLevel >= 16) return 4;
                            if (barbarianLevel >= 9) return 3;
                            return 2;
                          })()}
                          onRollAttack={() => rollAttack(rangedWeapon)}
                          onRollDamage={() => setWeaponForDamage(rangedWeapon)}
                          hideButtons={true}
                          actionLabel="Riponi nell'inventario"
                          onAction={() => depositWeapon(rangedWeapon.id)}
                          alternativeMode={char.weaponModes?.[rangedWeapon.id]}
                          onToggleAlternativeMode={() =>
                            handleToggleWeaponMode(rangedWeapon.id)
                          }
                          selectedTrait={
                            char.weaponTraits?.[rangedWeapon.id] || "Forza"
                          }
                          onSelectTrait={(val: string) =>
                            handleSetWeaponTrait(rangedWeapon.id, val)
                          }
                          ammo={
                            char.weaponAmmo?.[rangedWeapon.id] !== undefined
                              ? char.weaponAmmo[rangedWeapon.id]
                              : 20
                          }
                          onSetAmmo={(newAmmo: number) =>
                            handleSetWeaponAmmo(rangedWeapon.id, newAmmo)
                          }
                          requiresAmmo={
                            !!(
                              rangedWeapon.originalCard?.raw?.combat_logic
                                ?.requires_ammunition ||
                              rangedWeapon.raw?.combat_logic
                                ?.requires_ammunition
                            )
                          }
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-4 border border-dashed border-white/10 rounded-lg bg-white/[0.02]">
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                            Slot Arma a Distanza Vuoto
                          </span>
                          <span className="text-[9px] uppercase tracking-widest text-yellow-600/70 text-center">
                            equipaggia un'arma a distanza dal tuo inventario
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SLOT ARMATURA */}
                  <div className="mb-6">
                    <div className="flex items-center gap-3 px-1 mb-3">
                      <div className="h-[1px] flex-1 bg-gradient-to-l from-white/10 to-transparent" />
                      <h4 className="font-cinzel text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                        Armatura
                      </h4>
                      <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                    </div>
                    <div className="px-1">
                      {char.activeArmor.name !== "Nessuna" ? (
                        <ShopItemCard
                          itemGroup={{
                            name: char.activeArmor.name,
                            variants: {
                              [char.activeArmor.originalCard?.raw?.rank || 1]:
                                char.activeArmor.originalCard ||
                                createOriginalCardForArmor(char.activeArmor),
                            },
                          }}
                          category="Armature"
                          actionLabel="Riponi nell'inventario"
                          proficiency={char.proficiency.current}
                          onAction={() => depositArmor()}
                          startCollapsed={true}
                          durabilityState={armorDurability}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-4 border border-dashed border-white/10 rounded-lg bg-white/[0.02]">
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                            Slot Armatura Vuoto
                          </span>
                          <span className="text-[9px] uppercase tracking-widest text-yellow-600/70 text-center">
                            Equipaggia un'armatura dal tuo inventario
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-[52%] h-full flex flex-col overflow-hidden pb-4">
                  {/* Intestazione fissa (Titolo, Barra di ricerca, Filtri) */}
                  <div className="flex-shrink-0 space-y-4 mb-4">
                    <SectionTitle title="INVENTARIO" className="mb-2 mt-0" />

                    {/* Search Bar */}
                    <div className="px-1 flex items-stretch gap-1.5 sm:gap-2 h-[32px] sm:h-[36px] w-full">
                      <div className="relative group flex-1 h-full">
                        <Search
                          size={14}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-yellow-600 transition-colors"
                        />
                        <input
                          type="text"
                          placeholder="Cerca nell'inventario..."
                          value={inventorySearchQuery}
                          onChange={(e) =>
                            setInventorySearchQuery(e.target.value)
                          }
                          className="w-full h-full bg-white/[0.03] border border-white/10 rounded-xl py-0 pl-10 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-yellow-600/50 focus:bg-white/[0.05] transition-all"
                        />
                        {inventorySearchQuery && (
                          <button
                            onClick={() => setInventorySearchQuery("")}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() =>
                          setInventoryShowFilters(!inventoryShowFilters)
                        }
                        className={`w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border ${
                          inventoryShowFilters ||
                          inventorySelectedCategories.length > 0 ||
                          inventorySelectedRanks.length > 0
                            ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.3)]"
                            : "bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <SlidersHorizontal size={18} />
                      </button>
                      <button
                        onClick={() => setActiveTab("shop")}
                        className="w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                        title="Apri Negozio"
                      >
                        <ShoppingCart size={18} />
                      </button>
                    </div>

                    <AnimatePresence>
                      {inventoryShowFilters && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden px-1"
                        >
                          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-4">
                            <div>
                              <div className="text-[9px] uppercase font-black text-white/40 tracking-widest mb-2 px-1">
                                Sezioni
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() =>
                                    setInventorySelectedCategories([])
                                  }
                                  className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                                    inventorySelectedCategories.length === 0
                                      ? "bg-white/20 border-white/30 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                                      : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                                  }`}
                                >
                                  Tutte le Sezioni
                                </button>
                                {[
                                  "Armi",
                                  "Armature",
                                  "Consumabili comuni",
                                  "Oggetti di Classe",
                                  "Oggetti comuni",
                                  "Equipaggiamento iniziale",
                                ].map((cat: any) => (
                                  <button
                                    key={cat}
                                    onClick={() => {
                                      if (
                                        inventorySelectedCategories.includes(
                                          cat,
                                        )
                                      ) {
                                        setInventorySelectedCategories(
                                          inventorySelectedCategories.filter(
                                            (c) => c !== cat,
                                          ),
                                        );
                                      } else {
                                        setInventorySelectedCategories([
                                          ...inventorySelectedCategories,
                                          cat,
                                        ]);
                                      }
                                    }}
                                    className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                                      inventorySelectedCategories.includes(cat)
                                        ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_10px_rgba(202,138,4,0.3)]"
                                        : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                                    }`}
                                  >
                                    {cat}
                                  </button>
                                ))}
                              </div>

                              {(inventorySelectedCategories.length > 0 ||
                                inventorySelectedRanks.length > 0) && (
                                <div className="pt-4 flex justify-center border-t border-white/5 mt-4">
                                  <button
                                    onClick={() => {
                                      setInventorySelectedCategories([]);
                                      setInventorySelectedRanks([]);
                                    }}
                                    className="text-[9px] uppercase font-black tracking-widest text-white/40 hover:text-white transition-colors"
                                  >
                                    Disattiva tutti i filtri attivi
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 hide-scrollbar pb-8">
                    {(() => {
                      const deactivatedWeaponsMapped = (char.weapons || [])
                        .filter((w: any) => w.activeSlot === "none")
                        .map((w: any) => {
                          const baseCard = w.originalCard || {
                            id: w.id,
                            name: w.name,
                            properties: w.properties || [],
                            raw: w.raw || {
                              combat_logic: {
                                slot: "primary",
                                properties: w.properties || [],
                              },
                            },
                          };
                          return {
                            ...baseCard,
                            id: w.id,
                            _instanceId: w.id,
                            name: w.name,
                            _shopCategory: getWeaponShopCategory(w),
                            raw: w.originalCard?.raw || w.raw || baseCard.raw,
                            equipmentStats:
                              w.equipmentStats || baseCard.equipmentStats,
                            _isDeactivatedWeapon: true,
                          };
                        });

                      const combinedItems = [
                        ...(char.shopItems || []),
                        ...deactivatedWeaponsMapped,
                      ];

                      if (combinedItems.length === 0) {
                        return (
                          <div className="text-center text-[10px] uppercase font-black tracking-widest text-white/20 py-8 border border-dashed border-white/5 mx-2 rounded-2xl">
                            Inventario Vuoto
                          </div>
                        );
                      }

                      const filteredItems = combinedItems.filter((i: any) => {
                        const matchSearch = String(i.name || "")
                          .toLowerCase()
                          .includes(inventorySearchQuery.toLowerCase());
                        const matchCategory =
                          inventorySelectedCategories.length === 0 ||
                          inventorySelectedCategories.includes(i._shopCategory);
                        const itemRank = i.raw?.rank || 1;
                        const matchRank =
                          inventorySelectedRanks.length === 0 ||
                          inventorySelectedRanks.includes(itemRank);
                        return matchSearch && matchCategory && matchRank;
                      });

                      if (filteredItems.length === 0) {
                        return (
                          <div className="text-center text-[10px] uppercase font-black tracking-widest text-white/20 py-8 border border-dashed border-white/5 mx-2 rounded-2xl">
                            Nessun oggetto trovato
                          </div>
                        );
                      }

                      const categories = Array.from(
                        new Set(filteredItems.map((i: any) => i._shopCategory)),
                      ).sort((a: any, b: any) => {
                        const getWeight = (cat: string) => {
                          const c = String(cat).toLowerCase();
                          if (c.includes("armi")) return 1;
                          if (c.includes("armature")) return 2;
                          if (c.includes("oggetti comuni") || c === "oggetti")
                            return 3;
                          if (c.includes("consumabili")) return 4;
                          if (c.includes("iniziale")) return 5;
                          if (c.includes("classe")) return 6;
                          return 99;
                        };
                        return getWeight(a) - getWeight(b);
                      });

                      return (
                        <div className="space-y-4 px-1">
                          {categories.map((cat) => {
                            if (cat === "Armi") {
                              const weaponsInCat = filteredItems.filter(
                                (i: any) => i._shopCategory === cat,
                              );
                              const weaponsByType: Record<string, any[]> = {};
                              weaponsInCat.forEach((item: any) => {
                                const wType = getWeaponType(item);
                                if (!weaponsByType[wType]) {
                                  weaponsByType[wType] = [];
                                }
                                weaponsByType[wType].push(item);
                              });

                              return (
                                <div key={cat as string} className="space-y-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-[1px] flex-1 bg-gradient-to-l from-white/10 to-transparent" />
                                    <h4 className="font-cinzel text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                                      {cat as string}
                                    </h4>
                                    <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                                  </div>

                                  {Object.entries(weaponsByType).map(
                                    ([wType, itemsInType]) => (
                                      <div
                                        key={wType}
                                        className="space-y-2 pl-2"
                                      >
                                        <div className="flex items-center gap-3 px-1 mt-1">
                                          <div className="h-[1px] flex-1 bg-gradient-to-l from-yellow-600/15 to-transparent" />
                                          <h5 className="font-cinzel text-[9px] font-black text-yellow-600/70 uppercase tracking-[0.3em]">
                                            {wType}
                                          </h5>
                                          <div className="h-[1px] flex-1 bg-gradient-to-r from-yellow-600/15 to-transparent" />
                                        </div>

                                        <div className="grid grid-cols-1 gap-2">
                                          {itemsInType.map((item: any) => (
                                            <div
                                              key={item._instanceId}
                                              className="relative group"
                                            >
                                              <ShopItemCard
                                                primaryWeaponIsTwoHanded={
                                                  isTwoHanded
                                                }
                                                itemGroup={{
                                                  name: item.name,
                                                  variants: { 1: item },
                                                }}
                                                category={cat as string}
                                                actionLabel="Equipaggia dotazione"
                                                onAction={(it, c) =>
                                                  equipFromInventory(item, c)
                                                }
                                                onActionWithSlot={(
                                                  it,
                                                  c,
                                                  slot,
                                                ) =>
                                                  equipFromInventory(
                                                    item,
                                                    c,
                                                    slot,
                                                  )
                                                }
                                                secondaryActionLabel="Elimina dotazione"
                                                proficiency={
                                                  char.proficiency.current
                                                }
                                                onSecondaryAction={() =>
                                                  setItemToDelete(item)
                                                }
                                                startCollapsed={true}
                                                alternativeMode={
                                                  char.weaponModes?.[
                                                    item._instanceId || item.id
                                                  ]
                                                }
                                                onToggleAlternativeMode={() =>
                                                  handleToggleWeaponMode(
                                                    item._instanceId || item.id,
                                                  )
                                                }
                                                selectedTrait={
                                                  char.weaponTraits?.[
                                                    item._instanceId || item.id
                                                  ] || "Forza"
                                                }
                                                onSelectTrait={(val: string) =>
                                                  handleSetWeaponTrait(
                                                    item._instanceId || item.id,
                                                    val,
                                                  )
                                                }
                                                durabilityState={
                                                  getItemArmorSlots(item) > 0
                                                    ? {
                                                        max: getItemArmorSlots(
                                                          item,
                                                        ),
                                                        broken: 0,
                                                      }
                                                    : undefined
                                                }
                                                ammo={
                                                  char.weaponAmmo?.[
                                                    item._instanceId || item.id
                                                  ] !== undefined
                                                    ? char.weaponAmmo[
                                                        item._instanceId ||
                                                          item.id
                                                      ]
                                                    : 20
                                                }
                                                onSetAmmo={(newAmmo: number) =>
                                                  handleSetWeaponAmmo(
                                                    item._instanceId || item.id,
                                                    newAmmo,
                                                  )
                                                }
                                                requiresAmmo={
                                                  !!(
                                                    item?.raw?.combat_logic
                                                      ?.requires_ammunition ||
                                                    item?.combat_logic
                                                      ?.requires_ammunition
                                                  )
                                                }
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    ),
                                  )}
                                </div>
                              );
                            }

                            return (
                              <div key={cat as string} className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <div className="h-[1px] flex-1 bg-gradient-to-l from-white/10 to-transparent" />
                                  <h4 className="font-cinzel text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                                    {cat as string}
                                  </h4>
                                  <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                                </div>
                                <div className="grid grid-cols-1 gap-2">
                                  {filteredItems
                                    .filter((i: any) => i._shopCategory === cat)
                                    .map((item: any) => (
                                      <div
                                        key={item._instanceId}
                                        className="relative group"
                                      >
                                        <ShopItemCard
                                          primaryWeaponIsTwoHanded={isTwoHanded}
                                          itemGroup={{
                                            name: item.name,
                                            variants: { 1: item },
                                          }}
                                          category={cat as string}
                                          actionLabel="Equipaggia dotazione"
                                          onAction={(it, c) =>
                                            equipFromInventory(item, c)
                                          }
                                          onActionWithSlot={(it, c, slot) =>
                                            equipFromInventory(item, c, slot)
                                          }
                                          secondaryActionLabel="Elimina dotazione"
                                          proficiency={char.proficiency.current}
                                          onSecondaryAction={() =>
                                            setItemToDelete(item)
                                          }
                                          startCollapsed={true}
                                          alternativeMode={
                                            char.weaponModes?.[
                                              item._instanceId || item.id
                                            ]
                                          }
                                          onToggleAlternativeMode={() =>
                                            handleToggleWeaponMode(
                                              item._instanceId || item.id,
                                            )
                                          }
                                          selectedTrait={
                                            char.weaponTraits?.[
                                              item._instanceId || item.id
                                            ] || "Forza"
                                          }
                                          onSelectTrait={(val: string) =>
                                            handleSetWeaponTrait(
                                              item._instanceId || item.id,
                                              val,
                                            )
                                          }
                                          durabilityState={
                                            getItemArmorSlots(item) > 0
                                              ? {
                                                  max: getItemArmorSlots(item),
                                                  broken: 0,
                                                }
                                              : undefined
                                          }
                                          ammo={
                                            char.weaponAmmo?.[
                                              item._instanceId || item.id
                                            ] !== undefined
                                              ? char.weaponAmmo[
                                                  item._instanceId || item.id
                                                ]
                                              : 20
                                          }
                                          onSetAmmo={(newAmmo: number) =>
                                            handleSetWeaponAmmo(
                                              item._instanceId || item.id,
                                              newAmmo,
                                            )
                                          }
                                          requiresAmmo={
                                            !!(
                                              item?.raw?.combat_logic
                                                ?.requires_ammunition ||
                                              item?.combat_logic
                                                ?.requires_ammunition
                                            )
                                          }
                                        />
                                      </div>
                                    ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "npcs" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6 pb-6"
              >
                <SectionTitle
                  title="NPC & COMPAGNI DI VIAGGIO"
                  className="mb-6 mt-0"
                />

                {/* NPC search and filters */}
                <div className="flex flex-col gap-4 mb-2">
                  <div className="flex items-stretch gap-1.5 sm:gap-2 px-1 h-[32px] sm:h-[36px] w-full">
                    <div className="relative group flex-1 h-full">
                      <Search
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-yellow-600 transition-colors"
                        size={14}
                      />
                      <input
                        type="text"
                        value={npcSearchQuery}
                        onChange={(e) => setNpcSearchQuery(e.target.value)}
                        placeholder="Cerca NPC..."
                        className="w-full h-full bg-white/[0.03] border border-white/10 rounded-xl py-0 pl-10 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-yellow-600/50 focus:bg-white/[0.05] transition-all"
                      />
                    </div>
                    <button
                      disabled={uniqueNpcHeritages.length === 0}
                      onClick={() => {
                        if (uniqueNpcHeritages.length > 0) {
                          setNpcShowFilters(!npcShowFilters);
                        }
                      }}
                      className={`w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border ${
                        uniqueNpcHeritages.length === 0
                          ? "bg-black/20 border-white/5 text-white/20 cursor-not-allowed"
                          : npcShowFilters || npcSelectedHeritages.length > 0
                            ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.3)]"
                            : "bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <SlidersHorizontal size={18} />
                    </button>
                    <button
                      onClick={addNpc}
                      className="w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                      title="Nuovo NPC"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {npcShowFilters && uniqueNpcHeritages.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden px-1 mb-6"
                      >
                        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-4">
                          <div>
                            <div className="text-[9px] uppercase font-black text-white/40 tracking-widest mb-2 px-1">
                              Casate
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={() => setNpcSelectedHeritages([])}
                                className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                                  npcSelectedHeritages.length === 0
                                    ? "bg-white/20 border-white/30 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                                    : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                                }`}
                              >
                                Tutte le Casate
                              </button>
                              {uniqueNpcHeritages.map((sub) => (
                                <button
                                  key={sub}
                                  onClick={() => {
                                    setNpcSelectedHeritages((prev) =>
                                      prev.includes(sub)
                                        ? prev.filter((c) => c !== sub)
                                        : [...prev, sub],
                                    );
                                  }}
                                  className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                                    npcSelectedHeritages.includes(sub)
                                      ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_10px_rgba(202,138,4,0.3)]"
                                      : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                                  }`}
                                >
                                  {sub}
                                </button>
                              ))}
                            </div>
                          </div>
                          {npcSelectedHeritages.length > 0 && (
                            <div className="pt-2 flex justify-center">
                              <button
                                onClick={() => {
                                  setNpcSelectedHeritages([]);
                                }}
                                className="text-[9px] uppercase font-black tracking-widest text-white/40 hover:text-white transition-colors"
                              >
                                Disattiva tutti i filtri
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-8">
                  {npcGroups.map(([cat, npcs]) => (
                    <div key={cat} className="space-y-4">
                      {cat !== "Senza Casata" && (
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] text-yellow-600 font-cinzel font-black uppercase tracking-widest mb-1 text-center">
                            Casata
                          </span>
                          <div className="flex items-center gap-3 w-full">
                            <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent via-yellow-600/30 to-transparent" />
                            <h3 className="text-white font-cinzel text-lg md:text-xl uppercase tracking-[0.2em] font-bold text-center drop-shadow-md">
                              {cat}
                            </h3>
                            <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent via-yellow-600/30 to-transparent" />
                          </div>
                        </div>
                      )}
                      {cat === "Senza Casata" && (
                        <div className="flex items-center gap-3">
                          <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                          <h3 className="text-white/40 font-cinzel text-xs uppercase tracking-[0.2em] font-bold text-center">
                            Senza Casata
                          </h3>
                          <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                        </div>
                      )}

                      <div
                        className={`grid ${isWideScreen ? "grid-cols-6 gap-x-3 gap-y-6" : "grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-4 sm:gap-y-5"}`}
                      >
                        {npcs.map((comp: any) => (
                          <div
                            key={comp.id}
                            className="flex flex-col items-center text-center group shrink-0 w-full overflow-hidden"
                          >
                            <div
                              className={`w-full aspect-[3/4] rounded-xl border border-yellow-600/30 overflow-hidden ${isWideScreen ? "mb-1.5" : "mb-2"} bg-black/40 relative shadow-lg`}
                            >
                              <motion.div
                                onClick={() => {
                                  if (!isEditMode && !centeringNpcId) {
                                    if (comp.isCompanion) {
                                      setNavigationHistory([]);
                                      setSelectedNpcId(null);
                                      setSelectedCompanionId(comp.id);
                                    } else {
                                      setNavigationHistory([]);
                                      setOriginalNpcSnapshot({ ...comp });
                                      setSelectedNpcId(comp.id);
                                      setIsEditingNpc(false);
                                    }
                                  }
                                }}
                                onPan={(e, info) => {
                                  if (
                                    centeringNpcId !== comp.id ||
                                    !comp.portrait
                                  )
                                    return;
                                  const sensitivity = 0.4;
                                  const newX = Math.max(
                                    0,
                                    Math.min(
                                      100,
                                      (comp.posX || 50) -
                                        info.delta.x * sensitivity,
                                    ),
                                  );
                                  const newY = Math.max(
                                    0,
                                    Math.min(
                                      100,
                                      (comp.posY || 50) -
                                        info.delta.y * sensitivity,
                                    ),
                                  );
                                  updateNpc(comp.id, "posX", newX);
                                  updateNpc(comp.id, "posY", newY);
                                }}
                                className={`w-full h-full cursor-pointer touch-none transition-all duration-300 ${isEditMode && centeringNpcId !== comp.id ? "blur-sm" : ""}`}
                              >
                                {comp.portrait ? (
                                  <img
                                    referrerPolicy="no-referrer"
                                    src={comp.portrait}
                                    className="w-full h-full object-cover pointer-events-none"
                                    style={{
                                      objectPosition: `${comp.posX || 50}% ${comp.posY || 50}%`,
                                      transform: `scale(${comp.zoom || 1})`,
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-white/5">
                                    <Users size={32} />
                                  </div>
                                )}
                              </motion.div>

                              {isEditMode && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    let updatedChar = { ...char };
                                    const toDelete = comp;
                                    if (toDelete) {
                                      const name =
                                        toDelete.charName || "Senza Nome";
                                      const heritage = toDelete.heritage || "";
                                      function escapeRegExp(string: string) {
                                        return string.replace(
                                          /[.*+?^${}()|[\]\\]/g,
                                          "\\$&",
                                        );
                                      }
                                      const regex = new RegExp(
                                        "@" +
                                          escapeRegExp(name) +
                                          "(( - | )[^@]*?)?@",
                                        "gi",
                                      );
                                      const replacement =
                                        name + (heritage ? ` ${heritage}` : "");
                                      const replaceTag = (desc: string) =>
                                        desc
                                          ? desc.replace(regex, replacement)
                                          : desc;

                                      if (updatedChar.npcs) {
                                        updatedChar.npcs = updatedChar.npcs.map(
                                          (n: any) => ({
                                            ...n,
                                            description: replaceTag(
                                              n.description,
                                            ),
                                          }),
                                        );
                                      }
                                      if (updatedChar.companions) {
                                        updatedChar.companions =
                                          updatedChar.companions.map(
                                            (c: any) => ({
                                              ...c,
                                              description: replaceTag(
                                                c.description,
                                              ),
                                            }),
                                          );
                                      }
                                      if (updatedChar.sessions) {
                                        updatedChar.sessions =
                                          updatedChar.sessions.map(
                                            (s: any) => ({
                                              ...s,
                                              description: replaceTag(
                                                s.description,
                                              ),
                                            }),
                                          );
                                      }
                                    }
                                    if (comp.isCompanion) {
                                      updatedChar.companions = (
                                        updatedChar.companions || []
                                      ).filter((c: any) => c.id !== comp.id);
                                      update(
                                        "companions",
                                        updatedChar.companions,
                                      );
                                    } else {
                                      updatedChar.npcs = (
                                        updatedChar.npcs || []
                                      ).filter((c: any) => c.id !== comp.id);
                                      update("npcs", updatedChar.npcs);
                                    }
                                    saveToSlot(updatedChar);
                                  }}
                                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-red-500 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center shadow-lg transition-all z-20"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}

                              {isEditMode && comp.portrait && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCenteringNpcId(
                                      centeringNpcId === comp.id
                                        ? null
                                        : comp.id,
                                    );
                                  }}
                                  className={`absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-all z-20 ${centeringNpcId === comp.id ? "bg-yellow-600 text-black scale-110" : "bg-black/60 text-yellow-600 hover:bg-black/80"}`}
                                >
                                  <Move size={16} />
                                </button>
                              )}

                              {isEditMode && centeringNpcId === comp.id && (
                                <div className="absolute inset-0 pointer-events-none border-2 border-yellow-600 rounded-xl z-10 animate-pulse" />
                              )}
                            </div>
                            <div className="flex flex-col items-center justify-center w-full min-h-0">
                              <div className="text-white font-cinzel text-[11px] sm:text-[13px] font-bold whitespace-normal break-words overflow-hidden max-h-[34px] w-full uppercase tracking-wider leading-tight flex items-center justify-center gap-0.5">
                                <span className="truncate">
                                  {comp.charName || "Senza Nome"}
                                </span>
                                {comp.gender && (
                                  <span
                                    className={`text-[10px] shrink-0 ${GENDER_SYMBOLS[comp.gender]?.color || ""}`}
                                  >
                                    {GENDER_SYMBOLS[comp.gender]?.symbol}
                                  </span>
                                )}
                              </div>
                              {comp.heritage ? (
                                <div className="text-white/60 font-cinzel text-[9px] sm:text-[10px] font-medium whitespace-normal break-words overflow-hidden max-h-[16px] w-full uppercase tracking-wider leading-tight mt-0.5">
                                  {comp.heritage}
                                </div>
                              ) : (
                                <div className="text-white/20 font-cinzel text-[9px] sm:text-[10px] font-medium w-full uppercase tracking-wider leading-tight mt-0.5 select-none opacity-0">
                                  -
                                </div>
                              )}
                            </div>
                            <div className="text-yellow-600 font-sans text-[10px] sm:text-[11px] truncate w-full uppercase tracking-widest font-medium mt-1">
                              {comp.isCompanion
                                ? `Giocato da ${comp.playerName || "Senza Nome"}`
                                : "NPC"}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "shop" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full"
              >
                <ShopView
                  onBuy={handleBuyItem}
                  onGoToInventory={() => setActiveTab("inventory")}
                  proficiency={char.proficiency.current}
                />
              </motion.div>
            )}

            {activeTab === "sessions" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col md:flex-row h-[70vh] md:h-full min-h-0 w-full gap-4"
              >
                {/* COLONNA SINISTRA: Diario Aperto */}
                <div className="md:w-[60%] flex flex-col h-full min-h-0 space-y-4 pr-1">
                  <SectionTitle
                    title="DIARIO SELEZIONATO"
                    className="mt-0 shrink-0"
                  />
                  <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-y-auto hide-scrollbar">
                    {char.sessions?.filter((s: any) =>
                      openSessionIds.includes(s.id),
                    ).length > 0 ? (
                      char.sessions
                        .filter((s: any) => openSessionIds.includes(s.id))
                        .map((session: any) =>
                          renderSessionCard(session, "left"),
                        )
                    ) : (
                      <div className="flex-1 flex items-center justify-center border border-white/5 bg-white/[0.02] rounded-2xl h-48 md:h-full">
                        <span className="text-white/30 font-cinzel text-xs uppercase tracking-widest font-bold text-center px-4">
                          Seleziona un diario dall'elenco
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* COLONNA DESTRA: Elenco e Ricerca */}
                <div className="md:w-[40%] flex flex-col h-full overflow-y-auto hide-scrollbar space-y-4">
                  <SectionTitle
                    title="ELENCO DIARI"
                    className="mt-0 shrink-0"
                  />

                  {/* Session search and filters */}
                  <div className="flex flex-col gap-4 mb-2 shrink-0">
                    <div className="flex items-stretch gap-1.5 sm:gap-2 px-1 h-[32px] sm:h-[36px] w-full">
                      <div className="relative group flex-1 h-full">
                        <Search
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-yellow-600 transition-colors"
                          size={14}
                        />
                        <input
                          type="text"
                          value={sessionSearchQuery}
                          onChange={(e) =>
                            setSessionSearchQuery(e.target.value)
                          }
                          placeholder="Cerca nei titoli..."
                          className="w-full h-full bg-white/[0.03] border border-white/10 rounded-xl py-0 pl-10 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-yellow-600/50 focus:bg-white/[0.05] transition-all"
                        />
                      </div>
                      <button
                        disabled={uniqueSessionSubtitles.length === 0}
                        onClick={() => {
                          if (uniqueSessionSubtitles.length > 0) {
                            setSessionShowFilters(!sessionShowFilters);
                          }
                        }}
                        className={`w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border ${
                          uniqueSessionSubtitles.length === 0
                            ? "bg-black/20 border-white/5 text-white/20 cursor-not-allowed"
                            : sessionShowFilters ||
                                sessionSelectedSubtitles.length > 0
                              ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.3)]"
                              : "bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <SlidersHorizontal size={18} />
                      </button>
                      <button
                        onClick={addSession}
                        className="w-[32px] sm:w-[36px] flex-shrink-0 flex items-center justify-center rounded-lg transition-all border bg-white/[0.03] border-white/10 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/10"
                        title="Nuovo Diario"
                      >
                        <Plus size={18} />
                      </button>
                    </div>

                    <AnimatePresence>
                      {sessionShowFilters &&
                        uniqueSessionSubtitles.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden px-1"
                          >
                            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-4">
                              <div>
                                <div className="text-[9px] uppercase font-black text-white/40 tracking-widest mb-2 px-1">
                                  Sottotitoli
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() =>
                                      setSessionSelectedSubtitles([])
                                    }
                                    className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                                      sessionSelectedSubtitles.length === 0
                                        ? "bg-white/20 border-white/30 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                                        : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                                    }`}
                                  >
                                    Tutti i Sottotitoli
                                  </button>
                                  {uniqueSessionSubtitles.map((sub) => (
                                    <button
                                      key={sub}
                                      onClick={() => {
                                        setSessionSelectedSubtitles((prev) =>
                                          prev.includes(sub)
                                            ? prev.filter((c) => c !== sub)
                                            : [...prev, sub],
                                        );
                                      }}
                                      className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border text-center leading-tight flex items-center justify-center min-h-[44px] ${
                                        sessionSelectedSubtitles.includes(sub)
                                          ? "bg-yellow-600 border-yellow-600 text-black shadow-[0_0_10px_rgba(202,138,4,0.3)]"
                                          : "bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/5 hover:border-white/20"
                                      }`}
                                    >
                                      {sub}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                    </AnimatePresence>
                  </div>

                  <div className="flex flex-col gap-4">
                    {sessionGroups.map(([category, sessionsInCategory]) => (
                      <div key={category} className="space-y-2">
                        {category !== "Senza Categoria" && (
                          <div className="flex items-center gap-3 px-1 mb-2">
                            <h4 className="font-cinzel text-xs font-black text-yellow-600 uppercase tracking-[0.3em]">
                              {category}
                            </h4>
                            <div className="h-[1px] flex-1 bg-gradient-to-r from-yellow-600/30 to-transparent" />
                          </div>
                        )}
                        <div className="flex flex-col gap-2">
                          {sessionsInCategory.map((session: any) =>
                            renderSessionCard(session, "right"),
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <D4Modal
          isOpen={showD4Modal}
          onClose={() => setShowD4Modal(false)}
          title="Assorbi Forza"
          subtitle="Privilegio Dominio del Monarca"
        />

        <AnimatePresence>
          
          {confirmChoiceDialog && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setConfirmChoiceDialog(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative bg-[#0d0d0d] border border-yellow-600/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex flex-col gap-2 text-center">
                  <h3 className="font-cinzel text-lg font-bold text-yellow-500">
                    Conferma Scelta
                  </h3>
                  <p className="text-[13px] text-white/70 font-sans leading-relaxed">
                    Stai per cambiare la tua scelta per <strong className="text-white">{confirmChoiceDialog.title}</strong>.<br/><br/>
                    Sei sicuro? (Ricorda: dovresti comunicare questo cambiamento al tuo Dungeon Master, poiché generalmente questa scelta è permanente).
                  </p>
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => setConfirmChoiceDialog(null)}
                    className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white/80 hover:bg-white/5 transition-colors"
                  >
                    Annulla
                  </button>
                  <button
                    onClick={() => {
                      if (setChar) {
                        setChar((prev: any) => ({
                          ...prev,
                          featureChoices: {
                            ...(prev.featureChoices || {}),
                            [confirmChoiceDialog.choiceKey]: confirmChoiceDialog.newOptionId
                          }
                        }));
                      }
                      setConfirmChoiceDialog(null);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest bg-yellow-600/20 text-yellow-500 hover:bg-yellow-600/40 border border-yellow-600/50 transition-colors"
                  >
                    Conferma
                  </button>
                </div>
              </motion.div>
            </div>
          )}
          {showEchoAttackModal && (
            <EchoAttackModal
              isOpen={showEchoAttackModal}
              onClose={() => setShowEchoAttackModal(false)}
              title={
                selectedEcho !== null
                  ? char.customWeaponsBoxes?.[selectedEcho]?.title || `Ombra (${selectedEcho + 1})`
                  : "Echo"
              }
              subtitle={selectedEcho === "main" ? "Azioni dell'Eco" : "Azioni dell'Ombra"}
              selectedEchoIndex={selectedEcho}
              char={char}
              setChar={setChar}
              onAttack={() => {
                setShowEchoAttackModal(false);
                if (primaryWeapon) {
                  rollAttack(primaryWeapon, selectedEcho !== null ? selectedEcho : true);
                } else {
                  alert(`Nessuna arma principale impostata per l'attacco ${selectedEcho === "main" ? "dell'Eco" : "dell'Ombra"}!`);
                }
              }}
              onDamage={() => {
                setShowEchoAttackModal(false);
                if (primaryWeapon) {
                  setWeaponForDamage({
                    ...primaryWeapon,
                    isEchoAttack: selectedEcho !== null ? selectedEcho : true,
                    trait: "strength",
                    damageRows: [
                      {
                        count: 1,
                        die: "d6",
                        mod: primaryWeapon.damageRows?.[0]?.mod || 0,
                        type: primaryWeapon.damageRows?.[0]?.type || "fis",
                      },
                    ],
                  });
                } else {
                  alert(`Nessuna arma principale impostata per il danno ${selectedEcho === "main" ? "dell'Eco" : "dell'Ombra"}!`);
                }
              }}
            />
          )}
        </AnimatePresence>

        <DiceModal
          isOpen={diceModal.open}
          onClose={() => setDiceModal({ ...diceModal, open: false })}
          trait={diceModal.trait}
          mod={diceModal.mod}
          featureBonus={diceModal.featureBonus}
          featureName={diceModal.featureName}
          proficiencyBonus={diceModal.proficiencyBonus}
          experiences={char.experiences}
          currentHope={char.hope.current}
          rollType={diceModal.rollType}
          characteristicName={diceModal.characteristicName}
          skillName={diceModal.skillName}
          isRaging={diceModal.isEcho ? false : char.is_raging}
          isReckless={diceModal.isEcho ? false : char.is_reckless}
          weaponName={diceModal.weaponName}
          isAttack={diceModal.isAttack}
          weaponTrait={diceModal.weaponTrait}
          isMeleeWeapon={diceModal.isMeleeWeapon}
          onRoll={(res: any) => {
            if (diceModal.isAttack && diceModal.weaponId) {
              updateDeep("weaponCriticals", diceModal.weaponId, !!res.isCrit);
            }
            if (res.isHope || res.isCrit)
              updateDeep(
                "hope",
                "current",
                Math.min(char.hope.max, char.hope.current + 1),
              );
            if (res.isCrit)
              updateDeep(
                "stress",
                "current",
                Math.max(0, char.stress.current - 1),
              );
            if (res.cost > 0)
              updateDeep(
                "hope",
                "current",
                Math.max(0, char.hope.current - res.cost),
              );
          }}
        />

        <DiceRollerModal
          isOpen={showDiceRollerModal}
          onClose={() => setShowDiceRollerModal(false)}
        />
        
        <SecondWindModal
          isOpen={showSecondWindModal}
          onClose={() => setShowSecondWindModal(false)}
          fighterLevel={char.classes?.find((c: any) => c.name.toLowerCase().trim() === 'guerriero' || c.name.toLowerCase().trim() === 'fighter')?.level || 1}
          currentHp={char.hp?.current || 0}
          maxHp={char.hp?.max || 6}
          isUsed={!!char.second_wind_used}
          onHeal={(amount) => {
            const newHp = Math.min((char.hp?.current || 0) + amount, char.hp?.max || 6);
            setChar(prev => {
              const next = {
                ...prev,
                second_wind_used: true,
                hp: { ...prev.hp, current: newHp }
              };
              saveToSlot(next);
              return next;
            });
          }}
        />

        <ArmorModal
          isOpen={showArmorModal}
          onClose={() => setShowArmorModal(false)}
          armor={char.activeArmor}
          evasion={effEvasion}
        />

        <DamageRollModal
          isOpen={!!weaponForDamage}
          onClose={() => setWeaponForDamage(null)}
          weapon={weaponForDamage}
          char={char}
          fetchedFightingStyles={fetchedFightingStyles}
          proficiency={char.proficiency.current}
          isMezzorco={(char.heritage || "").toLowerCase().trim() === "mezzorco"}
          characteristicMod={
            weaponForDamage
              ? (weaponForDamage.isSecondary && !getWeaponModifiers(weaponForDamage).offhandModifierAllow
                  ? Math.min(0, getDnDModifier(getDnDScore(computedCharacterTraits[weaponForDamage.trait] || 0)))
                  : getDnDModifier(getDnDScore(computedCharacterTraits[weaponForDamage.trait] || 0))) + getWeaponModifiers(weaponForDamage).damageBonus
              : 0
          }
          isRaging={weaponForDamage?.isEchoAttack ? false : char.is_raging}
          rageDamageBonus={(() => {
            const barbarianClass = char.classes?.find((c: any) => {
              const name = (c.name || "").toLowerCase().trim();
              return name === "barbaro" || name.includes("barbarian");
            });
            const barbarianLevel = barbarianClass ? (barbarianClass.level || 1) : (computedTotalLevel);
            if (barbarianLevel >= 16) return 4;
            if (barbarianLevel >= 9) return 3;
            return 2;
          })()}
          isCritical={weaponForDamage ? !!char.weaponCriticals?.[weaponForDamage.id] : false}
          onCriticalConsumed={() => {
            if (weaponForDamage?.id) {
              updateDeep("weaponCriticals", weaponForDamage.id, false);
            }
          }}
        />

        <AnimatePresence>
          {itemToDelete && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setItemToDelete(null)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center"
              >
                <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
                <h2 className="font-cinzel text-xl text-yellow-600 mb-6 text-center tracking-widest uppercase flex flex-col gap-1">
                  <span>SICURO DI VOLER CANCELLARE</span>
                  <span className="text-white block mt-1">
                    {itemToDelete.name}?
                  </span>
                </h2>
                <div className="flex flex-col w-full gap-3 mt-2">
                  <button
                    onClick={() => {
                      removeShopItem(itemToDelete._instanceId);
                      setItemToDelete(null);
                    }}
                    className="w-full py-4 bg-yellow-600 hover:bg-yellow-700 text-black font-cinzel font-bold rounded-2xl text-base uppercase tracking-widest shadow-[0_10px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95"
                  >
                    Cancella
                  </button>
                  <button
                    onClick={() => setItemToDelete(null)}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-cinzel font-bold tracking-widest text-base rounded-2xl border border-white/10 transition-all uppercase"
                  >
                    Mantieni
                  </button>
                  <button
                    onClick={() => setItemToDelete(null)}
                    className="mt-6 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
                  >
                    Chiudi Finestra
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {pendingDamage && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={() => applyDamage(pendingDamage.amount, false)}
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-sm relative z-10 flex flex-col items-center shadow-2xl"
              >
                <h3 className="text-xl font-cinzel font-black text-white mb-2 text-center tracking-wider">
                  VUOI RIDURRE IL DANNO?
                </h3>
                <p className="text-[13px] text-gray-400 text-center mb-8 px-2 font-sans leading-relaxed">
                  Hai{" "}
                  <strong className="text-blue-400">
                    {effArmorSlotsMax - char.armorSlots.current}
                  </strong>{" "}
                  <span className="text-blue-400 font-bold">Slot Armatura</span>{" "}
                  disponibili.
                  <br />
                  Vuoi consumarne uno per ridurre il danno di{" "}
                  <span className="text-red-500 font-bold">1 punto ferita</span>
                  ?
                </p>

                <div className="flex w-full gap-3">
                  <button
                    onClick={() => applyDamage(pendingDamage.amount, false)}
                    className="flex-1 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-xl font-black transition-all shadow-[0_0_15px_rgba(239,68,68,0.15)] uppercase tracking-widest text-[10px] active:scale-95"
                  >
                    Subisci {pendingDamage.amount} PF
                  </button>
                  <button
                    onClick={() => applyDamage(pendingDamage.amount, true)}
                    className="flex-1 py-4 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-xl font-black transition-all shadow-[0_0_15px_rgba(59,130,246,0.15)] uppercase tracking-widest text-[10px] active:scale-95"
                  >
                    Riduci a {Math.max(0, pendingDamage.amount - 1)} PF
                  </button>
                </div>

                <button
                  onClick={() => setPendingDamage(null)}
                  className="mt-4 text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-white transition-colors p-2"
                >
                  Annulla
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Tenacia Implacabile Modal */}
        <AnimatePresence>
          {showRelentlessModal && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-[#0a0a0a] border-2 border-yellow-600/50 rounded-[2.5rem] p-8 w-full max-w-sm relative z-10 flex flex-col items-center shadow-2xl overflow-hidden"
              >
                <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-yellow-600/10 blur-[50px] rounded-full" />
                
                <h2 className="text-xl sm:text-2xl font-cinzel font-black text-white mb-2 text-center tracking-wider uppercase relative z-10">
                  Tenacia Implacabile
                </h2>
                <div className="text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-widest mb-6 relative z-10">
                  Privilegio di razza
                </div>
                
                <p className="text-[13px] text-white/70 text-center mb-8 font-sans leading-relaxed relative z-10">
                  Quando scendi a 0 punti ferita ma non muori sul colpo, puoi invece scegliere di rimanere a 1 punto ferita. Non puoi riutilizzare questa capacità finché non completi un riposo lungo.
                </p>

                <div className="flex w-full gap-3 relative z-10">
                  <button
                    onClick={() => {
                      setChar((p: any) => {
                        const updated = {
                          ...p,
                          relentless_endurance_used: true,
                          hp: { ...p.hp, current: 1 }
                        };
                        saveToSlot(updated);
                        return updated;
                      });
                      setShowRelentlessModal(false);
                    }}
                    className="flex-1 py-4 bg-yellow-600 hover:bg-yellow-700 text-black rounded-xl font-black transition-all uppercase tracking-widest text-[10px] active:scale-95"
                  >
                    Attiva privilegio
                  </button>
                  <button
                    onClick={() => setShowRelentlessModal(false)}
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-black transition-all uppercase tracking-widest text-[10px] active:scale-95"
                  >
                    Ignora privilegio
                  </button>
                </div>

                <button
                  onClick={() => setShowRelentlessModal(false)}
                  className="mt-6 text-[10px] uppercase tracking-widest font-black text-white/20 hover:text-white transition-colors w-full text-center relative z-10"
                >
                  Chiudi Finestra
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Companion Detail Modal */}
        <AnimatePresence>
          {selectedCompanion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[7000] bg-[#0a0a0a] overflow-hidden flex flex-col"
            >
              <nav className="fixed top-0 left-0 w-full z-[7010] h-14 bg-black/60 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6">
                <button
                  onClick={() => {
                    if (isEditMode) {
                      if (originalCompanionSnapshot) {
                        setChar((p: any) => ({
                          ...p,
                          companions: (p.companions || []).map((c: any) =>
                            c.id === selectedCompanionId
                              ? originalCompanionSnapshot
                              : c,
                          ),
                        }));
                      } else {
                        setChar((p: any) => ({
                          ...p,
                          companions: (p.companions || []).filter(
                            (c: any) => c.id !== selectedCompanionId,
                          ),
                        }));
                      }
                    }
                    if (navigationHistory.length > 0) {
                      const last =
                        navigationHistory[navigationHistory.length - 1];
                      setNavigationHistory((prev) => prev.slice(0, -1));
                      if (last.type === "npc") {
                        setSelectedCompanionId(null);
                        setSelectedNpcId(last.id || null);
                      } else if (last.type === "companion") {
                        setSelectedNpcId(null);
                        setSelectedCompanionId(last.id || null);
                      } else if (last.type === "tab") {
                        setSelectedNpcId(null);
                        setSelectedCompanionId(null);
                        if (last.tabId) setActiveTab(last.tabId as any);
                      }
                    } else {
                      setSelectedCompanionId(null);
                    }
                  }}
                  className="flex items-center justify-center w-10 h-10 text-white/40 hover:text-white transition-colors rounded-full hover:bg-white/5"
                >
                  <ChevronLeft size={24} />
                </button>

                <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 h-full max-w-[calc(100vw-120px)] overflow-x-auto scrollbar-hide py-1">
                  <button
                    onClick={() => {
                      saveToSlot(char);
                      setSelectedCompanionId(null);
                      setSelectedNpcId(null);
                      handleBack();
                    }}
                    title="Home"
                    className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 self-center"
                  >
                    <Home className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                  </button>

                  {[
                    {
                      id: "profile",
                      icon: (
                        <User className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                    {
                      id: "sheet",
                      icon: (
                        <ScrollText className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                    {
                      id: "dice",
                      icon: (
                        <Dices className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                      action: () => setShowDiceRollerModal(true),
                    },
                    {
                      id: "inventory",
                      icon: (
                        <Backpack className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                    {
                      id: "npcs",
                      icon: (
                        <span className="font-cinzel font-[900] text-[10px] sm:text-[11px] leading-none">
                          NPC
                        </span>
                      ),
                    },
                    {
                      id: "sessions",
                      icon: (
                        <Book className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                  ].map((tab: any) => {
                    const selectTab = () => {
                      if (tab.action) {
                        tab.action();
                      } else {
                        saveToSlot(char);
                        setSelectedCompanionId(null);
                        setSelectedNpcId(null);
                        setActiveTab(tab.id as any);
                      }
                    };
                    return (
                      <button
                        key={tab.id}
                        onClick={selectTab}
                        className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border self-center ${
                          activeTab === tab.id && !tab.action
                            ? "bg-yellow-600 text-black border-yellow-600 shadow-[0_0_10px_rgba(202,138,4,0.3)] z-20"
                            : tab.disabled
                              ? "bg-white/[0.02] border-white/5 text-white/[0.05] cursor-default"
                              : "bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {tab.icon}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  {isEditMode && (
                    <button
                      onClick={() => {
                        let updatedChar = { ...char };
                        const toDelete = (char.companions || []).find(
                          (c: any) => c.id === selectedCompanion.id,
                        );
                        if (toDelete) {
                          const name = toDelete.charName || "Senza Nome";
                          const heritage = toDelete.heritage || "";
                          function escapeRegExp(string: string) {
                            return string.replace(
                              /[.*+?^${}()|[\]\\]/g,
                              "\\$&",
                            );
                          }
                          const regex = new RegExp(
                            "@" + escapeRegExp(name) + "(( - | )[^@]*?)?@",
                            "gi",
                          );
                          const replacement =
                            name + (heritage ? ` ${heritage}` : "");
                          const replaceTag = (desc: string) =>
                            desc ? desc.replace(regex, replacement) : desc;

                          if (updatedChar.npcs) {
                            updatedChar.npcs = updatedChar.npcs.map(
                              (n: any) => ({
                                ...n,
                                description: replaceTag(n.description),
                              }),
                            );
                          }
                          if (updatedChar.companions) {
                            updatedChar.companions = updatedChar.companions.map(
                              (c: any) => ({
                                ...c,
                                description: replaceTag(c.description),
                              }),
                            );
                          }
                          if (updatedChar.sessions) {
                            updatedChar.sessions = updatedChar.sessions.map(
                              (s: any) => ({
                                ...s,
                                description: replaceTag(s.description),
                              }),
                            );
                          }
                        }
                        updatedChar.companions = (
                          updatedChar.companions || []
                        ).filter((c: any) => c.id !== selectedCompanion.id);
                        update("companions", updatedChar.companions);
                        saveToSlot(updatedChar);
                        setSelectedCompanionId(null);
                      }}
                      className="text-red-500/60 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (isEditMode) {
                        // Revert companion changes if edit mode is toggled off without saving
                        if (originalCompanionSnapshot) {
                          setChar((p: any) => ({
                            ...p,
                            companions: (p.companions || []).map((c: any) =>
                              c.id === selectedCompanionId
                                ? originalCompanionSnapshot
                                : c,
                            ),
                          }));
                        }
                      } else {
                        // Enter edit mode
                        setOriginalCompanionSnapshot(
                          selectedCompanion ? { ...selectedCompanion } : null,
                        );
                      }
                      setIsEditMode(!isEditMode);
                    }}
                    className={`p-2 transition-all rounded-full ${isEditMode ? "bg-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.4)]" : "text-white/40 hover:text-yellow-600 hover:bg-white/5"}`}
                  >
                    {isEditMode ? <Unlock size={18} /> : <Lock size={18} />}
                  </button>
                </div>
              </nav>

              <div className="flex-1 min-h-0 pt-16 pb-4 px-4 sm:px-6 max-w-md md:max-w-5xl lg:max-w-6xl mx-auto w-full flex flex-col md:flex-row gap-6 md:gap-8 overflow-y-auto md:overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-stretch w-full h-full min-h-0">
                  {/* Left Column: Info, Stats, Portrait & Save Button */}
                  <div
                    className={`flex flex-col md:col-span-5 w-full h-full min-h-0 md:overflow-y-auto pr-1 hide-scrollbar justify-between pb-2 shrink-0 ${isEditMode ? "gap-3.5" : ""}`}
                  >
                    {/* Info Section */}
                    <div className="text-center space-y-2 shrink-0">
                      {isEditMode ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex flex-col items-center justify-center">
                              <input
                                value={selectedCompanion.charName || ""}
                                onChange={(e) =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "charName",
                                    e.target.value,
                                  )
                                }
                                className="font-cinzel text-sm sm:text-base text-white placeholder:text-gray-400 font-bold w-full bg-transparent text-center border-b border-yellow-600/20 outline-none focus:border-yellow-600 transition-colors py-1"
                                placeholder="nome compagno"
                              />
                            </div>
                            <div className="flex flex-col items-center justify-center">
                              <div className="relative w-full">
                                <input
                                  value={selectedCompanion.heritage || ""}
                                  onChange={(e) =>
                                    updateCompanion(
                                      selectedCompanion.id,
                                      "heritage",
                                      e.target.value,
                                    )
                                  }
                                  onFocus={() =>
                                    setShowCompanionHeritageDropdown(true)
                                  }
                                  onBlur={() =>
                                    setTimeout(
                                      () =>
                                        setShowCompanionHeritageDropdown(false),
                                      200,
                                    )
                                  }
                                  className="font-cinzel text-sm sm:text-base text-white placeholder:text-gray-400 font-bold w-full bg-transparent text-center border-b border-yellow-600/20 outline-none focus:border-yellow-600 transition-colors py-1"
                                  placeholder="casata"
                                />
                                <AnimatePresence>
                                  {showCompanionHeritageDropdown &&
                                    uniqueNpcHeritages.filter(
                                      (h: string) =>
                                        h
                                          .toLowerCase()
                                          .includes(
                                            (
                                              selectedCompanion.heritage || ""
                                            ).toLowerCase(),
                                          ) && h !== selectedCompanion.heritage,
                                    ).length > 0 && (
                                      <motion.div
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="absolute top-full mt-1 left-0 w-full z-[8000] bg-black/90 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-2xl py-1 max-h-40 overflow-y-auto"
                                      >
                                        {uniqueNpcHeritages
                                          .filter(
                                            (h: string) =>
                                              h
                                                .toLowerCase()
                                                .includes(
                                                  (
                                                    selectedCompanion.heritage ||
                                                    ""
                                                  ).toLowerCase(),
                                                ) &&
                                              h !== selectedCompanion.heritage,
                                          )
                                          .map((h: string) => (
                                            <button
                                              key={h}
                                              onClick={() => {
                                                updateCompanion(
                                                  selectedCompanion.id,
                                                  "heritage",
                                                  h,
                                                );
                                                setShowCompanionHeritageDropdown(
                                                  false,
                                                );
                                              }}
                                              className="w-full px-3 py-2 text-center text-[10px] text-white/80 hover:text-white hover:bg-white/10 transition-colors uppercase tracking-widest font-sans"
                                            >
                                              {h}
                                            </button>
                                          ))}
                                      </motion.div>
                                    )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-center justify-center">
                            <input
                              value={selectedCompanion.playerName || ""}
                              onChange={(e) =>
                                updateCompanion(
                                  selectedCompanion.id,
                                  "playerName",
                                  e.target.value,
                                )
                              }
                              className="font-cinzel text-sm sm:text-base text-white placeholder:text-gray-400 font-bold w-full bg-transparent text-center border-b border-yellow-600/20 outline-none focus:border-yellow-600 transition-colors py-1"
                              placeholder="nome giocatore"
                            />
                          </div>

                          <div className="flex flex-col items-center">
                            <span className="text-[8px] text-yellow-600/40 font-black uppercase tracking-widest mb-1">
                              Genere
                            </span>
                            <div className="flex justify-center gap-3 w-full">
                              <button
                                onClick={() =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "gender",
                                    "M",
                                  )
                                }
                                className={`w-12 h-10 rounded-lg flex items-center justify-center text-xl transition-colors ${
                                  selectedCompanion.gender === "M"
                                    ? "bg-blue-900/30 border border-blue-500/50 text-blue-400"
                                    : "bg-white/5 border border-white/10 text-white/40 hover:bg-white/10"
                                }`}
                                title="Maschio"
                              >
                                {GENDER_SYMBOLS["M"].symbol}
                              </button>
                              <button
                                onClick={() =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "gender",
                                    "F",
                                  )
                                }
                                className={`w-12 h-10 rounded-lg flex items-center justify-center text-xl transition-colors ${
                                  selectedCompanion.gender === "F"
                                    ? "bg-pink-900/30 border border-pink-500/50 text-pink-400"
                                    : "bg-white/5 border border-white/10 text-white/40 hover:bg-white/10"
                                }`}
                                title="Femmina"
                              >
                                {GENDER_SYMBOLS["F"].symbol}
                              </button>
                              <button
                                onClick={() =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "gender",
                                    "O",
                                  )
                                }
                                className={`w-12 h-10 rounded-lg flex items-center justify-center text-xl transition-colors ${
                                  selectedCompanion.gender === "O"
                                    ? "bg-purple-900/30 border border-purple-500/50 text-purple-400"
                                    : "bg-white/5 border border-white/10 text-white/40 hover:bg-white/10"
                                }`}
                                title="Altro"
                              >
                                {GENDER_SYMBOLS["O"].symbol}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={
                            isWideScreen
                              ? "shrink-0 text-center z-10 relative px-2 mb-1 max-w-full overflow-hidden h-[65px] flex flex-col justify-center gap-1"
                              : "shrink-0 text-center z-10 relative px-2 mb-1 max-w-full overflow-hidden gap-1 flex flex-col justify-center"
                          }
                        >
                          <ScalableTitle
                            title={selectedCompanion.charName || "Senza Nome"}
                            subtitle={selectedCompanion.heritage || undefined}
                          />
                          <div
                            title={`${selectedCompanion.origin || "—"} — ${selectedCompanion.community || "—"} — ${selectedCompanion.className || "—"}`}
                            className="text-[8.5px] sm:text-[9px] uppercase tracking-widest font-black text-yellow-600/90 leading-relaxed truncate px-1 whitespace-nowrap"
                          >
                            {selectedCompanion.origin || "—"} —{" "}
                            {selectedCompanion.community || "—"} —{" "}
                            {selectedCompanion.className || "—"}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Stats Section */}
                    {isEditMode && (
                      <div className="w-full relative shrink-0 mt-3 md:mt-2 mb-2">
                        <div className="grid grid-cols-1 gap-3">
                          <div className="grid grid-cols-3 gap-2">
                            <div className="flex flex-col gap-1">
                              <span className="text-[7px] text-yellow-600/60 font-black uppercase tracking-widest ml-1">
                                Razza
                              </span>
                              <input
                                value={selectedCompanion.origin || ""}
                                onChange={(e) =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "origin",
                                    e.target.value,
                                  )
                                }
                                className="bg-black/40 border border-yellow-600/20 rounded-lg px-2 py-2 text-[10px] text-white placeholder:text-gray-500 focus:border-yellow-600/60 outline-none text-center font-semibold"
                                placeholder="Razza"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[7px] text-yellow-600/60 font-black uppercase tracking-widest ml-1">
                                Background
                              </span>
                              <input
                                value={selectedCompanion.community || ""}
                                onChange={(e) =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "community",
                                    e.target.value,
                                  )
                                }
                                className="bg-black/40 border border-yellow-600/20 rounded-lg px-2 py-2 text-[10px] text-white placeholder:text-gray-500 focus:border-yellow-600/60 outline-none text-center font-semibold"
                                placeholder="Background"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[7px] text-yellow-600/60 font-black uppercase tracking-widest ml-1">
                                Classe
                              </span>
                              <input
                                value={selectedCompanion.className || ""}
                                onChange={(e) =>
                                  updateCompanion(
                                    selectedCompanion.id,
                                    "className",
                                    e.target.value,
                                  )
                                }
                                className="bg-black/40 border border-yellow-600/20 rounded-lg px-2 py-2 text-[10px] text-white placeholder:text-gray-500 focus:border-yellow-600/60 outline-none text-center font-semibold"
                                placeholder="Classe"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Portrait Frame */}
                    <div className="w-full relative flex items-center justify-center flex-1 min-h-0 aspect-[3/4] md:aspect-auto">
                      <div className="relative flex items-center justify-center w-full h-full p-1">
                        <div className="relative w-full h-full overflow-hidden rounded-2xl border-2 border-yellow-600/40 bg-black/20 shadow-[0_0_50px_rgba(0,0,0,0.7)] group">
                          {selectedCompanion.portrait ? (
                            <div className="relative w-full h-full overflow-hidden">
                              <img
                                referrerPolicy="no-referrer"
                                src={selectedCompanion.portrait}
                                className="w-full h-full object-cover pointer-events-none"
                                style={{
                                  objectPosition: `${selectedCompanion.posX !== undefined ? selectedCompanion.posX : 50}% ${selectedCompanion.posY !== undefined ? selectedCompanion.posY : 50}%`,
                                  transform: `scale(${selectedCompanion.zoom !== undefined ? selectedCompanion.zoom : 1})`,
                                }}
                              />
                              {isEditMode && (
                                <div
                                  className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => {
                                    companionFileInputRef.current?.click();
                                  }}
                                >
                                  <ImageIcon
                                    className="text-yellow-600 mb-2"
                                    size={32}
                                  />
                                  <span className="text-[10px] font-black text-yellow-600 uppercase">
                                    Cambia Foto
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div
                              className="w-full h-full flex flex-col items-center justify-center cursor-pointer relative"
                              onClick={() => {
                                if (isEditMode) {
                                  companionFileInputRef.current?.click();
                                }
                              }}
                            >
                              <User size={64} className="text-white/10" />
                              {isEditMode && (
                                <span className="absolute text-[10px] font-black text-yellow-600/40 uppercase mt-20">
                                  Carica Foto
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Hidden input element for companion portrait */}
                    <input
                      type="file"
                      ref={companionFileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          processImage(e.target.files[0], (data) => {
                            updateCompanion(
                              selectedCompanion.id,
                              "portrait",
                              data,
                            );
                            updateCompanion(selectedCompanion.id, "posX", 50);
                            updateCompanion(selectedCompanion.id, "posY", 50);
                            updateCompanion(selectedCompanion.id, "zoom", 1);
                          });
                        }
                      }}
                    />
                  </div>

                  {/* Right Column: Description & Connections (Merged 2 cols horizontally) */}
                  <div className="flex flex-col md:col-span-7 w-full h-full min-h-0 md:overflow-hidden pb-2 justify-between gap-5">
                    {/* Description Section */}
                    <div className="w-full flex flex-col flex-1 min-h-0 text-center">
                      <div className="w-full relative shrink-0 mb-1 h-[60px] flex items-center justify-center">
                        <h3 className="font-cinzel text-sm uppercase font-black text-yellow-600/90 tracking-[0.25em] text-center">
                          Descrizione
                        </h3>
                        {!isEditMode && (
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 px-2 flex items-center">
                            <button
                              onClick={() => {
                                setInlineEditCompanionIds((prev) =>
                                  prev.includes(selectedCompanion.id)
                                    ? prev.filter(
                                        (id) => id !== selectedCompanion.id,
                                      )
                                    : [...prev, selectedCompanion.id],
                                );
                              }}
                              className={`p-2 transition-colors z-10 ${inlineEditCompanionIds.includes(selectedCompanion.id) ? "text-yellow-600" : "text-white/40 hover:text-yellow-600"}`}
                            >
                              <Feather size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                      {isEditMode ||
                      inlineEditCompanionIds.includes(selectedCompanion.id) ? (
                        <textarea
                          value={selectedCompanion.description}
                          onChange={(e) =>
                            handleTextareaTagging(e, e.target.value, (newVal) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "description",
                                newVal,
                              ),
                            )
                          }
                          onBlur={() =>
                            setTimeout(() => setTagSuggestion(null), 200)
                          }
                          className="w-full flex-grow bg-white/5 rounded-2xl p-4 border border-white/10 text-sm text-white/70 font-sans italic leading-relaxed min-h-[140px] md:min-h-0 outline-none focus:border-yellow-600/40 resize-none overflow-y-auto hide-scrollbar"
                          placeholder="Scrivi qui la storia o le note del compagno..."
                        />
                      ) : (
                        <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/10 shadow-inner flex-grow min-h-[140px] md:min-h-0 text-left overflow-y-auto hide-scrollbar">
                          <p className="text-sm text-white/70 font-sans italic leading-relaxed whitespace-pre-wrap">
                            {renderTextWithLinks(
                              selectedCompanion.description,
                            ) || "Nessuna descrizione disponibile."}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Relazioni Parentali / Collegamenti Parentali */}
                    <div className="w-full flex flex-col flex-1 min-h-0 text-center">
                      <div className="w-full relative shrink-0 mb-1 h-[60px] flex items-center justify-center">
                        <h3 className="font-cinzel text-sm uppercase font-black text-yellow-600/90 tracking-[0.25em] text-center">
                          Collegamenti Parentali
                        </h3>
                      </div>
                      {isEditMode ? (
                        <div className="space-y-3 w-full flex-grow overflow-y-auto hide-scrollbar min-h-[140px] md:min-h-0">
                          {(selectedCompanion.relationships || []).map(
                            (rel: any, index: number) => (
                              <div key={index} className="flex gap-2">
                                <div className="relative flex-grow min-w-[100px]">
                                  <input
                                    value={
                                      focusedRelField?.id ===
                                        selectedCompanion.id &&
                                      focusedRelField?.idx === index &&
                                      focusedRelField?.type === "target"
                                        ? relTargetSearch
                                        : allChars.find(
                                            (c) => c.id === rel.targetId,
                                          )?.charName || ""
                                    }
                                    onFocus={(e) => {
                                      setFocusedRelField({
                                        id: selectedCompanion.id,
                                        idx: index,
                                        type: "target",
                                      });
                                      setRelTargetSearch("");
                                    }}
                                    onChange={(e) =>
                                      setRelTargetSearch(e.target.value)
                                    }
                                    onBlur={() =>
                                      setTimeout(
                                        () => setFocusedRelField(null),
                                        200,
                                      )
                                    }
                                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-[10px] text-white focus:border-yellow-600/40 outline-none w-full"
                                    placeholder="Cerca Parente..."
                                  />
                                  {focusedRelField?.id ===
                                    selectedCompanion.id &&
                                    focusedRelField?.idx === index &&
                                    focusedRelField?.type === "target" && (
                                      <div
                                        className="absolute top-full left-0 mt-1 w-full bg-slate-900 border border-white/20 rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto text-left"
                                        onMouseDown={(e) => e.preventDefault()}
                                      >
                                        {allChars
                                          .filter(
                                            (c) =>
                                              c.id !== selectedCompanion.id &&
                                              (!relTargetSearch ||
                                                (c.charName || "Senza Nome")
                                                  .toLowerCase()
                                                  .includes(
                                                    relTargetSearch.toLowerCase(),
                                                  )),
                                          )
                                          .map((c) => {
                                            const existingRel =
                                              relatedCompanions.find(
                                                (r) => r.relative.id === c.id,
                                              );
                                            return (
                                              <div
                                                key={c.id}
                                                className="px-3 py-2 text-[10px] uppercase font-bold text-white hover:bg-white/10 cursor-pointer tracking-widest flex flex-col"
                                                onClick={() => {
                                                  const newRels = [
                                                    ...(selectedCompanion.relationships ||
                                                      []),
                                                  ];
                                                  newRels[index].targetId =
                                                    c.id;
                                                  updateCompanion(
                                                    selectedCompanion.id,
                                                    "relationships",
                                                    newRels,
                                                  );
                                                  setFocusedRelField(null);
                                                }}
                                              >
                                                <span className="flex items-center gap-1">
                                                  {c.charName || "Senza Nome"}
                                                  {existingRel?.relation && (
                                                    <span className="text-yellow-600/70 ml-1 truncate">
                                                      ({existingRel.relation})
                                                    </span>
                                                  )}
                                                  {c.gender && (
                                                    <span
                                                      className={`text-xs ${GENDER_SYMBOLS[c.gender]?.color || ""}`}
                                                    >
                                                      {
                                                        GENDER_SYMBOLS[c.gender]
                                                          ?.symbol
                                                      }
                                                    </span>
                                                  )}
                                                </span>
                                                {c.heritage && (
                                                  <span className="text-yellow-600/70 text-[8px] mt-0.5">
                                                    {c.heritage}
                                                  </span>
                                                )}
                                              </div>
                                            );
                                          })}
                                      </div>
                                    )}
                                </div>
                                <div className="relative w-1/3 min-w-[70px]">
                                  <input
                                    value={rel.relation}
                                    onFocus={(e) => {
                                      setFocusedRelField({
                                        id: selectedCompanion.id,
                                        idx: index,
                                        type: "relation",
                                      });
                                    }}
                                    onChange={(e) => {
                                      const newRels = [
                                        ...(selectedCompanion.relationships ||
                                          []),
                                      ];
                                      newRels[index].relation = e.target.value;
                                      updateCompanion(
                                        selectedCompanion.id,
                                        "relationships",
                                        newRels,
                                      );
                                    }}
                                    onBlur={() =>
                                      setTimeout(
                                        () => setFocusedRelField(null),
                                        200,
                                      )
                                    }
                                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-[10px] text-white focus:border-yellow-600/40 outline-none w-full text-center"
                                    placeholder="Grado"
                                  />
                                  {focusedRelField?.id ===
                                    selectedCompanion.id &&
                                    focusedRelField?.idx === index &&
                                    focusedRelField?.type === "relation" &&
                                    getRelationSuggestions(
                                      allChars.find(
                                        (c) => c.id === rel.targetId,
                                      )?.gender,
                                    ).filter(
                                      (c) =>
                                        !rel.relation ||
                                        c
                                          .toLowerCase()
                                          .startsWith(
                                            rel.relation.toLowerCase(),
                                          ),
                                    ).length > 0 && (
                                      <div
                                        className="absolute top-full left-0 sm:right-0 sm:left-auto mt-1 w-full sm:w-64 bg-slate-900 border border-white/20 rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto text-left"
                                        onMouseDown={(e) => e.preventDefault()}
                                      >
                                        {getRelationSuggestions(
                                          allChars.find(
                                            (c) => c.id === rel.targetId,
                                          )?.gender,
                                        )
                                          .filter(
                                            (c) =>
                                              !rel.relation ||
                                              c
                                                .toLowerCase()
                                                .startsWith(
                                                  rel.relation.toLowerCase(),
                                                ),
                                          )
                                          .map((c) => (
                                            <div
                                              key={c}
                                              className="px-3 py-2 text-[10px] uppercase font-bold text-white hover:bg-white/10 cursor-pointer tracking-widest"
                                              onClick={() => {
                                                const newRels = [
                                                  ...(selectedCompanion.relationships ||
                                                    []),
                                                ];
                                                newRels[index].relation = c;
                                                updateCompanion(
                                                  selectedCompanion.id,
                                                  "relationships",
                                                  newRels,
                                                );
                                                setFocusedRelField(null);
                                              }}
                                            >
                                              {c}
                                            </div>
                                          ))}
                                      </div>
                                    )}
                                </div>
                                <button
                                  onClick={() => {
                                    const newRels = [
                                      ...(selectedCompanion.relationships ||
                                        []),
                                    ];
                                    newRels.splice(index, 1);
                                    updateCompanion(
                                      selectedCompanion.id,
                                      "relationships",
                                      newRels,
                                    );
                                  }}
                                  className="text-red-500/60 hover:text-red-500 hover:bg-white/5 rounded-lg p-2 transition-colors flex items-center justify-center animate-none"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ),
                          )}
                          <button
                            onClick={() => {
                              const newRels = [
                                ...(selectedCompanion.relationships || []),
                                { targetId: "", relation: "" },
                              ];
                              updateCompanion(
                                selectedCompanion.id,
                                "relationships",
                                newRels,
                              );
                            }}
                            className="w-full py-2.5 border border-white/10 bg-white/[0.02] hover:bg-white/5 rounded-lg text-white/50 hover:text-white transition-all text-[9px] uppercase font-bold tracking-widest flex items-center justify-center gap-2"
                          >
                            <Plus size={14} /> Aggiungi Parente
                          </button>

                          {/* Save Button for Companion */}
                          <div className="w-full pt-4 pb-2 shrink-0 z-[7020]">
                            <button
                              onClick={() => {
                                setChar((prev: any) => {
                                  let updatedChar = { ...prev };
                                  if (
                                    originalCompanionSnapshot &&
                                    (originalCompanionSnapshot.charName !==
                                      selectedCompanion.charName ||
                                      originalCompanionSnapshot.heritage !==
                                        selectedCompanion.heritage)
                                  ) {
                                    function escapeRegExp(string: string) {
                                      return string.replace(
                                        /[.*+?^${}()|[\]\\]/g,
                                        "\\$&",
                                      );
                                    }
                                    const oldName =
                                      originalCompanionSnapshot.charName ||
                                      "Senza Nome";
                                    const newName =
                                      selectedCompanion.charName ||
                                      "Senza Nome";
                                    const newHeritage =
                                      selectedCompanion.heritage || "";

                                    // new format `@name heritage@` or `@name@` regex, matching old optionally
                                    const regex = new RegExp(
                                      "@" +
                                        escapeRegExp(oldName) +
                                        "(( - | )[^@]*?)?@",
                                      "gi",
                                    );
                                    const newTag = `@${newName}${newHeritage ? ` ${newHeritage}` : ""}@`;
                                    const replaceTag = (desc: string) =>
                                      desc ? desc.replace(regex, newTag) : desc;

                                    if (updatedChar.npcs) {
                                      updatedChar.npcs = updatedChar.npcs.map(
                                        (n: any) => ({
                                          ...n,
                                          description: replaceTag(
                                            n.description,
                                          ),
                                        }),
                                      );
                                    }
                                    if (updatedChar.companions) {
                                      updatedChar.companions =
                                        updatedChar.companions.map(
                                          (c: any) => ({
                                            ...c,
                                            description: replaceTag(
                                              c.description,
                                            ),
                                          }),
                                        );
                                    }
                                    if (updatedChar.sessions) {
                                      updatedChar.sessions =
                                        updatedChar.sessions.map((s: any) => ({
                                          ...s,
                                          description: replaceTag(
                                            s.description,
                                          ),
                                        }));
                                    }
                                  }
                                  saveToSlot(updatedChar);
                                  return updatedChar;
                                });
                                setOriginalCompanionSnapshot({
                                  ...selectedCompanion,
                                });
                                // Commit save by leaving edit mode
                                setIsEditMode(false);
                              }}
                              className="w-full py-3 bg-yellow-600 text-black font-cinzel font-bold uppercase tracking-[0.2em] rounded-2xl shadow-[0_0_30px_rgba(202,138,4,0.3)] active:scale-[0.98] transition-all"
                            >
                              Salva Compagno
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`flex-grow w-full min-h-[140px] md:min-h-0 relative ${relatedCompanions.length > 3 ? "px-6 sm:px-8" : ""}`}
                        >
                          {relatedCompanions.length > 3 && (
                            <>
                              {/* Left Arrow */}
                              <button
                                onClick={() => {
                                  setSlideDirection("prev");
                                  setCompanionCarouselIndex(
                                    (prev) =>
                                      (prev - 1 + relatedCompanions.length) %
                                      relatedCompanions.length,
                                  );
                                }}
                                className="absolute left-0 top-[35%] sm:top-[38%] -translate-y-1/2 z-30 p-1 sm:p-1.5 rounded-full bg-black/80 border border-yellow-600/30 text-yellow-600 hover:text-white hover:border-yellow-600 hover:bg-yellow-600/25 transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
                                title="Precedente"
                              >
                                <ChevronLeft
                                  size={16}
                                  className="sm:w-[18px] sm:h-[18px]"
                                />
                              </button>

                              {/* Right Arrow */}
                              <button
                                onClick={() => {
                                  setSlideDirection("next");
                                  setCompanionCarouselIndex(
                                    (prev) =>
                                      (prev + 1) % relatedCompanions.length,
                                  );
                                }}
                                className="absolute right-0 top-[35%] sm:top-[38%] -translate-y-1/2 z-30 p-1 sm:p-1.5 rounded-full bg-black/80 border border-yellow-600/30 text-yellow-600 hover:text-white hover:border-yellow-600 hover:bg-yellow-600/25 transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
                                title="Successivo"
                              >
                                <ChevronRight
                                  size={16}
                                  className="sm:w-[18px] sm:h-[18px]"
                                />
                              </button>
                            </>
                          )}

                          <div
                            className="w-full overflow-hidden h-full pb-1 relative"
                            style={{ touchAction: "pan-y" }}
                          >
                            <AnimatePresence
                              initial={false}
                              custom={slideDirection}
                              mode="popLayout"
                            >
                              <motion.div
                                key={companionCarouselIndex}
                                custom={slideDirection}
                                variants={{
                                  enter: (direction: "next" | "prev") => ({
                                    x: direction === "next" ? "100%" : "-100%",
                                    opacity: 0,
                                  }),
                                  center: {
                                    x: 0,
                                    opacity: 1,
                                  },
                                  exit: (direction: "next" | "prev") => ({
                                    x: direction === "next" ? "-100%" : "100%",
                                    opacity: 0,
                                  }),
                                }}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                  type: "spring",
                                  stiffness: 220,
                                  damping: 26,
                                }}
                                className="grid grid-cols-3 gap-x-3 sm:gap-x-4 gap-y-2 w-full h-full"
                                onTouchStart={(e) => {
                                  setTouchStart(e.targetTouches[0].clientX);
                                  setTouchEnd(null);
                                }}
                                onTouchMove={(e) => {
                                  setTouchEnd(e.targetTouches[0].clientX);
                                }}
                                onTouchEnd={() => {
                                  if (relatedCompanions.length <= 3) return;
                                  if (touchStart === null || touchEnd === null)
                                    return;
                                  const diffX = touchStart - touchEnd;
                                  const minSwipe = 40;
                                  if (diffX > minSwipe) {
                                    setSlideDirection("next");
                                    setCompanionCarouselIndex(
                                      (prev) =>
                                        (prev + 1) % relatedCompanions.length,
                                    );
                                  } else if (diffX < -minSwipe) {
                                    setSlideDirection("prev");
                                    setCompanionCarouselIndex(
                                      (prev) =>
                                        (prev - 1 + relatedCompanions.length) %
                                        relatedCompanions.length,
                                    );
                                  }
                                  setTouchStart(null);
                                  setTouchEnd(null);
                                }}
                              >
                                {(() => {
                                  const limitRelation = 3;
                                  let renderItems = [];

                                  if (relatedCompanions.length > 3) {
                                    const n = relatedCompanions.length;
                                    for (let i = 0; i < 3; i++) {
                                      const itemIndex =
                                        (companionCarouselIndex + i) % n;
                                      renderItems.push({
                                        ...relatedCompanions[itemIndex],
                                        isRelation: true,
                                      });
                                    }
                                  } else {
                                    const relationList = [
                                      ...relatedCompanions,
                                    ].slice(0, limitRelation);
                                    renderItems = relationList.map(
                                      (r: any) => ({ ...r, isRelation: true }),
                                    );

                                    while (renderItems.length < limitRelation) {
                                      renderItems.push({
                                        isPlaceholder: true,
                                        id: `placeholder-${renderItems.length}`,
                                      } as any);
                                    }
                                  }

                                  return renderItems.map(
                                    (relItem: any, idx: number) => {
                                      if (relItem.isPlaceholder) {
                                        return (
                                          <div
                                            key={relItem.id}
                                            className="flex flex-col items-center w-full overflow-hidden opacity-30 select-none pointer-events-none"
                                          >
                                            <div className="w-full aspect-[3/4] rounded-xl border border-dashed border-white/10 bg-black/10 flex flex-col items-center justify-center text-white/[0.03] shadow-md">
                                              <User size={24} />
                                            </div>
                                            <div className="flex flex-col items-center justify-center w-full mt-1.5">
                                              <div className="text-transparent font-cinzel text-[11px] sm:text-[14px] font-bold leading-tight">
                                                -
                                              </div>
                                              <div className="text-transparent font-cinzel text-[11px] sm:text-[14px] font-bold leading-tight mt-0.5">
                                                -
                                              </div>
                                            </div>
                                            <div className="text-transparent font-sans text-[10px] sm:text-[11px] mt-1">
                                              -
                                            </div>
                                          </div>
                                        );
                                      }

                                      const comp = relItem.relative;
                                      return (
                                        <button
                                          key={comp.id || idx}
                                          onClick={() => {
                                            setNavigationHistory((prev) => [
                                              ...prev,
                                              {
                                                type: "companion",
                                                id: selectedCompanionId!,
                                              },
                                            ]);
                                            if (relItem.type === "npc") {
                                              setSelectedCompanionId(null);
                                              setSelectedNpcId(comp.id);
                                            } else {
                                              setSelectedNpcId(null);
                                              setSelectedCompanionId(comp.id);
                                            }
                                          }}
                                          className="flex flex-col items-center text-center group shrink-0 w-full overflow-hidden hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                                        >
                                          <div className="w-full aspect-[3/4] rounded-xl border border-yellow-600/30 overflow-hidden mb-1.5 bg-black/40 relative shadow-lg">
                                            {comp.portrait ? (
                                              <img
                                                referrerPolicy="no-referrer"
                                                src={comp.portrait}
                                                className="w-full h-full object-cover pointer-events-none"
                                                style={{
                                                  objectPosition: `${comp.posX || 50}% ${comp.posY || 50}%`,
                                                  transform: `scale(${comp.zoom || 1})`,
                                                }}
                                              />
                                            ) : (
                                              <div className="w-full h-full flex items-center justify-center text-white/5">
                                                <User size={32} />
                                              </div>
                                            )}
                                          </div>
                                          <div className="flex flex-col items-center justify-center w-full min-h-0">
                                            <div className="text-white font-cinzel text-[11px] sm:text-[13px] font-bold whitespace-normal break-words overflow-hidden max-h-[34px] w-full uppercase tracking-wider leading-tight flex items-center justify-center gap-0.5">
                                              <span className="truncate">
                                                {comp.charName || "Senza Nome"}
                                              </span>
                                              {comp.gender && (
                                                <span
                                                  className={`text-[10px] shrink-0 ${GENDER_SYMBOLS[comp.gender]?.color || ""}`}
                                                >
                                                  {
                                                    GENDER_SYMBOLS[comp.gender]
                                                      ?.symbol
                                                  }
                                                </span>
                                              )}
                                            </div>
                                            {comp.heritage ? (
                                              <div className="text-white/60 font-cinzel text-[9px] sm:text-[10px] font-medium whitespace-normal break-words overflow-hidden max-h-[16px] w-full uppercase tracking-wider leading-tight mt-0.5">
                                                {comp.heritage}
                                              </div>
                                            ) : (
                                              <div className="text-white/20 font-cinzel text-[9px] sm:text-[10px] font-medium w-full uppercase tracking-wider leading-tight mt-0.5 select-none opacity-0">
                                                -
                                              </div>
                                            )}
                                          </div>
                                          <div className="text-yellow-600 font-sans text-[10px] sm:text-[11px] truncate w-full uppercase tracking-widest font-medium mt-1">
                                            {relItem.relation || "Parente"}
                                          </div>
                                        </button>
                                      );
                                    },
                                  );
                                })()}
                              </motion.div>
                            </AnimatePresence>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Old Save Button Spot for Companion */}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* NPC Detail Modal */}
        <AnimatePresence>
          {selectedNpc && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[7000] bg-[#0a0a0a] overflow-hidden flex flex-col"
            >
              <nav className="fixed top-0 left-0 w-full z-[7010] h-14 bg-black/60 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6">
                <button
                  onClick={() => {
                    if (isEditingNpc) {
                      // Discard changes
                      if (originalNpcSnapshot) {
                        setChar((p: any) => ({
                          ...p,
                          npcs: (p.npcs || []).map((c: any) =>
                            c.id === selectedNpcId ? originalNpcSnapshot : c,
                          ),
                        }));
                      } else {
                        // New NPC never saved, discard it
                        setChar((p: any) => ({
                          ...p,
                          npcs: (p.npcs || []).filter(
                            (c: any) => c.id !== selectedNpcId,
                          ),
                        }));
                      }
                    }

                    if (navigationHistory.length > 0) {
                      const last =
                        navigationHistory[navigationHistory.length - 1];
                      setNavigationHistory((prev) => prev.slice(0, -1));
                      if (last.type === "npc") {
                        setSelectedCompanionId(null);
                        setSelectedNpcId(last.id || null);
                      } else if (last.type === "companion") {
                        setSelectedNpcId(null);
                        setSelectedCompanionId(last.id || null);
                      } else if (last.type === "tab") {
                        setSelectedNpcId(null);
                        setSelectedCompanionId(null);
                        if (last.tabId) setActiveTab(last.tabId as any);
                      }
                    } else {
                      setSelectedNpcId(null);
                    }
                  }}
                  className="flex items-center justify-center w-10 h-10 text-white/40 hover:text-white transition-colors rounded-full hover:bg-white/5"
                >
                  <ChevronLeft size={24} />
                </button>

                <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 h-full max-w-[calc(100vw-120px)] overflow-x-auto scrollbar-hide py-1">
                  <button
                    onClick={() => {
                      saveToSlot(char);
                      setSelectedCompanionId(null);
                      setSelectedNpcId(null);
                      handleBack();
                    }}
                    title="Home"
                    className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 self-center"
                  >
                    <Home className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                  </button>

                  {[
                    {
                      id: "profile",
                      icon: (
                        <User className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                    {
                      id: "sheet",
                      icon: (
                        <ScrollText className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                    {
                      id: "dice",
                      icon: (
                        <Dices className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                      action: () => setShowDiceRollerModal(true),
                    },
                    {
                      id: "inventory",
                      icon: (
                        <Backpack className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                    {
                      id: "npcs",
                      icon: (
                        <span className="font-cinzel font-[900] text-[10px] sm:text-[11px] leading-none">
                          NPC
                        </span>
                      ),
                    },
                    {
                      id: "sessions",
                      icon: (
                        <Book className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                      ),
                    },
                  ].map((tab: any) => {
                    const selectTab = () => {
                      if (tab.action) {
                        tab.action();
                      } else {
                        saveToSlot(char);
                        setSelectedCompanionId(null);
                        setSelectedNpcId(null);
                        setActiveTab(tab.id as any);
                      }
                    };
                    return (
                      <button
                        key={tab.id}
                        onClick={selectTab}
                        className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg transition-all duration-300 border self-center ${
                          activeTab === tab.id && !tab.action
                            ? "bg-yellow-600 text-black border-yellow-600 shadow-[0_0_10px_rgba(202,138,4,0.3)] z-20"
                            : tab.disabled
                              ? "bg-white/[0.02] border-white/5 text-white/[0.05] cursor-default"
                              : "bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {tab.icon}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  {isEditingNpc && (
                    <button
                      onClick={() => {
                        let updatedChar = { ...char };
                        const toDelete = (char.npcs || []).find(
                          (c: any) => c.id === selectedNpc.id,
                        );
                        if (toDelete) {
                          const name = toDelete.charName || "Senza Nome";
                          const heritage = toDelete.heritage || "";
                          function escapeRegExp(string: string) {
                            return string.replace(
                              /[.*+?^${}()|[\]\\]/g,
                              "\\$&",
                            );
                          }
                          const regex = new RegExp(
                            "@" + escapeRegExp(name) + "(( - | )[^@]*?)?@",
                            "gi",
                          );
                          const replacement =
                            name + (heritage ? ` ${heritage}` : "");
                          const replaceTag = (desc: string) =>
                            desc ? desc.replace(regex, replacement) : desc;

                          if (updatedChar.npcs) {
                            updatedChar.npcs = updatedChar.npcs.map(
                              (n: any) => ({
                                ...n,
                                description: replaceTag(n.description),
                              }),
                            );
                          }
                          if (updatedChar.companions) {
                            updatedChar.companions = updatedChar.companions.map(
                              (c: any) => ({
                                ...c,
                                description: replaceTag(c.description),
                              }),
                            );
                          }
                          if (updatedChar.sessions) {
                            updatedChar.sessions = updatedChar.sessions.map(
                              (s: any) => ({
                                ...s,
                                description: replaceTag(s.description),
                              }),
                            );
                          }
                        }
                        updatedChar.npcs = (updatedChar.npcs || []).filter(
                          (c: any) => c.id !== selectedNpc.id,
                        );
                        update("npcs", updatedChar.npcs);
                        saveToSlot(updatedChar);
                        setSelectedNpcId(null);
                      }}
                      className="text-red-500/60 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (isEditingNpc) {
                        // Discard changes
                        if (originalNpcSnapshot) {
                          setChar((p: any) => ({
                            ...p,
                            npcs: (p.npcs || []).map((c: any) =>
                              c.id === selectedNpcId ? originalNpcSnapshot : c,
                            ),
                          }));
                        } else {
                          // New NPC never saved, discard it and close modal
                          setChar((p: any) => ({
                            ...p,
                            npcs: (p.npcs || []).filter(
                              (c: any) => c.id !== selectedNpcId,
                            ),
                          }));
                          setSelectedNpcId(null);
                          return;
                        }
                      } else {
                        // Enter edit mode
                        setOriginalNpcSnapshot(
                          selectedNpc ? { ...selectedNpc } : null,
                        );
                      }
                      setIsEditingNpc(!isEditingNpc);
                    }}
                    className={`p-2 transition-all rounded-full ${isEditingNpc ? "bg-yellow-600 text-black shadow-[0_0_15px_rgba(202,138,4,0.4)]" : "text-white/40 hover:text-yellow-600 hover:bg-white/5"}`}
                  >
                    {isEditingNpc ? <Unlock size={18} /> : <Lock size={18} />}
                  </button>
                </div>
              </nav>

              <div className="flex-1 min-h-0 pt-16 pb-4 px-4 sm:px-6 max-w-md md:max-w-5xl lg:max-w-6xl mx-auto w-full flex flex-col md:flex-row gap-6 md:gap-8 overflow-y-auto md:overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-stretch w-full h-full min-h-0">
                  {/* Left Column: Info, Stats, Portrait & Save Button */}
                  <div
                    className={`flex flex-col md:col-span-5 w-full h-full min-h-0 md:overflow-y-auto pr-1 hide-scrollbar justify-between pb-2 shrink-0 ${isEditingNpc ? "gap-3.5" : ""}`}
                  >
                    {/* Info Section */}
                    <div className="text-center space-y-2 shrink-0">
                      {isEditingNpc ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex flex-col items-center justify-center">
                              <input
                                value={selectedNpc.charName || ""}
                                onChange={(e) =>
                                  updateNpc(
                                    selectedNpc.id,
                                    "charName",
                                    e.target.value,
                                  )
                                }
                                className="font-cinzel text-sm sm:text-base text-white placeholder:text-gray-400 font-bold w-full bg-transparent text-center border-b border-yellow-600/20 outline-none focus:border-yellow-600 transition-colors py-1"
                                placeholder="nome personaggio"
                              />
                            </div>
                            <div className="flex flex-col items-center justify-center">
                              <div className="relative w-full">
                                <input
                                  value={selectedNpc.heritage || ""}
                                  onChange={(e) =>
                                    updateNpc(
                                      selectedNpc.id,
                                      "heritage",
                                      e.target.value,
                                    )
                                  }
                                  onFocus={() => setShowHeritageDropdown(true)}
                                  onBlur={() =>
                                    setTimeout(
                                      () => setShowHeritageDropdown(false),
                                      200,
                                    )
                                  }
                                  className="font-cinzel text-sm sm:text-base text-white placeholder:text-gray-400 font-bold w-full bg-transparent text-center border-b border-yellow-600/20 outline-none focus:border-yellow-600 transition-colors py-1"
                                  placeholder="casata"
                                />
                                <AnimatePresence>
                                  {showHeritageDropdown &&
                                    uniqueNpcHeritages.filter(
                                      (h: string) =>
                                        h
                                          .toLowerCase()
                                          .includes(
                                            (
                                              selectedNpc.heritage || ""
                                            ).toLowerCase(),
                                          ) && h !== selectedNpc.heritage,
                                    ).length > 0 && (
                                      <motion.div
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="absolute top-full mt-1 left-0 w-full z-[8000] bg-black/95 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-2xl py-1 max-h-40 overflow-y-auto"
                                      >
                                        {uniqueNpcHeritages
                                          .filter(
                                            (h: string) =>
                                              h
                                                .toLowerCase()
                                                .includes(
                                                  (
                                                    selectedNpc.heritage || ""
                                                  ).toLowerCase(),
                                                ) && h !== selectedNpc.heritage,
                                          )
                                          .map((h: string) => (
                                            <button
                                              key={h}
                                              onClick={() => {
                                                updateNpc(
                                                  selectedNpc.id,
                                                  "heritage",
                                                  h,
                                                );
                                                setShowHeritageDropdown(false);
                                              }}
                                              className="w-full px-3 py-2 text-center text-[10px] text-white/80 hover:text-white hover:bg-white/10 transition-colors uppercase tracking-widest font-sans"
                                            >
                                              {h}
                                            </button>
                                          ))}
                                      </motion.div>
                                    )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-center">
                            <span className="text-[8px] text-yellow-600/40 font-black uppercase tracking-widest mb-1">
                              Genere
                            </span>
                            <div className="flex justify-center gap-3 w-full">
                              <button
                                onClick={() =>
                                  updateNpc(selectedNpc.id, "gender", "M")
                                }
                                className={`w-12 h-10 rounded-lg flex items-center justify-center text-xl transition-colors ${
                                  selectedNpc.gender === "M"
                                    ? "bg-blue-900/30 border border-blue-500/50 text-blue-400"
                                    : "bg-white/5 border border-white/10 text-white/40 hover:bg-white/10"
                                }`}
                                title="Maschio"
                              >
                                {GENDER_SYMBOLS["M"].symbol}
                              </button>
                              <button
                                onClick={() =>
                                  updateNpc(selectedNpc.id, "gender", "F")
                                }
                                className={`w-12 h-10 rounded-lg flex items-center justify-center text-xl transition-colors ${
                                  selectedNpc.gender === "F"
                                    ? "bg-pink-900/30 border border-pink-500/50 text-pink-400"
                                    : "bg-white/5 border border-white/10 text-white/40 hover:bg-white/10"
                                }`}
                                title="Femmina"
                              >
                                {GENDER_SYMBOLS["F"].symbol}
                              </button>
                              <button
                                onClick={() =>
                                  updateNpc(selectedNpc.id, "gender", "O")
                                }
                                className={`w-12 h-10 rounded-lg flex items-center justify-center text-xl transition-colors ${
                                  selectedNpc.gender === "O"
                                    ? "bg-purple-900/30 border border-purple-500/50 text-purple-400"
                                    : "bg-white/5 border border-white/10 text-white/40 hover:bg-white/10"
                                }`}
                                title="Altro"
                              >
                                {GENDER_SYMBOLS["O"].symbol}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={
                            isWideScreen
                              ? "shrink-0 text-center z-10 relative px-2 mb-1 max-w-full overflow-hidden h-[65px] flex flex-col justify-center gap-1"
                              : "shrink-0 text-center z-10 relative px-2 mb-1 max-w-full overflow-hidden gap-1 flex flex-col justify-center"
                          }
                        >
                          <ScalableTitle
                            title={selectedNpc.charName || "Senza Nome"}
                            subtitle={selectedNpc.heritage || undefined}
                          />
                          <div
                            title={`${selectedNpc.origin || "—"} — ${selectedNpc.community || "—"} — ${selectedNpc.className || "—"}`}
                            className="text-[8.5px] sm:text-[9px] uppercase tracking-widest font-black text-yellow-600/90 leading-relaxed truncate px-1 whitespace-nowrap"
                          >
                            {selectedNpc.origin || "—"} —{" "}
                            {selectedNpc.community || "—"} —{" "}
                            {selectedNpc.className || "—"}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Stats Section */}
                    {isEditingNpc && (
                      <div className="w-full relative shrink-0 mt-3 md:mt-2 mb-2">
                        <div className="grid grid-cols-1 gap-3">
                          <div className="grid grid-cols-3 gap-2">
                            <div className="flex flex-col gap-1">
                              <span className="text-[7px] text-yellow-600/60 font-black uppercase tracking-widest ml-1">
                                Razza
                              </span>
                              <input
                                value={selectedNpc.origin || ""}
                                onChange={(e) =>
                                  updateNpc(
                                    selectedNpc.id,
                                    "origin",
                                    e.target.value,
                                  )
                                }
                                className="bg-black/40 border border-yellow-600/20 rounded-lg px-2 py-2 text-[10px] text-white placeholder:text-gray-500 focus:border-yellow-600/60 outline-none text-center font-semibold"
                                placeholder="Razza"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[7px] text-yellow-600/60 font-black uppercase tracking-widest ml-1">
                                Background
                              </span>
                              <input
                                value={selectedNpc.community || ""}
                                onChange={(e) =>
                                  updateNpc(
                                    selectedNpc.id,
                                    "community",
                                    e.target.value,
                                  )
                                }
                                className="bg-black/40 border border-yellow-600/20 rounded-lg px-2 py-2 text-[10px] text-white placeholder:text-gray-500 focus:border-yellow-600/60 outline-none text-center font-semibold"
                                placeholder="Background"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[7px] text-yellow-600/60 font-black uppercase tracking-widest ml-1">
                                Classe
                              </span>
                              <input
                                value={selectedNpc.className || ""}
                                onChange={(e) =>
                                  updateNpc(
                                    selectedNpc.id,
                                    "className",
                                    e.target.value,
                                  )
                                }
                                className="bg-black/40 border border-yellow-600/20 rounded-lg px-2 py-2 text-[10px] text-white placeholder:text-gray-500 focus:border-yellow-600/60 outline-none text-center font-semibold"
                                placeholder="Classe"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Portrait Frame */}
                    <div className="w-full relative flex items-center justify-center flex-1 min-h-0 aspect-[3/4] md:aspect-auto">
                      <div className="relative flex items-center justify-center w-full h-full p-1">
                        <div className="relative w-full h-full overflow-hidden rounded-2xl border-2 border-yellow-600/40 bg-black/20 shadow-[0_0_50px_rgba(0,0,0,0.7)] group">
                          {selectedNpc.portrait ? (
                            <div className="relative w-full h-full overflow-hidden">
                              <img
                                referrerPolicy="no-referrer"
                                src={selectedNpc.portrait}
                                className="w-full h-full object-cover pointer-events-none"
                                style={{
                                  objectPosition: `${selectedNpc.posX !== undefined ? selectedNpc.posX : 50}% ${selectedNpc.posY !== undefined ? selectedNpc.posY : 50}%`,
                                  transform: `scale(${selectedNpc.zoom !== undefined ? selectedNpc.zoom : 1})`,
                                }}
                              />
                              {isEditingNpc && (
                                <div
                                  className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => {
                                    npcFileInputRef.current?.click();
                                  }}
                                >
                                  <ImageIcon
                                    className="text-yellow-600 mb-2"
                                    size={32}
                                  />
                                  <span className="text-[10px] font-black text-yellow-600 uppercase">
                                    Cambia Foto
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div
                              className="w-full h-full flex flex-col items-center justify-center cursor-pointer relative"
                              onClick={() => {
                                if (isEditingNpc) {
                                  npcFileInputRef.current?.click();
                                }
                              }}
                            >
                              <Users size={64} className="text-white/10" />
                              {isEditingNpc && (
                                <span className="absolute text-[10px] font-black text-yellow-600/40 uppercase mt-20">
                                  Carica Foto
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Hidden input element for NPC portrait */}
                    <input
                      type="file"
                      ref={npcFileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          processImage(e.target.files[0], (data) => {
                            updateNpc(selectedNpc.id, "portrait", data);
                            updateNpc(selectedNpc.id, "posX", 50);
                            updateNpc(selectedNpc.id, "posY", 50);
                            updateNpc(selectedNpc.id, "zoom", 1);
                          });
                        }
                      }}
                    />
                  </div>

                  {/* Right Column: Description & Connections (Merged 2 cols horizontally) */}
                  <div className="flex flex-col md:col-span-7 w-full h-full min-h-0 md:overflow-hidden pb-2 justify-between gap-5">
                    {/* Description Section */}
                    <div className="w-full flex flex-col flex-1 min-h-0 text-center">
                      <div className="w-full relative shrink-0 mb-1 h-[60px] flex items-center justify-center">
                        <h3 className="font-cinzel text-sm uppercase font-black text-yellow-600/90 tracking-[0.25em] text-center">
                          Descrizione
                        </h3>
                        {!isEditingNpc && (
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 px-2 flex items-center">
                            <button
                              onClick={() => {
                                setInlineEditNpcIds((prev) =>
                                  prev.includes(selectedNpc.id)
                                    ? prev.filter((id) => id !== selectedNpc.id)
                                    : [...prev, selectedNpc.id],
                                );
                              }}
                              className={`p-2 transition-colors z-10 ${inlineEditNpcIds.includes(selectedNpc.id) ? "text-yellow-600" : "text-white/40 hover:text-yellow-600"}`}
                            >
                              <Feather size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                      {isEditingNpc ||
                      inlineEditNpcIds.includes(selectedNpc.id) ? (
                        <textarea
                          value={selectedNpc.description}
                          onChange={(e) =>
                            handleTextareaTagging(e, e.target.value, (newVal) =>
                              updateNpc(selectedNpc.id, "description", newVal),
                            )
                          }
                          onBlur={() =>
                            setTimeout(() => setTagSuggestion(null), 200)
                          }
                          className="w-full flex-grow bg-white/5 rounded-2xl p-4 border border-white/10 text-sm text-white/70 font-sans italic leading-relaxed min-h-[140px] md:min-h-0 outline-none focus:border-yellow-600/40 resize-none overflow-y-auto hide-scrollbar"
                          placeholder="Scrivi qui la storia o le note del NPC..."
                        />
                      ) : (
                        <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/10 shadow-inner flex-grow min-h-[140px] md:min-h-0 text-left overflow-y-auto hide-scrollbar">
                          <p className="text-sm text-white/70 font-sans italic leading-relaxed whitespace-pre-wrap">
                            {renderTextWithLinks(selectedNpc.description) ||
                              "Nessuna descrizione disponibile."}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Collegamenti Parentali */}
                    <div className="w-full flex flex-col flex-1 min-h-0 text-center">
                      <div className="w-full relative shrink-0 mb-1 h-[60px] flex items-center justify-center">
                        <h3 className="font-cinzel text-sm uppercase font-black text-yellow-600/90 tracking-[0.25em] text-center">
                          Collegamenti Parentali
                        </h3>
                      </div>
                      {isEditingNpc ? (
                        <div className="space-y-3 w-full flex-grow overflow-y-auto hide-scrollbar min-h-[140px] md:min-h-0">
                          {(selectedNpc.relationships || []).map(
                            (rel: any, index: number) => (
                              <div key={index} className="flex gap-2">
                                <div className="relative flex-grow min-w-[100px]">
                                  <input
                                    value={
                                      focusedRelField?.id === selectedNpc.id &&
                                      focusedRelField?.idx === index &&
                                      focusedRelField?.type === "target"
                                        ? relTargetSearch
                                        : allChars.find(
                                            (c) => c.id === rel.targetId,
                                          )?.charName || ""
                                    }
                                    onFocus={(e) => {
                                      setFocusedRelField({
                                        id: selectedNpc.id,
                                        idx: index,
                                        type: "target",
                                      });
                                      setRelTargetSearch("");
                                    }}
                                    onChange={(e) =>
                                      setRelTargetSearch(e.target.value)
                                    }
                                    onBlur={() =>
                                      setTimeout(
                                        () => setFocusedRelField(null),
                                        200,
                                      )
                                    }
                                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-[10px] text-white focus:border-yellow-600/40 outline-none w-full"
                                    placeholder="Cerca Parente..."
                                  />
                                  {focusedRelField?.id === selectedNpc.id &&
                                    focusedRelField?.idx === index &&
                                    focusedRelField?.type === "target" && (
                                      <div
                                        className="absolute top-full left-0 mt-1 w-full bg-slate-900 border border-white/20 rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto text-left"
                                        onMouseDown={(e) => e.preventDefault()}
                                      >
                                        {allChars
                                          .filter(
                                            (c) =>
                                              c.id !== selectedNpc.id &&
                                              (!relTargetSearch ||
                                                (c.charName || "Senza Nome")
                                                  .toLowerCase()
                                                  .includes(
                                                    relTargetSearch.toLowerCase(),
                                                  )),
                                          )
                                          .map((c) => {
                                            const existingRel =
                                              relatedNpcs.find(
                                                (r) => r.relative.id === c.id,
                                              );
                                            return (
                                              <div
                                                key={c.id}
                                                className="px-3 py-2 text-[10px] uppercase font-bold text-white hover:bg-white/10 cursor-pointer tracking-widest flex flex-col"
                                                onClick={() => {
                                                  const newRels = [
                                                    ...(selectedNpc.relationships ||
                                                      []),
                                                  ];
                                                  newRels[index].targetId =
                                                    c.id;
                                                  updateNpc(
                                                    selectedNpc.id,
                                                    "relationships",
                                                    newRels,
                                                  );
                                                  setFocusedRelField(null);
                                                }}
                                              >
                                                <span className="flex items-center gap-1">
                                                  {c.charName || "Senza Nome"}
                                                  {existingRel?.relation && (
                                                    <span className="text-yellow-600/70 ml-1 truncate">
                                                      ({existingRel.relation})
                                                    </span>
                                                  )}
                                                  {c.gender && (
                                                    <span
                                                      className={`text-xs ${GENDER_SYMBOLS[c.gender]?.color || ""}`}
                                                    >
                                                      {
                                                        GENDER_SYMBOLS[c.gender]
                                                          ?.symbol
                                                      }
                                                    </span>
                                                  )}
                                                </span>
                                                {c.heritage && (
                                                  <span className="text-yellow-600/70 text-[8px] mt-0.5">
                                                    {c.heritage}
                                                  </span>
                                                )}
                                              </div>
                                            );
                                          })}
                                      </div>
                                    )}
                                </div>
                                <div className="relative w-1/3 min-w-[70px]">
                                  <input
                                    value={rel.relation}
                                    onFocus={(e) => {
                                      setFocusedRelField({
                                        id: selectedNpc.id,
                                        idx: index,
                                        type: "relation",
                                      });
                                    }}
                                    onChange={(e) => {
                                      const newRels = [
                                        ...(selectedNpc.relationships || []),
                                      ];
                                      newRels[index].relation = e.target.value;
                                      updateNpc(
                                        selectedNpc.id,
                                        "relationships",
                                        newRels,
                                      );
                                    }}
                                    onBlur={() =>
                                      setTimeout(
                                        () => setFocusedRelField(null),
                                        200,
                                      )
                                    }
                                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-[10px] text-white focus:border-yellow-600/40 outline-none w-full text-center"
                                    placeholder="Grado"
                                  />
                                  {focusedRelField?.id === selectedNpc.id &&
                                    focusedRelField?.idx === index &&
                                    focusedRelField?.type === "relation" &&
                                    getRelationSuggestions(
                                      allChars.find(
                                        (c) => c.id === rel.targetId,
                                      )?.gender,
                                    ).filter(
                                      (c) =>
                                        !rel.relation ||
                                        c
                                          .toLowerCase()
                                          .startsWith(
                                            rel.relation.toLowerCase(),
                                          ),
                                    ).length > 0 && (
                                      <div
                                        className="absolute top-full left-0 sm:right-0 sm:left-auto mt-1 w-full sm:w-64 bg-slate-900 border border-white/20 rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto text-left"
                                        onMouseDown={(e) => e.preventDefault()}
                                      >
                                        {getRelationSuggestions(
                                          allChars.find(
                                            (c) => c.id === rel.targetId,
                                          )?.gender,
                                        )
                                          .filter(
                                            (c) =>
                                              !rel.relation ||
                                              c
                                                .toLowerCase()
                                                .startsWith(
                                                  rel.relation.toLowerCase(),
                                                ),
                                          )
                                          .map((c) => (
                                            <div
                                              key={c}
                                              className="px-3 py-2 text-[10px] uppercase font-bold text-white hover:bg-white/10 cursor-pointer tracking-widest"
                                              onClick={() => {
                                                const newRels = [
                                                  ...(selectedNpc.relationships ||
                                                    []),
                                                ];
                                                newRels[index].relation = c;
                                                updateNpc(
                                                  selectedNpc.id,
                                                  "relationships",
                                                  newRels,
                                                );
                                                setFocusedRelField(null);
                                              }}
                                            >
                                              {c}
                                            </div>
                                          ))}
                                      </div>
                                    )}
                                </div>
                                <button
                                  onClick={() => {
                                    const newRels = [
                                      ...(selectedNpc.relationships || []),
                                    ];
                                    newRels.splice(index, 1);
                                    updateNpc(
                                      selectedNpc.id,
                                      "relationships",
                                      newRels,
                                    );
                                  }}
                                  className="text-red-500/60 hover:text-red-500 hover:bg-white/5 rounded-lg p-2 transition-colors flex items-center justify-center"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ),
                          )}
                          <button
                            onClick={() => {
                              const newRels = [
                                ...(selectedNpc.relationships || []),
                                { targetId: "", relation: "" },
                              ];
                              updateNpc(
                                selectedNpc.id,
                                "relationships",
                                newRels,
                              );
                            }}
                            className="w-full py-2.5 border border-white/10 bg-white/[0.02] hover:bg-white/5 rounded-lg text-white/50 hover:text-white transition-all text-[9px] uppercase font-bold tracking-widest flex items-center justify-center gap-2"
                          >
                            <Plus size={14} /> Aggiungi Parente
                          </button>

                          {/* Save Button for NPC */}
                          <div className="w-full pt-4 pb-2 shrink-0 z-[7020]">
                            <button
                              disabled={
                                !selectedNpc.charName || !selectedNpc.heritage
                              }
                              onClick={() => {
                                setChar((prev: any) => {
                                  let updatedChar = { ...prev };
                                  if (
                                    originalNpcSnapshot &&
                                    (originalNpcSnapshot.charName !==
                                      selectedNpc.charName ||
                                      originalNpcSnapshot.heritage !==
                                        selectedNpc.heritage)
                                  ) {
                                    function escapeRegExp(string: string) {
                                      return string.replace(
                                        /[.*+?^${}()|[\]\\]/g,
                                        "\\$&",
                                      );
                                    }
                                    const oldName =
                                      originalNpcSnapshot.charName ||
                                      "Senza Nome";
                                    const newName =
                                      selectedNpc.charName || "Senza Nome";
                                    const newHeritage =
                                      selectedNpc.heritage || "";

                                    // new format `@name heritage@` or `@name@` regex, matching old optionally
                                    const regex = new RegExp(
                                      "@" +
                                        escapeRegExp(oldName) +
                                        "(( - | )[^@]*?)?@",
                                      "gi",
                                    );
                                    const newTag = `@${newName}${newHeritage ? ` ${newHeritage}` : ""}@`;
                                    const replaceTag = (desc: string) =>
                                      desc ? desc.replace(regex, newTag) : desc;

                                    if (updatedChar.npcs) {
                                      updatedChar.npcs = updatedChar.npcs.map(
                                        (n: any) => ({
                                          ...n,
                                          description: replaceTag(
                                            n.description,
                                          ),
                                        }),
                                      );
                                    }
                                    if (updatedChar.companions) {
                                      updatedChar.companions =
                                        updatedChar.companions.map(
                                          (c: any) => ({
                                            ...c,
                                            description: replaceTag(
                                              c.description,
                                            ),
                                          }),
                                        );
                                    }
                                    if (updatedChar.sessions) {
                                      updatedChar.sessions =
                                        updatedChar.sessions.map((s: any) => ({
                                          ...s,
                                          description: replaceTag(
                                            s.description,
                                          ),
                                        }));
                                    }
                                  }
                                  saveToSlot(updatedChar);
                                  return updatedChar;
                                });
                                setOriginalNpcSnapshot({ ...selectedNpc });
                                setIsEditingNpc(false);
                              }}
                              className={`w-full py-3 text-black font-cinzel font-bold uppercase tracking-[0.2em] rounded-2xl transition-all ${
                                !selectedNpc.charName || !selectedNpc.heritage
                                  ? "bg-yellow-600/30 cursor-not-allowed"
                                  : "bg-yellow-600 shadow-[0_0_30px_rgba(202,138,4,0.3)] active:scale-[0.98]"
                              }`}
                            >
                              Salva NPC
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`flex-grow w-full min-h-[140px] md:min-h-0 relative ${relatedNpcs.length > 3 ? "px-6 sm:px-8" : ""}`}
                        >
                          {relatedNpcs.length > 3 && (
                            <>
                              {/* Left Arrow */}
                              <button
                                onClick={() => {
                                  setNpcSlideDirection("prev");
                                  setNpcCarouselIndex(
                                    (prev) =>
                                      (prev - 1 + relatedNpcs.length) %
                                      relatedNpcs.length,
                                  );
                                }}
                                className="absolute left-0 top-[35%] sm:top-[38%] -translate-y-1/2 z-30 p-1 sm:p-1.5 rounded-full bg-black/80 border border-yellow-600/30 text-yellow-600 hover:text-white hover:border-yellow-600 hover:bg-yellow-600/25 transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
                                title="Precedente"
                              >
                                <ChevronLeft
                                  size={16}
                                  className="sm:w-[18px] sm:h-[18px]"
                                />
                              </button>

                              {/* Right Arrow */}
                              <button
                                onClick={() => {
                                  setNpcSlideDirection("next");
                                  setNpcCarouselIndex(
                                    (prev) => (prev + 1) % relatedNpcs.length,
                                  );
                                }}
                                className="absolute right-0 top-[35%] sm:top-[38%] -translate-y-1/2 z-30 p-1 sm:p-1.5 rounded-full bg-black/80 border border-yellow-600/30 text-yellow-600 hover:text-white hover:border-yellow-600 hover:bg-yellow-600/25 transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
                                title="Successivo"
                              >
                                <ChevronRight
                                  size={16}
                                  className="sm:w-[18px] sm:h-[18px]"
                                />
                              </button>
                            </>
                          )}

                          <div
                            className="w-full overflow-hidden h-full pb-1 relative"
                            style={{ touchAction: "pan-y" }}
                          >
                            <AnimatePresence
                              initial={false}
                              custom={npcSlideDirection}
                              mode="popLayout"
                            >
                              <motion.div
                                key={npcCarouselIndex}
                                custom={npcSlideDirection}
                                variants={{
                                  enter: (direction: "next" | "prev") => ({
                                    x: direction === "next" ? "100%" : "-100%",
                                    opacity: 0,
                                  }),
                                  center: {
                                    x: 0,
                                    opacity: 1,
                                  },
                                  exit: (direction: "next" | "prev") => ({
                                    x: direction === "next" ? "-100%" : "100%",
                                    opacity: 0,
                                  }),
                                }}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                  type: "spring",
                                  stiffness: 220,
                                  damping: 26,
                                }}
                                className="grid grid-cols-3 gap-x-3 sm:gap-x-4 gap-y-2 w-full h-full"
                                onTouchStart={(e) => {
                                  setNpcTouchStart(e.targetTouches[0].clientX);
                                  setNpcTouchEnd(null);
                                }}
                                onTouchMove={(e) => {
                                  setNpcTouchEnd(e.targetTouches[0].clientX);
                                }}
                                onTouchEnd={() => {
                                  if (relatedNpcs.length <= 3) return;
                                  if (
                                    npcTouchStart === null ||
                                    npcTouchEnd === null
                                  )
                                    return;
                                  const diffX = npcTouchStart - npcTouchEnd;
                                  const minSwipe = 40;
                                  if (diffX > minSwipe) {
                                    setNpcSlideDirection("next");
                                    setNpcCarouselIndex(
                                      (prev) => (prev + 1) % relatedNpcs.length,
                                    );
                                  } else if (diffX < -minSwipe) {
                                    setNpcSlideDirection("prev");
                                    setNpcCarouselIndex(
                                      (prev) =>
                                        (prev - 1 + relatedNpcs.length) %
                                        relatedNpcs.length,
                                    );
                                  }
                                  setNpcTouchStart(null);
                                  setNpcTouchEnd(null);
                                }}
                              >
                                {(() => {
                                  const limitRelation = 3;
                                  let renderItems = [];

                                  if (relatedNpcs.length > 3) {
                                    const n = relatedNpcs.length;
                                    for (let i = 0; i < 3; i++) {
                                      const itemIndex =
                                        (npcCarouselIndex + i) % n;
                                      renderItems.push({
                                        ...relatedNpcs[itemIndex],
                                        isRelation: true,
                                      });
                                    }
                                  } else {
                                    const relationList = [...relatedNpcs].slice(
                                      0,
                                      limitRelation,
                                    );
                                    renderItems = relationList.map(
                                      (r: any) => ({ ...r, isRelation: true }),
                                    );

                                    while (renderItems.length < limitRelation) {
                                      renderItems.push({
                                        isPlaceholder: true,
                                        id: `placeholder-${renderItems.length}`,
                                      } as any);
                                    }
                                  }

                                  return renderItems.map(
                                    (relItem: any, idx: number) => {
                                      if (relItem.isPlaceholder) {
                                        return (
                                          <div
                                            key={relItem.id}
                                            className="flex flex-col items-center w-full overflow-hidden opacity-30 select-none pointer-events-none"
                                          >
                                            <div className="w-full aspect-[3/4] rounded-xl border border-dashed border-white/10 bg-black/10 flex flex-col items-center justify-center text-white/[0.03] shadow-md">
                                              <User size={24} />
                                            </div>
                                            <div className="flex flex-col items-center justify-center w-full mt-1.5">
                                              <div className="text-transparent font-cinzel text-[11px] sm:text-[14px] font-bold leading-tight">
                                                -
                                              </div>
                                              <div className="text-transparent font-cinzel text-[11px] sm:text-[14px] font-bold leading-tight mt-0.5">
                                                -
                                              </div>
                                            </div>
                                            <div className="text-transparent font-sans text-[10px] sm:text-[11px] mt-1">
                                              -
                                            </div>
                                          </div>
                                        );
                                      }

                                      const comp = relItem.relative;
                                      return (
                                        <button
                                          key={comp.id || idx}
                                          onClick={() => {
                                            setNavigationHistory((prev) => [
                                              ...prev,
                                              {
                                                type: "npc",
                                                id: selectedNpcId!,
                                              },
                                            ]);
                                            if (relItem.type === "npc") {
                                              setSelectedCompanionId(null);
                                              setSelectedNpcId(comp.id);
                                            } else {
                                              setSelectedNpcId(null);
                                              setSelectedCompanionId(comp.id);
                                            }
                                          }}
                                          className="flex flex-col items-center text-center group shrink-0 w-full overflow-hidden hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                                        >
                                          <div className="w-full aspect-[3/4] rounded-xl border border-yellow-600/30 overflow-hidden mb-1.5 bg-black/40 relative shadow-lg">
                                            {comp.portrait ? (
                                              <img
                                                referrerPolicy="no-referrer"
                                                src={comp.portrait}
                                                className="w-full h-full object-cover pointer-events-none"
                                                style={{
                                                  objectPosition: `${comp.posX || 50}% ${comp.posY || 50}%`,
                                                  transform: `scale(${comp.zoom || 1})`,
                                                }}
                                              />
                                            ) : (
                                              <div className="w-full h-full flex items-center justify-center text-white/5">
                                                <User size={32} />
                                              </div>
                                            )}
                                          </div>
                                          <div className="flex flex-col items-center justify-center w-full min-h-0">
                                            <div className="text-white font-cinzel text-[11px] sm:text-[13px] font-bold whitespace-normal break-words overflow-hidden max-h-[34px] w-full uppercase tracking-wider leading-tight flex items-center justify-center gap-0.5">
                                              <span className="truncate">
                                                {comp.charName || "Senza Nome"}
                                              </span>
                                              {comp.gender && (
                                                <span
                                                  className={`text-[10px] shrink-0 ${GENDER_SYMBOLS[comp.gender]?.color || ""}`}
                                                >
                                                  {
                                                    GENDER_SYMBOLS[comp.gender]
                                                      ?.symbol
                                                  }
                                                </span>
                                              )}
                                            </div>
                                            {comp.heritage ? (
                                              <div className="text-white/60 font-cinzel text-[9px] sm:text-[10px] font-medium whitespace-normal break-words overflow-hidden max-h-[16px] w-full uppercase tracking-wider leading-tight mt-0.5">
                                                {comp.heritage}
                                              </div>
                                            ) : (
                                              <div className="text-white/20 font-cinzel text-[9px] sm:text-[10px] font-medium w-full uppercase tracking-wider leading-tight mt-0.5 select-none opacity-0">
                                                -
                                              </div>
                                            )}
                                          </div>
                                          <div className="text-yellow-600 font-sans text-[10px] sm:text-[11px] truncate w-full uppercase tracking-widest font-medium mt-1">
                                            {relItem.relation || "Parente"}
                                          </div>
                                        </button>
                                      );
                                    },
                                  );
                                })()}
                              </motion.div>
                            </AnimatePresence>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Old Save Button Spot for NPC */}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {tagSuggestion && tagSuggestion.rect && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="fixed z-[9999] bg-slate-900 border border-yellow-600/30 rounded-xl shadow-2xl p-2 min-w-[200px]"
              style={{
                top: Math.min(
                  tagSuggestion.rect.bottom + 5,
                  typeof window !== "undefined" ? window.innerHeight - 250 : 0,
                ),
                left: Math.max(10, tagSuggestion.rect.left),
                maxWidth: "calc(100vw - 20px)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center px-2 py-1 border-b border-white/10 mb-2">
                <span className="text-xs font-bold text-yellow-600/70 uppercase">
                  {tagSuggestion.type === "npc" ? "Compagni & NPC" : "Diari"}
                </span>
                <button
                  onClick={() => setTagSuggestion(null)}
                  className="text-white/40 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto">
                {(() => {
                  const q = tagSuggestion.query.toLowerCase();
                  const items =
                    tagSuggestion.type === "npc"
                      ? (char.npcs || [])
                          .map(
                            (n: any) =>
                              `${n.charName || "Senza Nome"}${n.heritage ? ` ${n.heritage}` : ""}`,
                          )
                          .concat(
                            (char.companions || []).map(
                              (c: any) =>
                                `${c.charName || "Senza Nome"}${c.heritage ? ` ${c.heritage}` : ""}`,
                            ),
                          )
                          .filter((name: string) =>
                            name.toLowerCase().includes(q),
                          )
                      : (char.sessions || [])
                          .map((s: any) => s.title || "Nuovo Diario")
                          .filter((title: string) =>
                            title.toLowerCase().includes(q),
                          );
                  const uniqueItems = Array.from(new Set(items));
                  if (uniqueItems.length === 0) {
                    return (
                      <button
                        className="w-full text-left px-2 py-2 text-xs text-white/50 italic hover:bg-yellow-600/20 cursor-pointer"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          tagSuggestion.onSelect(tagSuggestion.query);
                        }}
                      >
                        Nuovo {tagSuggestion.type === "npc" ? "NPC" : "Diario"}:{" "}
                        {tagSuggestion.query || "digita nome..."}
                      </button>
                    );
                  }
                  return uniqueItems.map((item, i) => (
                    <button
                      key={i}
                      className="w-full text-left px-2 py-1.5 hover:bg-yellow-600/20 text-white rounded cursor-pointer truncate"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        tagSuggestion.onSelect(item as string);
                      }}
                    >
                      {item as string}
                    </button>
                  ));
                })()}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {levelModalState && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#111111] border border-white/10 p-6 rounded-2xl w-full max-w-sm flex flex-col relative shadow-2xl"
              >
                <button
                  onClick={() => setLevelModalState(null)}
                  className="absolute top-4 right-4 text-white/40 hover:text-white"
                >
                  <X size={20} />
                </button>
                <h2 className="text-lg font-cinzel font-bold text-white mb-2 text-center uppercase">
                  {levelModalState === "up" ? "Sali di Livello" : "Scendi di Livello"}
                </h2>
                <p className="text-xs text-white/50 text-center mb-6">
                  {levelModalState === "up" ? "Scegli quale classe far salire di livello:" : "Scegli da quale classe togliere un livello:"}
                </p>

                <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto hide-scrollbar">
                  {char.classes?.map((cls: any, i: number) => {
                    if (levelModalState === "down" && (cls.level || 1) <= 1 && char.classes.length === 1 && char.level === 1) return null;
                    return (
                      <button
                        key={`lvl-${i}`}
                        onClick={() => {
                          const newClasses = [...(char.classes || [])];
                          
                          if (levelModalState === "up") {
                            newClasses[i].level = (newClasses[i].level || 1) + 1;
                          } else {
                            newClasses[i].level = (newClasses[i].level || 1) - 1;
                            if (newClasses[i].level <= 0) {
                              newClasses.splice(i, 1);
                            }
                          }
                          
                          if (newClasses.length === 0) {
                            newClasses.push({ name: DND_CLASSES[0], subclass: DND_SUBCLASSES_MAP[DND_CLASSES[0]][0], level: 1 });
                          }
                          
                          const actualNewLevel = newClasses.reduce((acc, c) => acc + (c.level || 1), 0);
                          update("classes", newClasses);
                          update("level", Math.max(1, actualNewLevel));
                          setLevelModalState(null);
                        }}
                        className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <span className="text-sm font-bold text-white">{cls.name}</span>
                        <span className="text-xs font-mono text-yellow-600">Liv. {cls.level || 1}</span>
                      </button>
                    )
                  })}

                  {levelModalState === "up" && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <h3 className="text-xs font-bold text-white/70 mb-3 uppercase tracking-wider text-center">Biclasse (Nuova Classe)</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {DND_CLASSES.filter((c: string) => !char.classes?.some((cc: any) => cc.name === c)).map((c: string) => (
                          <button
                            key={`new-${c}`}
                            onClick={() => {
                              const newClasses = [...(char.classes || [])];
                              newClasses.push({
                                name: c,
                                subclass: DND_SUBCLASSES_MAP[c]?.[0] || "Generico",
                                level: 1,
                              });
                              const actualNewLevel = newClasses.reduce((acc, c) => acc + (c.level || 1), 0);
                              update("classes", newClasses);
                              update("level", actualNewLevel);
                              setLevelModalState(null);
                            }}
                            className="p-2 text-[10px] font-bold text-white/80 border border-white/5 bg-black/40 rounded-lg hover:bg-yellow-600/20 hover:text-yellow-500 hover:border-yellow-600/30 transition-all text-left truncate"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>


        <AnimatePresence>
          {showManifestareEcoBlockedModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-[#0f0f0f] border border-red-500/30 rounded-2xl p-6 w-full max-w-sm flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0" />
                <div className="w-16 h-16 rounded-full bg-red-900/20 border border-red-500/30 flex items-center justify-center mb-4">
                  <X size={32} className="text-red-500" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white uppercase tracking-wider mb-2">Azione Non Consentita</h3>
                <p className="text-white/60 text-sm mb-6 leading-relaxed">
                  Non puoi attivare <span className="text-yellow-600 font-bold uppercase text-[10px] tracking-widest">Manifestare Eco</span> finché <span className="text-yellow-600 font-bold uppercase text-[10px] tracking-widest">Evoca esercito d'ombra</span> è attivo.
                </p>
                <button
                  onClick={() => setShowManifestareEcoBlockedModal(false)}
                  className="w-full py-3 bg-red-900/20 hover:bg-red-800/30 text-white font-cinzel font-bold uppercase tracking-widest text-sm border border-red-500/30 rounded-xl transition-all"
                >
                  Chiudi
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <FullScreenModal
          card={selectedCarouselCard}
          feature={selectedCarouselFeature}
          onClose={() => {
            setSelectedCarouselCard(null);
            setSelectedCarouselFeature(null);
          }}
        />
      </div>
    </>
  );
};

const EchoAttackModal = ({ isOpen, onClose, title, subtitle, selectedEchoIndex, char, setChar, onAttack, onDamage }: any) => {
  const [mode, setMode] = useState<"menu" | "roll" | "result">("menu");
  const [isRolling, setIsRolling] = useState(false);
  const [animDice, setAnimDice] = useState({ d4: 1 });
  const [rollResult, setRollResult] = useState<number | "main" | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode("menu");
      setRollResult(null);
      setIsRolling(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrivilegioClick = () => {
    if (setChar && selectedEchoIndex !== null) {
      setChar((p: any) => {
        const newBoxes = [...(p.customWeaponsBoxes || [])];
        if (!newBoxes[selectedEchoIndex]) {
          newBoxes[selectedEchoIndex] = { title: "", value: "", used: false, dead: false, counter: 1 };
        }
        newBoxes[selectedEchoIndex] = { ...newBoxes[selectedEchoIndex], counter: 0 };
        return { ...p, customWeaponsBoxes: newBoxes };
      });
    }
    setMode("roll");
  };

  const handleRoll = () => {
    setIsRolling(true);
    let count = 0;
    const interval = setInterval(() => {
      setAnimDice({ d4: Math.floor(Math.random() * 4) + 1 });
      count++;
      if (count > 10) {
        clearInterval(interval);
        const finalRoll = Math.floor(Math.random() * 4) + 1;
        setAnimDice({ d4: finalRoll });
        setRollResult(finalRoll);
        setIsRolling(false);
        setMode("result");
      }
    }, 50);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-[#0a0a0a] border-2 border-yellow-600/50 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-cinzel text-center mb-6 tracking-wide">
          <span className="block text-xl font-bold text-white uppercase">{title}</span>
          <span className="block text-xs sm:text-sm font-bold text-yellow-600 uppercase tracking-wider mt-1.5">{subtitle}</span>
        </h2>

        <div className="w-full flex flex-col gap-3">
          {mode === "menu" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={onAttack} className="py-1.5 xs:py-2 sm:py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] xs:text-[10px] sm:text-[11px] font-cinzel font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95 shadow-sm">Attacco</button>
                <button onClick={onDamage} className="py-1.5 xs:py-2 sm:py-2.5 bg-red-900/20 hover:bg-red-800/30 text-white border border-red-500/20 rounded-lg font-cinzel font-bold uppercase tracking-widest text-[9px] xs:text-[10px] sm:text-[11px] transition-all active:scale-95 shadow-sm">Danni</button>
              </div>
              <button 
                onClick={handlePrivilegioClick}
                disabled={char?.customWeaponsBoxes?.[selectedEchoIndex]?.counter === 0}
                className={`w-full py-2 bg-yellow-600/20 text-yellow-500 border border-yellow-600/50 rounded font-bold uppercase tracking-widest text-[10px] ${char?.customWeaponsBoxes?.[selectedEchoIndex]?.counter === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-yellow-600/30'}`}
              >
                {selectedEchoIndex === "main" ? "Privilegio dell'Eco" : "Privilegio d'Ombra"}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">
                    D4
                  </span>
                  <div className="w-20 h-20 flex items-center justify-center font-cinzel text-5xl font-bold bg-white text-black rounded-2xl shadow-xl border-2 border-yellow-600/50">
                    {animDice.d4}
                  </div>
                </div>
              </div>
              {mode === "roll" ? (
                <button
                  onClick={handleRoll}
                  disabled={isRolling}
                  className="w-full py-3 bg-red-900/40 hover:bg-red-800/50 text-white border border-red-500/30 rounded-xl font-cinzel font-bold uppercase tracking-widest text-xs sm:text-sm transition-all active:scale-95 shadow-lg shadow-red-900/20 disabled:opacity-50"
                >
                  {isRolling ? "Lancio in corso..." : "Lancia Dadi"}
                </button>
              ) : (
                <div className="w-full text-center">
                  <div className="text-sm text-white/70 uppercase tracking-widest mb-1">Risultato</div>
                  <div className="text-4xl font-bold text-white">{rollResult}</div>
                </div>
              )}
            </div>
          )}

          <button
            onClick={onClose}
            className="mt-4 text-white/20 hover:text-white transition-colors text-[9px] uppercase tracking-widest font-black w-full text-center"
          >
            {mode === "menu" ? "Chiudi Finestra" : "Torna alla Scheda"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default CharacterSheetView;
