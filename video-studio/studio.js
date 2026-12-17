const sampleProject = {
  "video": {
    "title": "The Little Farmer",
    "type": "2d-cartoon",
    "orientation": "9:16",
    "fps": 30
  },
  "scenes": [
    {
      "id": "scene-01",
      "title": "A New Morning",
      "duration": 5,
      "background": "farm-morning",
      "characters": [
        { "asset": "american-farmer", "action": "wave", "position": "center" }
      ],
      "narration": "A new day begins on the farm."
    },
    {
      "id": "scene-02",
      "title": "Preparing the Soil",
      "duration": 6,
      "background": "farm-field",
      "characters": [
        { "asset": "american-farmer", "action": "dig", "position": "center" }
      ],
      "objects": ["shovel"],
      "narration": "The farmer prepares the soil for planting."
    }
  ]
};

const editor = document.getElementById("jsonEditor");
const status = document.getElementById("jsonStatus");
const message = document.getElementById("validationMessage");
const sceneList = document.getElementById("sceneList");
const sceneCount = document.getElementById("sceneCount");
const sceneCounter = document.getElementById("sceneCounter");
const canvas = document.getElementById("previewCanvas");
const ctx = canvas.getContext("2d");
const placeholder = document.getElementById("stagePlaceholder");
let currentProject = null;
let currentSceneIndex = 0;

editor.value = JSON.stringify(sampleProject, null, 2);

function setMessage(text, type) {
  message.textContent = text;
  message.className = "validation-message" + (type ? " " + type : "");
}

function validateProject(showMessage = true) {
  try {
    const parsed = JSON.parse(editor.value);
    if (!parsed || typeof parsed !== "object") throw new Error("The root must be a JSON object.");
    if (!parsed.video || typeof parsed.video !== "object") throw new Error('Add a "video" settings object.');
    if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) throw new Error('Add at least one item inside the "scenes" array.');
    parsed.scenes.forEach((scene, index) => {
      if (!scene || typeof scene !== "object") throw new Error("Scene " + (index + 1) + " must be an object.");
      if (typeof scene.duration !== "number" || scene.duration <= 0) throw new Error("Scene " + (index + 1) + " needs a positive duration.");
    });
    currentProject = parsed;
    status.textContent = "VALID JSON";
    status.style.color = "#70d8b0";
    status.style.borderColor = "#416b60";
    status.style.background = "#1b332f";
    renderSceneList();
    drawScene(0);
    if (showMessage) setMessage("Valid JSON — " + parsed.scenes.length + " scene(s) found.", "success");
    return true;
  } catch (error) {
    currentProject = null;
    status.textContent = "CHECK SCRIPT";
    status.style.color = "#ff9a91";
    status.style.borderColor = "#75413f";
    status.style.background = "#382321";
    if (showMessage) setMessage(error.message, "error");
    return false;
  }
}

function renderSceneList() {
  const scenes = currentProject?.scenes || [];
  sceneCount.textContent = scenes.length + (scenes.length === 1 ? " scene" : " scenes");
  sceneList.innerHTML = "";
  if (!scenes.length) {
    sceneList.innerHTML = '<div class="empty-scenes">No scenes found.</div>';
    return;
  }
  scenes.forEach((scene, index) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "scene-item";
    item.style.width = "100%";
    item.style.textAlign = "left";
    item.innerHTML = '<span class="scene-number">' + String(index + 1).padStart(2, "0") + '</span><span style="min-width:0"><strong></strong><small></small></span>';
    item.querySelector("strong").textContent = scene.title || scene.id || "Scene " + (index + 1);
    item.querySelector("small").textContent = (scene.duration || 0) + " sec · " + (scene.background || "No background");
    item.addEventListener("click", () => drawScene(index));
    sceneList.appendChild(item);
  });
}

