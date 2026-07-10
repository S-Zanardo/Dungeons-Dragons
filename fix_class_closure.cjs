const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const target = `                                  </div>
                                </div>
                              );
                            })}`;

const replacement = `                                  </div>
                                </div>
                                </React.Fragment>
                              );
                            });
                          })()}`;

file = file.replace(target, replacement);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
