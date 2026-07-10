const fs = require('fs');
let code = fs.readFileSync('./components/CharacterSheetView.tsx', 'utf-8');

const target1 = `className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                      isEditMode
                        ? item.type === "salvezza"
                          ? "text-yellow-600/30"
                          : "text-white/20"
                        : item.type === "salvezza"
                          ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                          : "text-white/80 group-hover:text-white"
                    }\`}`;

const newTarget1 = `className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                      item.type === "salvezza"
                        ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                        : "text-white/80 group-hover:text-white"
                    }\`}`;

const target2 = `className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                    isEditMode
                      ? item.type === "salvezza"
                        ? "text-yellow-600/30"
                        : "text-white/20"
                      : item.type === "salvezza"
                        ? "text-yellow-600 group-hover:text-yellow-500"
                        : "text-white/60 group-hover:text-white"
                  }\`}`;

const newTarget2 = `className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                    item.type === "salvezza"
                      ? "text-yellow-600 group-hover:text-yellow-500"
                      : "text-white/60 group-hover:text-white"
                  }\`}`;

const target3 = `className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                                  isEditMode
                                    ? item.type === "salvezza"
                                      ? "text-yellow-600/30"
                                      : "text-white/20"
                                    : item.type === "salvezza"
                                      ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                                      : "text-white/80 group-hover:text-white"
                                }\`}`;

const newTarget3 = `className={\`truncate group-hover:translate-x-0.5 transition-transform duration-200 font-medium tracking-wide \${
                                  item.type === "salvezza"
                                    ? "text-yellow-600 group-hover:text-yellow-500 font-semibold"
                                    : "text-white/80 group-hover:text-white"
                                }\`}`;

const target4 = `className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                                isEditMode
                                  ? item.type === "salvezza"
                                    ? "text-yellow-600/30"
                                    : "text-white/20"
                                  : item.type === "salvezza"
                                    ? "text-yellow-600 group-hover:text-yellow-500"
                                    : "text-white/60 group-hover:text-white"
                              }\`}`;

const newTarget4 = `className={\`font-cinzel font-bold shrink-0 ml-1 group-hover:scale-105 transition-transform \${
                                item.type === "salvezza"
                                  ? "text-yellow-600 group-hover:text-yellow-500"
                                  : "text-white/60 group-hover:text-white"
                              }\`}`;

code = code.replace(target1, newTarget1);
code = code.replace(target2, newTarget2);
code = code.replace(target3, newTarget3);
code = code.replace(target4, newTarget4);

fs.writeFileSync('./components/CharacterSheetView.tsx', code);
console.log('Fixed text colors!');
