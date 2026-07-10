const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr = `            </div>
          );
        })}
      </div>
    </div>
  );
};`;

const replaceStr = `            </div>
          );
        })}
          </div>
        )}
      </div>
    </div>
  );
};`;

file = file.replace(targetStr, replaceStr);
fs.writeFileSync('components/CharacterSheetView.tsx', file, 'utf8');
