/* BooterSpace Local Personal Asset Library
 * IndexedDB persistence, legacy migration, safe JSON-only assets, ZIP backup/restore.
 * No generated JavaScript is evaluated. All records remain in this browser profile.
 */
(function (global) {
  "use strict";
  const DB_NAME = "booterspace-local-assets";
  const DB_VERSION = 1;
  const STORE = "assets";
  const LEGACY_KEY = "booterspace:self-growing-assets:v1";
  const $ = id => document.getElementById(id);
  let dbPromise;

  function openDB() {
    if (!("indexedDB" in global)) return Promise.reject(new Error("IndexedDB is not supported in this browser."));
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open local asset storage."));
    });
    return dbPromise;
  }
  async function transact(mode, action) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      let result;
      try { result = action(store); } catch (e) { reject(e); return; }
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error("Local asset storage failed."));
      tx.onabort = () => reject(tx.error || new Error("Local asset operation was cancelled."));
    });
  }
  const requestResult = request => new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  async function all() {
    const db = await openDB();
    const tx = db.transaction(STORE, "readonly");
    return requestResult(tx.objectStore(STORE).getAll());
  }
  function cleanRecord(record, kind) {
    const safe = {
      id: String(record.id || (kind + "-" + Date.now())).slice(0, 100),
      kind: kind,
      name: String(record.name || record.id || "Unnamed asset").slice(0, 120),
      category: String(record.category || "generic").slice(0, 40),
      generated: true,
      createdAt: String(record.createdAt || new Date().toISOString()),
      renderer: "procedural-template-v1",
      role: String(record.role || "person").slice(0, 50),
      appearance: record.appearance && typeof record.appearance === "object" ? {
        age: String(record.appearance.age || "adult").slice(0, 30),
        build: String(record.appearance.build || "average").slice(0, 30),
        skin: String(record.appearance.skin || "default").slice(0, 30),
        outfit: String(record.appearance.outfit || "default").slice(0, 60)
      } : undefined
    };
    return safe;
  }
  async function put(record) {
    return transact("readwrite", store => store.put(record));
  }
  async function capture(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return;
    const jobs = [];
    for (const [kind, records] of [["character", snapshot.characters], ["object", snapshot.objects]]) {
      for (const record of Object.values(records || {})) jobs.push(put(cleanRecord(record, kind)));
    }
    await Promise.all(jobs);
    await render();
  }
  async function migrateLegacy() {
    let old;
    try { old = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null"); } catch (_) { old = null; }
    if (!old || typeof old !== "object") return;
    const existing = await all();
    const known = new Set(existing.map(x => x.id));
    for (const [kind, records] of [["character", old.characters], ["object", old.objects]]) {
      for (const record of Object.values(records || {})) {
        const safe = cleanRecord(record, kind);
        if (!known.has(safe.id)) await put(safe);
      }
    }
  }
  function status(message, bad) {
    const node = $("localAssetStatus");
    if (node) { node.textContent = message; node.className = "text-[11px] mt-2 " + (bad ? "text-rose-300" : "text-slate-400"); }
  }
  async function render() {
    const records = await all();
    const chars = records.filter(x => x.kind === "character").length;
    const objs = records.filter(x => x.kind === "object").length;
    if ($("localAssetCount")) $("localAssetCount").textContent = records.length + " saved";
    const list = $("localAssetList");
    if (!list) return;
    list.replaceChildren();
    if (!records.length) {
      const empty = document.createElement("p");
      empty.className = "text-xs text-slate-500";
      empty.textContent = "अभी कोई personal asset सेव नहीं है। JSON load करने पर assets यहाँ दिखेंगे।";
      list.appendChild(empty);
      return;
    }
    records.sort((a,b) => a.name.localeCompare(b.name)).forEach(record => {
      const row = document.createElement("div");
      row.className = "flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2";
      const info = document.createElement("div");
      info.className = "min-w-0 flex-1";
      const name = document.createElement("strong");
      name.className = "block truncate text-xs text-slate-200";
      name.textContent = record.name;
      const meta = document.createElement("small");
      meta.className = "block text-[10px] text-slate-500";
      meta.textContent = (record.kind === "character" ? "Character" : "Object") + " · " + record.category;
      info.append(name, meta);
      const del = document.createElement("button");
      del.type = "button"; del.textContent = "Delete";
      del.className = "rounded-md border border-rose-900/70 px-2 py-1 text-[10px] text-rose-300";
      del.addEventListener("click", async () => {
        if (!global.confirm('Delete "' + record.name + '" from this device?')) return;
        await transact("readwrite", store => store.delete(record.id));
        status("Asset deleted from this device.");
        await render();
      });
      row.append(info, del); list.appendChild(row);
    });
    status(chars + " characters और " + objs + " objects इस device में सेव हैं।");
  }
  async function exportZip() {
    if (!global.JSZip) throw new Error("ZIP library load नहीं हुई। Internet connection check करके page reload करें।");
    const records = await all();
    const zip = new JSZip();
    zip.file("booterspace-assets.json", JSON.stringify({
      format: "booterspace-local-assets", version: 1,
      exportedAt: new Date().toISOString(), assets: records
    }, null, 2));
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "booterspace-local-assets.zip";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status(records.length + " assets का ZIP backup download हो गया।");
  }
  async function importZip(file) {
    if (!global.JSZip) throw new Error("ZIP library load नहीं हुई। Internet connection check करें।");
    const zip = await JSZip.loadAsync(file);
    const entry = zip.file("booterspace-assets.json");
    if (!entry) throw new Error("यह BooterSpace asset ZIP नहीं है।");
    const data = JSON.parse(await entry.async("string"));
    if (data.format !== "booterspace-local-assets" || data.version !== 1 || !Array.isArray(data.assets)) {
      throw new Error("ZIP format या version valid नहीं है।");
    }
    if (data.assets.length > 2000) throw new Error("ZIP में assets की संख्या limit से अधिक है।");
    for (const item of data.assets) {
      if (!item || !["character", "object"].includes(item.kind) || typeof item.name !== "string") continue;
      await put(cleanRecord(item, item.kind));
    }
    await render();
    status(data.assets.length + " asset records import किए गए। Existing IDs overwrite हो सकते हैं।");
  }
  async function init() {
    try {
      await migrateLegacy();
      await render();
      $("refreshLocalAssets")?.addEventListener("click", () => render().catch(e => status(e.message, true)));
      $("exportLocalAssets")?.addEventListener("click", () => exportZip().catch(e => status(e.message, true)));
      $("importLocalAssets")?.addEventListener("change", async e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try { await importZip(file); } catch (err) { status(err.message, true); }
        e.target.value = "";
      });
      status("Local library ready. Assets stay in this browser/device.");
    } catch (error) {
      status("Local storage unavailable: " + error.message, true);
    }
  }
  global.BooterLocalAssets = Object.freeze({ init, capture, render, exportZip, importZip });
})(window);
