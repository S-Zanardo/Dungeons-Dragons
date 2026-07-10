import React from "react";
import { CardData } from "../types";

interface EquipmentDetailCardProps {
  item: CardData;
  isSelected: boolean;
  onSelect: () => void;
  isDisabled?: boolean;
  proficiency?: number;
}

const EquipmentDetailCard: React.FC<EquipmentDetailCardProps> = ({
  item,
  isSelected,
  onSelect,
  isDisabled,
  proficiency = 1,
}) => {
  const stats = item.equipmentStats || {};

  const isWeapon = item.type?.includes("Armi") || item.category?.includes("Weapon") || !!item.raw?.combat_logic;
  const isArmor = item.type?.includes("Armature") || item.category?.includes("Armor");

  const isMagic = stats.damageType === "Magic";
  const isTwoHanded = (stats.hands || 1) >= 2;

  let damageString = stats.damageString || "-";
  if (damageString !== "-") {
    const match = damageString.match(
      /(?:(\d+)\s*)?([dD]\d+)(?:\s*\+\s*(\d+))?/,
    );
    if (match) {
      let baseCount = match[1] ? parseInt(match[1]) : 1;
      baseCount = baseCount > 0 ? baseCount * proficiency : proficiency;
      damageString = `${baseCount}${match[2]}${match[3] ? `+${match[3]}` : ""}`;
    }
  }

  // Extract raw JSON combat_logic
  const combatLogic = item?.raw?.combat_logic || item?.combat_logic;
  const rawData = item?.raw || {};

  const displayWeaponName = combatLogic?.name || item.name;
  const wType = combatLogic?.type || rawData.type || item.category || (isArmor ? "Armatura" : "Arma");
  const wRarity = combatLogic?.rarity || rawData.rarity || "Comune";
  const wWeight = combatLogic?.weight_kg !== undefined ? combatLogic.weight_kg : (rawData.weight_kg !== undefined ? rawData.weight_kg : (rawData.weight !== undefined ? rawData.weight : "1.5"));
  const wCost = combatLogic?.cost || rawData.cost || item.cost || "15 mo";
  const metadataRow = `${wType} ${wRarity} ; Peso: ${wWeight} kg ; Costo: ${wCost}`;

  // Portata selection
  const thrownOptions = combatLogic?.thrown_options || rawData?.thrown_options;
  let displayRange = stats.range || "Mischia";
  if (thrownOptions) {
    const rangeVal = thrownOptions.range_normal_long || "6/18";
    displayRange = `Mischia / Lancio: (${rangeVal})`;
  } else if (combatLogic?.range) {
    displayRange = combatLogic.range;
  }

  // Tratto selection (Forza / Destrezza slide indicator)
  const hasFinesse = !!(combatLogic?.finesse_options || rawData?.finesse_options);
  const displayTrait = hasFinesse ? "Forza / Destrezza" : (stats.primaryTrait?.replace(/\s*\+?\s*0\s*$/, "") || "-");

  // Selection styles
  const containerClasses = isSelected
    ? "bg-[#141414] border-yellow-600 shadow-[0_0_20px_rgba(202,138,4,0.3)] z-10 scale-[1.01]"
    : "bg-white/[0.03] border-white/10 hover:border-white/30 hover:bg-white/5 shadow-sm";

  return (
    <button
      onClick={isDisabled ? undefined : onSelect}
      className={`w-full text-left rounded-xl border transition-all duration-300 relative overflow-hidden group p-4 ${containerClasses} ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-1">
        <div className="flex flex-col">
          <span className="text-lg font-cinzel font-bold text-white uppercase tracking-tight leading-tight text-left">
            {displayWeaponName}
          </span>
          {(isWeapon || isArmor) && (
            <span className="text-[10px] text-white/50 block font-sans tracking-wide mt-1 text-left">
              {metadataRow}
            </span>
          )}
        </div>
        {isTwoHanded && (
          <span className="text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 border border-red-500/30 text-red-400 rounded bg-red-500/5 shrink-0 ml-2">
            2 MANI
          </span>
        )}
      </div>

      {/* Stats Row */}
      <div className="flex items-stretch justify-between bg-white/5 rounded-lg px-3 py-2 my-3 border border-white/5">
        {isWeapon ? (
          <>
            <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
              <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                Danno
              </span>
              <span className="text-[10px] font-bold text-red-400 uppercase text-center w-full block">
                {combatLogic?.damage_dice || damageString}
              </span>
            </div>
            <div className="w-[1px] h-auto bg-white/10 self-stretch my-1" />
            <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
              <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                Tipo
              </span>
              <span className="text-[10px] font-bold text-gray-300 uppercase text-center w-full block">
                {combatLogic?.damage_type || (isMagic ? "MAGICO" : "FISICO")}
              </span>
            </div>
            <div className="w-[1px] h-auto bg-white/10 self-stretch my-1" />
            <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
              <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                Portata
              </span>
              <span className="text-[10px] font-bold text-gray-300 uppercase text-center w-full block">
                {displayRange}
              </span>
            </div>
            <div className="w-[1px] h-auto bg-white/10 self-stretch my-1" />
            <div className="flex flex-col items-center justify-center flex-1 min-w-0 text-center">
              <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                Tratto
              </span>
              <span className="text-[10px] font-bold text-gray-300 uppercase text-center w-full block break-words">
                {displayTrait}
              </span>
            </div>
          </>
        ) : isArmor ? (
          <>
            <div className="flex flex-col items-center flex-1">
              <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                Soglie
              </span>
              <span className="text-[10px] font-bold text-blue-400 uppercase">
                {stats.thresholdString || "-"}
              </span>
            </div>
            <div className="w-[1px] h-4 bg-white/10" />
            <div className="flex flex-col items-center flex-1">
              <span className="text-[7px] font-black text-yellow-600 uppercase tracking-widest">
                Slot
              </span>
              <span className="text-[10px] font-bold text-gray-300 uppercase">
                {stats.armorScore || "-"}
              </span>
            </div>
          </>
        ) : (
          <div className="text-[10px] text-gray-500 italic w-full text-center">
            Nessuna statistica
          </div>
        )}
      </div>

      {/* Feature Section */}
      {stats.featureName && (
        <div className="mt-2 pt-3 border-t border-white/5 text-left">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-yellow-600 uppercase tracking-widest">
              {stats.featureName}
            </span>
            <p className="text-[11px] text-gray-400 italic leading-relaxed font-sans opacity-80">
              {stats.featureDescription}
            </p>
          </div>
        </div>
      )}

      {/* Decorative Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
    </button>
  );
};

export default EquipmentDetailCard;
