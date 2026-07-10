const fs = require('fs');
let file = fs.readFileSync('components/CharacterSheetView.tsx', 'utf8');

const targetStr2 = `                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dadi Vita */}`;

// Let's first search to see if this exactly matches or I should just grep for `</div>` and `{/* Dadi Vita */}`.

console.log(file.includes(targetStr2));