function drawScene(index) {
  if (!currentProject || !currentProject.scenes[index]) return;
  currentSceneIndex = index;
  const scene = currentProject.scenes[index];
  const ratio = document.getElementById("aspectRatio").value;
  const [rw, rh] = ratio.split(":").map(Number);
  const width = 540;
  const height = Math.round(width * rh / rw);
  canvas.width = width;
  canvas.height = height;
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#9cc8ef");
  gradient.addColorStop(.62, "#d8e7c0");
  gradient.addColorStop(1, "#7eae77");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#ffe29a";
  ctx.beginPath(); ctx.arc(width * .78, height * .17, width * .065, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8fbd91";
  ctx.beginPath(); ctx.ellipse(width * .18, height * .67, width * .55, height * .22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6d9e76";
  ctx.beginPath(); ctx.ellipse(width * .84, height * .72, width * .62, height * .25, 0, 0, Math.PI * 2); ctx.fill();

  const characters = Array.isArray(scene.characters) ? scene.characters : [];
  characters.forEach((char) => {
    if (!char || !window.CharacterRenderer) return;
    const positions = { left: width * .28, center: width * .5, right: width * .72 };
    const personX = Number.isFinite(Number(char.x)) ? Number(char.x) : (positions[char.position] || width * .5);
    const groundY = Number.isFinite(Number(char.y)) ? Number(char.y) : height * .73;
    const scale = Number.isFinite(Number(char.scale))
      ? Math.max(.25, Math.min(4, Number(char.scale)))
      : Math.max(.65, Math.min(2.5, Math.min(height * .43 / 170, width * .34 / 60)));
    const action = String(char.action || "idle").toLowerCase();
    const angles = {
      torso: 0, head: 0, leftShoulder: 0, leftElbow: 0,
      rightShoulder: 0, rightElbow: 0, leftHip: 0, leftKnee: 0,
      rightHip: 0, rightKnee: 0
    };
    if (action === "wave" || action === "waving") {
      angles.rightShoulder = 145; angles.rightElbow = -18;
    } else if (action === "point" || action === "pointing") {
      angles.rightShoulder = 78; angles.rightElbow = -12; angles.head = 8;
    } else if (action === "thinking") {
      angles.rightShoulder = 125; angles.rightElbow = 55; angles.head = -8;
    } else if (action === "dig" || action === "working") {
      angles.torso = -12; angles.leftShoulder = -32; angles.rightShoulder = 34;
      angles.leftElbow = 18; angles.rightElbow = -22; angles.head = -12;
    } else if (action === "arms-out") {
      angles.leftShoulder = -75; angles.rightShoulder = 75;
    }
    window.CharacterRenderer.renderCharacter(ctx, {
      scale,
      pose: { root: { x: personX, y: groundY }, angles,
        depth: { leftArmInFront: true, rightArmInFront: true } },
      appearance: char.appearance || {}
    });
  });

  ctx.fillStyle = "rgba(15,25,43,.74)";
  ctx.fillRect(22, 22, width - 44, 66);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 24px Arial";
  ctx.textAlign = "center";
  ctx.fillText(scene.title || "Scene " + (index + 1), width / 2, 62, width - 70);
  ctx.fillStyle = "rgba(15,25,43,.76)";
  ctx.fillRect(22, height - 112, width - 44, 82);
  ctx.fillStyle = "#ffffff";
  ctx.font = "18px Arial";
  wrapText(scene.narration || "Add narration text to this scene.", width / 2, height - 75, width - 80, 25);
  placeholder.hidden = true;
  sceneCounter.textContent = "SCENE " + (index + 1) + " / " + currentProject.scenes.length;
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let line = "";
  const lines = [];
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((value, i) => ctx.fillText(value, x, y + i * lineHeight, maxWidth));
}

document.getElementById("sampleBtn").addEventListener("click", () => {
  editor.value = JSON.stringify(sampleProject, null, 2);
  validateProject();
});
document.getElementById("validateBtn").addEventListener("click", () => validateProject());
document.getElementById("previewBtn").addEventListener("click", () => {
  if (validateProject(false)) {
    drawScene(0);
    setMessage("Preview updated with the reusable farmer character renderer.", "success");
  }
});
document.getElementById("downloadBtn").addEventListener("click", () => {
  if (!validateProject()) return;
  const blob = new Blob([JSON.stringify(currentProject, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = (document.getElementById("projectTitle").value.trim() || "booterspace-project").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase() + ".json";
  a.click();
  URL.revokeObjectURL(url);
});
document.getElementById("aspectRatio").addEventListener("change", () => {
  if (currentProject) drawScene(currentSceneIndex);
});
editor.addEventListener("input", () => {
  status.textContent = "UNSAVED CHANGES";
  status.style.color = "#e8bd7c";
  status.style.borderColor = "#67513b";
  status.style.background = "#322a22";
  setMessage("Changes detected. Validate your JSON to refresh the storyboard.");
});
validateProject(false);
setMessage("Sample project loaded. Edit the JSON and validate when ready.");
