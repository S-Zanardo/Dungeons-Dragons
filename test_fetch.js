const char = { classes: [{ name: "Barbaro", subclass: "Cammino del Combattente Totemico", level: 3 }] };
const subclassFetchPromises = [];
const subclassInfos = [];
(char.classes || []).forEach((c) => {
  if (c.name === "Barbaro" && c.subclass) {
     const url = `https://raw.githubusercontent.com/S-Zanardo/D-D/main/Cammino_Barbaro/${encodeURIComponent(c.subclass)}`;
     subclassFetchPromises.push(fetch(url).catch(() => null));
     subclassInfos.push({ className: c.name, subclass: c.subclass, index: subclassFetchPromises.length - 1 });
  }
});

Promise.all(subclassFetchPromises).then(async (responses) => {
  const classJsons = {};
  for (let i = 0; i < responses.length; i++) {
    const res = responses[i];
    if (res && res.ok) {
      const subJson = await res.json().catch(() => null);
      if (subJson) {
        const info = subclassInfos[i];
        if (!classJsons[info.className]) classJsons[info.className] = {};
        if (!classJsons[info.className].archetipi) classJsons[info.className].archetipi = [];
        classJsons[info.className].archetipi.push(subJson);
      }
    } else {
        console.log("NOT OK OR NULL", res ? res.status : "null");
    }
  }
  console.log(JSON.stringify(classJsons, null, 2));
});
