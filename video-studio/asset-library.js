/* BooterSpace Self-Growing Asset Library
 * Client-side procedural asset registry. Generated descriptors are stored per browser.
 * No image API, external API key, or remote code execution is used.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "booterspace:self-growing-assets:v1";
  const BUILTIN_OBJECTS = new Set([
    "computer", "mouse", "wire", "cable", "camera", "chip", "lightning",
    "arrow", "chartup", "eye", "sun", "like", "bell", "check"
  ]);
  const memory = { characters: {}, objects: {} };

  function slug(value) {
    return String(value || "").trim().toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || "unnamed";
  }
  function load() {
    try {
      const saved = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || "{}");
      memory.characters = saved.characters && typeof saved.characters === "object" ? saved.characters : {};
      memory.objects = saved.objects && typeof saved.objects === "object" ? saved.objects : {};
    } catch (_) { /* Storage may be disabled; in-memory generation still works. */ }
  }
  function save() {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory)); return true; }
    catch (_) { return false; }
  }
  function categoryFor(name) {
    const n = String(name || "").toLowerCase();
    if (/tree|plant|flower|leaf|crop|grass|पेड़|पौधा|फूल|फसल/.test(n)) return "plant";
    if (/car|truck|bus|tractor|bike|bicycle|รถ|गाड़ी|ट्रैक्टर/.test(n)) return "vehicle";
    if (/house|home|building|hospital|school|bank|shop|घर|अस्पताल|स्कूल|बैंक/.test(n)) return "building";
    if (/dog|cat|cow|horse|bird|fish|animal|कुत्ता|बिल्ली|गाय|घोड़ा|पक्षी|मछली/.test(n)) return "animal";
    if (/apple|banana|potato|tomato|bread|food|fruit|vegetable|सेब|केला|आलू|टमाटर|रोटी/.test(n)) return "food";
    if (/table|chair|bed|sofa|desk|कुर्सी|मेज|बिस्तर/.test(n)) return "furniture";
    if (/phone|mobile|laptop|tablet|tv|screen|device|फोन|मोबाइल|लैपटॉप/.test(n)) return "device";
    if (/hammer|axe|shovel|spade|tool|हथौड़ा|कुल्हाड़ी|फावड़ा/.test(n)) return "tool";
    if (/river|water|lake|sea|नदी|पानी|झील|समुद्र/.test(n)) return "nature";
    return "generic";
  }
  function register(target, name, details) {
    const id = slug(name);
    if (!target[id]) {
      target[id] = Object.assign({
        id, name: String(name || id), category: categoryFor(name),
        generated: true, createdAt: new Date().toISOString(),
        renderer: "procedural-template-v1"
      }, details || {});
      return true;
    }
    return false;
  }
  function scan(project) {
    const added = { characters: [], objects: [] };
    const cast = project && project.cast && typeof project.cast === "object" ? project.cast : {};
    Object.keys(cast).forEach(key => {
      const def = cast[key] || {};
      if (register(memory.characters, key, {
        role: def.role || def.type || "person",
        appearance: {
          age: def.age || "adult", build: def.build || "average",
          skin: def.skin || "default", outfit: def.outfit || def.color || "default"
        }
      })) added.characters.push(key);
    });
    (Array.isArray(project && project.scenes) ? project.scenes : []).forEach(scene => {
      const people = Array.isArray(scene.people) ? scene.people : (scene.person ? [scene.person] : []);
      people.forEach(person => {
        const key = typeof person === "string" ? person : person && (person.who || person.actor || person.name || person.id);
        if (!key) return;
        const def = typeof person === "object" ? person : {};
        const castDef = cast[key] || {};
        if (register(memory.characters, key, {
          role: def.role || def.type || castDef.role || castDef.type || "person",
          appearance: {
            age: def.age || castDef.age || "adult",
            build: def.build || castDef.build || "average",
            skin: def.skin || castDef.skin || "default",
            outfit: def.outfit || def.color || castDef.outfit || castDef.color || "default"
          }
        })) added.characters.push(key);
      });
      (Array.isArray(scene.items) ? scene.items : []).forEach(item => {
        const name = typeof item === "string" ? item : item && (item.obj || item.name || item.type);
        if (!name) return;
        const id = slug(name);
        if (!BUILTIN_OBJECTS.has(id) && register(memory.objects, name)) added.objects.push(name);
      });
    });
    const persisted = save();
    return {
      added, persisted,
      totals: { characters: Object.keys(memory.characters).length, objects: Object.keys(memory.objects).length }
    };
  }
  function drawFallback(ctx, name, r, elapsed) {
    const category = categoryFor(name);
    const palette = {
      plant: ["#65a30d", "#854d0e"], vehicle: ["#0ea5e9", "#334155"],
      building: ["#f59e0b", "#64748b"], animal: ["#d6a16c", "#78350f"],
      food: ["#f97316", "#a16207"], furniture: ["#a16207", "#713f12"],
      device: ["#64748b", "#1e293b"], tool: ["#94a3b8", "#78350f"],
      nature: ["#38bdf8", "#0f766e"], generic: ["#818cf8", "#3730a3"]
    }[category] || ["#818cf8", "#3730a3"];
    const main = palette[0], dark = palette[1];
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (category === "plant") {
      ctx.fillStyle = dark; ctx.fillRect(-r*.07, -r*.05, r*.14, r*.72);
      for (let i=0;i<5;i++) {
        const a = i*Math.PI*2/5 + elapsed*.08;
        ctx.fillStyle = i%2 ? "#84cc16" : main;
        ctx.beginPath(); ctx.ellipse(Math.cos(a)*r*.28, -r*.28+Math.sin(a)*r*.25, r*.19, r*.34, a, 0, Math.PI*2); ctx.fill();
      }
    } else if (category === "vehicle") {
      ctx.fillStyle = main; ctx.beginPath(); ctx.roundRect(-r*.72,-r*.28,r*1.44,r*.55,r*.13); ctx.fill();
      ctx.fillStyle = "#bae6fd"; ctx.beginPath(); ctx.roundRect(-r*.32,-r*.53,r*.65,r*.35,r*.08); ctx.fill();
      ctx.fillStyle = "#1e293b"; [-.43,.43].forEach(x=>{ctx.beginPath();ctx.arc(x*r,r*.29,r*.17,0,Math.PI*2);ctx.fill();});
    } else if (category === "building") {
      ctx.fillStyle = main; ctx.fillRect(-r*.58,-r*.22,r*1.16,r*.86);
      ctx.fillStyle = dark; ctx.beginPath();ctx.moveTo(-r*.72,-r*.2);ctx.lineTo(0,-r*.78);ctx.lineTo(r*.72,-r*.2);ctx.closePath();ctx.fill();
      ctx.fillStyle = "#fef3c7";ctx.fillRect(-r*.13,r*.18,r*.26,r*.46);
      ctx.fillRect(-r*.43,-r*.05,r*.2,r*.2);ctx.fillRect(r*.23,-r*.05,r*.2,r*.2);
    } else if (category === "animal") {
      ctx.fillStyle=main;ctx.beginPath();ctx.ellipse(0,r*.05,r*.53,r*.34,0,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(r*.38,-r*.28,r*.27,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.moveTo(r*.2,-r*.44);ctx.lineTo(r*.12,-r*.76);ctx.lineTo(r*.38,-r*.55);ctx.fill();
      ctx.beginPath();ctx.moveTo(r*.48,-r*.48);ctx.lineTo(r*.68,-r*.72);ctx.lineTo(r*.67,-r*.36);ctx.fill();
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(r*.47,-r*.32,r*.055,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#111827";ctx.beginPath();ctx.arc(r*.49,-r*.32,r*.025,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=dark;ctx.lineWidth=Math.max(2,r*.07);[-.3,.05].forEach(x=>{ctx.beginPath();ctx.moveTo(x*r,r*.25);ctx.lineTo(x*r,r*.62);ctx.stroke();});
    } else if (category === "food") {
      ctx.fillStyle=main;ctx.beginPath();ctx.ellipse(0,0,r*.56,r*.43,-.2,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#fef3c7";ctx.beginPath();ctx.ellipse(-r*.12,-r*.12,r*.17,r*.1,-.2,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=dark;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-r*.4);ctx.quadraticCurveTo(r*.15,-r*.65,r*.32,-r*.58);ctx.stroke();
    } else if (category === "furniture") {
      ctx.fillStyle=main;ctx.fillRect(-r*.5,-r*.25,r,r*.16);ctx.fillRect(-r*.42,-r*.09,r*.13,r*.68);ctx.fillRect(r*.29,-r*.09,r*.13,r*.68);
      ctx.fillRect(-r*.5,-r*.56,r*.16,r*.34);
    } else if (category === "device") {
      ctx.fillStyle=dark;ctx.beginPath();ctx.roundRect(-r*.42,-r*.7,r*.84,r*1.4,r*.14);ctx.fill();
      ctx.fillStyle="#7dd3fc";ctx.beginPath();ctx.roundRect(-r*.34,-r*.58,r*.68,r*1.12,r*.08);ctx.fill();
      ctx.fillStyle=main;ctx.beginPath();ctx.arc(0,r*.62,r*.045,0,Math.PI*2);ctx.fill();
    } else if (category === "tool") {
      ctx.strokeStyle=dark;ctx.lineWidth=r*.13;ctx.beginPath();ctx.moveTo(-r*.08,r*.62);ctx.lineTo(r*.08,-r*.42);ctx.stroke();
      ctx.fillStyle=main;ctx.beginPath();ctx.roundRect(-r*.42,-r*.62,r*.78,r*.2,r*.08);ctx.fill();
    } else if (category === "nature") {
      ctx.fillStyle=main;ctx.beginPath();ctx.moveTo(-r*.72,-r*.1);ctx.quadraticCurveTo(-r*.2,-r*.48,r*.05,-r*.05);ctx.quadraticCurveTo(r*.5,r*.35,r*.72,-r*.1);ctx.quadraticCurveTo(r*.2,r*.52,-r*.72,-r*.1);ctx.fill();
      ctx.strokeStyle="#bae6fd";ctx.lineWidth=r*.06;ctx.beginPath();ctx.moveTo(-r*.5,r*.12);ctx.quadraticCurveTo(0,-r*.02,r*.5,r*.12);ctx.stroke();
    } else {
      ctx.fillStyle=main;ctx.beginPath();ctx.roundRect(-r*.48,-r*.48,r*.96,r*.96,r*.2);ctx.fill();
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(0,0,r*.12,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function completionMessage(report) {
    if (!report) {
      return "You can try again if you are not satisfied with the characters and objects. We have added characters and objects according to your script.";
    }
    const c = report.added.characters.length, o = report.added.objects.length;
    const saved = report.persisted ? "Your asset records are saved in this browser's local library." : "Your asset records are available for this session only.";
    return "You can try again if you are not satisfied with the characters and objects. We have added characters and objects according to your script (" +
      c + " character(s), " + o + " object(s)). " + saved;
  }
  load();
  global.BooterAssetLibrary = Object.freeze({ scan, drawFallback, completionMessage, getAssets: () => JSON.parse(JSON.stringify(memory)) });
})(window);
