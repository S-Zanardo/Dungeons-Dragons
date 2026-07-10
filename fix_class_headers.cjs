const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `{filteredClassPrivilegesList.map((group) => {
                            const { className, level, privileges } = group;
                            const filterId = \`classe_\${className.toLowerCase()}\`;
                            if (!isFilterActive(filterId)) return null;
                            if (privileges.length === 0) return null;

                            return (
                              <div
                                key={\`lvl-group-\${className}-\${level}\`}
                                className="flex flex-col gap-2"
                              >
                                <div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">
                                  Privilegi di Classe: {className} Livello {level}
                                </div>`;

const replacement = `{(() => {
                            let lastClassName = "";
                            return filteredClassPrivilegesList.map((group) => {
                              const { className, level, privileges } = group;
                              const filterId = \`classe_\${className.toLowerCase()}\`;
                              if (!isFilterActive(filterId)) return null;
                              if (privileges.length === 0) return null;

                              const isFirstOfClass = lastClassName !== className;
                              lastClassName = className;

                              return (
                                <React.Fragment key={\`lvl-group-\${className}-\${level}\`}>
                                  {isFirstOfClass && (
                                    <div className="flex items-center justify-between w-full shrink-0 border-b border-white/5 pb-1.5 mt-2 mb-1">
                                      <span className="text-[10px] sm:text-xs font-black font-cinzel text-yellow-600 uppercase tracking-widest">
                                        {className}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex flex-col gap-2">
                                    <div className="text-[9px] uppercase tracking-wider text-yellow-600/70 font-black font-sans border-b border-white/5 pb-1 select-none">
                                      Privilegi di Classe: {className} Livello {level}
                                    </div>`;

file = file.replace(target, replacement);

fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
