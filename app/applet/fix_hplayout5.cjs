const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

const regex = /<div className="grid grid-cols-3 auto-rows-fr gap-3 w-full shrink-0">[\s\S]*?<div className="col-span-3 bg-\[#0a0a0a\] border border-white\/5 rounded-2xl flex flex-col p-2\.5 sm:p-3 gap-1\.5 sm:gap-2 relative overflow-hidden justify-between">/m;

const newHTML = `<div className="flex gap-3 w-full shrink-0">
                    <div className="flex-1 aspect-square bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-center"></div>
                    <div className="flex-1 aspect-square bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-center"></div>
                    <div className="flex-1 aspect-square bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-center"></div>
                  </div>
                  <div 
                    className="w-full shrink-0 bg-[#0a0a0a] border border-white/5 rounded-2xl flex flex-col p-2.5 sm:p-3 gap-1.5 sm:gap-2 relative overflow-hidden justify-between"
                    style={{ height: "calc((100cqw - 24px) / 3)" }}>`;

if (code.match(regex)) {
    code = code.replace(regex, newHTML);
    code = code.replace(/<div className="flex flex-col gap-3 h-\[50vh\] md:h-full w-full min-h-0 content-start">/m, `<div className="flex flex-col gap-3 h-[50vh] md:h-full w-full min-h-0 @container content-start">`);
    
    // In the old grid code, HP box and 3 squares were all children of grid container.
    // So there is one </div> at the end of the grid container that shouldn't be there anymore because we removed the grid container mapping!
    // Let's replace the ending to remove one </div>
    const endRegex = /                          Danni\n                        <\/button>\n                      <\/div>\n                    <\/div>\n                  <\/div>\n                <\/div>\n                \{\/\* COLONNA DESTRA/m;
    const endNew = `                          Danni\n                        </button>\n                      </div>\n                  </div>\n                </div>\n                {/* COLONNA DESTRA`;
    code = code.replace(endRegex, endNew);
}
fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log("Done");
