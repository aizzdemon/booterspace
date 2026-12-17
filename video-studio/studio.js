/* BooterSpace Video Studio - browser animation and WebM export */
const sampleProject = {
  video:{title:"The Little Farmer",type:"2d-cartoon",orientation:"9:16",fps:30},
  scenes:[
    {id:"scene-01",title:"A New Morning",duration:5,background:"farm-morning",characters:[{asset:"american-farmer",action:"wave",position:"center"}],narration:"A new day begins on the farm."},
    {id:"scene-02",title:"Preparing the Soil",duration:6,background:"farm-field",characters:[{asset:"american-farmer",action:"dig",position:"center"}],narration:"The farmer prepares the soil for planting."}
  ]
};
const $=id=>document.getElementById(id);
const editor=$("jsonEditor"),status=$("jsonStatus"),message=$("validationMessage");
const sceneList=$("sceneList"),sceneCount=$("sceneCount"),sceneCounter=$("sceneCounter");
const canvas=$("previewCanvas"),ctx=canvas.getContext("2d"),placeholder=$("stagePlaceholder");
const scrubber=$("timelineScrubber"),timeReadout=$("timeReadout"),exportStatus=$("exportStatus");
let project=null,sceneIndex=0,playing=false,playhead=0,lastFrame=0,raf=0,audioUrl="",audioEl=null,exporting=false;
editor.value=JSON.stringify(sampleProject,null,2);
function setMessage(t,type){message.textContent=t;message.className="validation-message"+(type?" "+type:"");}
function totalDuration(){return project?project.scenes.reduce((n,s)=>n+Number(s.duration||0),0):0;}
function formatTime(t){const m=Math.floor(t/60),s=Math.floor(t%60);return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");}
function validateProject(show=true){
 try{
  const p=JSON.parse(editor.value);
  if(!p||typeof p!=="object")throw Error("Root must be a JSON object.");
  if(!p.video||typeof p.video!=="object")throw Error('Add a "video" settings object.');
  if(!Array.isArray(p.scenes)||!p.scenes.length)throw Error("Add at least one scene.");
  p.scenes.forEach((s,i)=>{if(!s||typeof s!=="object")throw Error("Scene "+(i+1)+" must be an object.");if(!Number.isFinite(Number(s.duration))||Number(s.duration)<=0)throw Error("Scene "+(i+1)+" needs a positive duration.");if(s.characters&&!Array.isArray(s.characters))throw Error("Scene "+(i+1)+" characters must be an array.");});
  project=p;status.textContent="VALID JSON";status.style.cssText="color:#70d8b0;border-color:#416b60;background:#1b332f";
  renderSceneList();playhead=0;drawAt(0);scrubber.value=0;updateClock();
  if(show)setMessage("Valid project · "+p.scenes.length+" scenes · "+totalDuration()+" seconds.","success");
  return true;
 }catch(e){if(show)setMessage(e.message,"error");status.textContent="CHECK SCRIPT";status.style.cssText="color:#ff9a91;border-color:#75413f;background:#382321";return false;}
}
function renderSceneList(){
 const scenes=project?.scenes||[];sceneCount.textContent=scenes.length+" scenes";sceneList.innerHTML="";
 scenes.forEach((s,i)=>{const b=document.createElement("button");b.type="button";b.className="scene-item";b.innerHTML='<span class="scene-number">'+String(i+1).padStart(2,"0")+'</span><span style="min-width:0"><strong></strong><small></small></span>';b.querySelector("strong").textContent=s.title||s.id||"Scene "+(i+1);b.querySelector("small").textContent=s.duration+" sec · "+(s.background||"farm");b.addEventListener("click",()=>{pause();const t=project.scenes.slice(0,i).reduce((n,x)=>n+Number(x.duration),0);playhead=t;drawAt(t);updateClock();});sceneList.appendChild(b);});
}
function sceneAt(t){let elapsed=0;for(let i=0;i<project.scenes.length;i++){const d=Number(project.scenes[i].duration);if(t<elapsed+d||i===project.scenes.length-1)return {scene:project.scenes[i],index:i,local:Math.min(d,Math.max(0,t-elapsed)),elapsed,duration:d};elapsed+=d;}return null;}
function drawAt(t){
 if(!project)return;const total=totalDuration();playhead=Math.max(0,Math.min(total,t));const found=sceneAt(playhead);if(!found)return;
 sceneIndex=found.index;drawScene(found.scene,found.index,found.local,found.duration);
 const pct=total?playhead/total*1000:0;scrubber.value=Math.round(pct);updateClock();
}
function drawScene(scene,index,local,duration){
 const ratio=(project.video&&project.video.orientation)||$("aspectRatio").value||"9:16";const [rw,rh]=String(ratio).split(":").map(Number);
 const width=540,height=Math.round(width*rh/rw);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 ctx.clearRect(0,0,width,height);
 const bg=String(scene.background||"farm-morning").toLowerCase();
 const sky=bg.includes("night")?"#273451":bg.includes("sunset")?"#e99b79":"#9cc8ef";
 const ground=bg.includes("field")?"#82a75f":"#91bd86";
 const grad=ctx.createLinearGradient(0,0,0,height);grad.addColorStop(0,sky);grad.addColorStop(.62,"#d8e7c0");grad.addColorStop(1,ground);ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
 ctx.fillStyle=bg.includes("night")?"#fff0b2":"#ffe29a";ctx.beginPath();ctx.arc(width*.78,height*.17,width*.065,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#8fbd91";ctx.beginPath();ctx.ellipse(width*.18,height*.67,width*.55,height*.22,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#6d9e76";ctx.beginPath();ctx.ellipse(width*.84,height*.72,width*.62,height*.25,0,0,Math.PI*2);ctx.fill();
 // Draw a few field rows for the farm-field scene.
 if(bg.includes("field")){ctx.strokeStyle="rgba(53,100,54,.42)";ctx.lineWidth=5;for(let k=0;k<7;k++){ctx.beginPath();ctx.moveTo(k*95-80,height);ctx.lineTo(width*.48+(k-3)*36,height*.63);ctx.stroke();}}
 (Array.isArray(scene.characters)?scene.characters:[]).forEach((ch,ci)=>{
  if(!window.CharacterRenderer)return;
  const positions={left:width*.28,center:width*.5,right:width*.72};
  const x=Number.isFinite(Number(ch.x))?Number(ch.x):(positions[ch.position]||width*.5);
  const y=Number.isFinite(Number(ch.y))?Number(ch.y):height*.525;
  const scale=Number.isFinite(Number(ch.scale))?Math.max(.25,Math.min(4,Number(ch.scale))):Math.max(.65,Math.min(2.5,Math.min(height*.43/170,width*.34/60)));
  const action=String(ch.action||"idle").toLowerCase(),phase=local/Math.max(.1,duration)*Math.PI*2;
  const a={torso:0,head:0,leftShoulder:0,leftElbow:0,rightShoulder:0,rightElbow:0,leftHip:0,leftKnee:0,rightHip:0,rightKnee:0};
  if(action==="wave"||action==="waving"){a.rightShoulder=135+Math.sin(phase*3)*12;a.rightElbow=-24+Math.sin(phase*3)*18;}
  else if(action==="walk"||action==="walking"||action==="run"||action==="running"){
   const speed=action.includes("run")?2.8:1.8,step=Math.sin(phase*speed);
   a.leftHip=step*28;a.rightHip=-step*28;a.leftKnee=Math.max(0,-step)*34;a.rightKnee=Math.max(0,step)*34;
   a.leftShoulder=-step*24;a.rightShoulder=step*24;
  }else if(action==="point"||action==="pointing"){a.rightShoulder=78;a.rightElbow=-12;a.head=8;}
  else if(action==="thinking"){a.rightShoulder=125;a.rightElbow=55;a.head=-8;}
  else if(action==="dig"||action==="working"){a.torso=-12+Math.sin(phase*2)*3;a.leftShoulder=-32;a.rightShoulder=34+Math.sin(phase*2)*16;a.leftElbow=18;a.rightElbow=-22;}
  else if(action==="arms-out"){a.leftShoulder=-75;a.rightShoulder=75;}
  else if(action==="jump"){a.leftHip=-25+Math.sin(phase*2)*15;a.rightHip=25-Math.sin(phase*2)*15;}
  const bob=["walk","walking","run","running","jump"].includes(action)?Math.abs(Math.sin(phase*(action.includes("run")?2.8:1.8)))*7:Math.sin(phase)*1.2;
  const drift=["walk","walking","run","running"].includes(action)?Math.sin(phase*(action.includes("run")?2.8:1.8))*Math.min(24,width*.05):0;
  window.CharacterRenderer.renderCharacter(ctx,{scale,pose:{root:{x:x+drift,y:y-bob},angles:a,depth:{leftArmInFront:true,rightArmInFront:true}},appearance:ch.appearance||{}});
 });
 ctx.fillStyle="rgba(15,25,43,.74)";ctx.fillRect(22,22,width-44,66);ctx.fillStyle="#fff";ctx.font="600 24px Arial";ctx.textAlign="center";ctx.fillText(scene.title||"Scene "+(index+1),width/2,62,width-70);
 ctx.fillStyle="rgba(15,25,43,.76)";ctx.fillRect(22,height-112,width-44,82);ctx.fillStyle="#fff";ctx.font="18px Arial";wrapText(scene.narration||"",width/2,height-75,width-80,25);
 placeholder.hidden=true;sceneCounter.textContent="SCENE "+(index+1)+" / "+project.scenes.length;
}
function wrapText(text,x,y,maxWidth,lineHeight){let line="",lines=[];for(const word of String(text).split(/\s+/)){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);lines.slice(0,2).forEach((v,i)=>ctx.fillText(v,x,y+i*lineHeight,maxWidth));}
function updateClock(){timeReadout.textContent=formatTime(playhead)+" / "+formatTime(totalDuration());}
function tick(ts){if(!playing)return;if(!lastFrame)lastFrame=ts;const delta=Math.min(.08,(ts-lastFrame)/1000);lastFrame=ts;const next=playhead+delta;if(next>=totalDuration()){drawAt(totalDuration());pause();return;}drawAt(next);raf=requestAnimationFrame(tick);}
function play(){if(!validateProject(false))return;if(playhead>=totalDuration())playhead=0;playing=true;lastFrame=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);if(audioEl){audioEl.currentTime=playhead;audioEl.play().catch(()=>{});}}
function pause(){playing=false;cancelAnimationFrame(raf);if(audioEl)audioEl.pause();}
function stop(){pause();if(audioEl){audioEl.pause();audioEl.currentTime=0;}drawAt(0);}
function attachAudio(file){if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(file);if(audioEl){audioEl.pause();audioEl.remove();}audioEl=new Audio(audioUrl);audioEl.preload="auto";$("audioName").textContent=file.name;}
function setExportProgress(percent,title,detail){
 const wrap=$("exportProgress"),ring=$("progressRing"),pct=$("progressPercent"),bar=$("progressBar");
 const value=Math.max(0,Math.min(100,Math.round(percent)));
 wrap.hidden=false;pct.textContent=value+"%";ring.style.strokeDashoffset=String(169.65-(169.65*value/100));bar.style.width=value+"%";
 $("progressTitle").textContent=title;$("progressDetail").textContent=detail||"Please keep this tab open.";
 $("exportBtn").disabled=true;$("exportBtn").textContent="Exporting…";
}
function finishExportUI(messageText){
 $("exportProgress").hidden=true;$("exportBtn").disabled=false;$("exportBtn").textContent="↓ Export MP4";
 exportStatus.textContent=messageText;exporting=false;
}
async function loadFFmpeg(){
 if(!window.FFmpegWASM){
  await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/umd/ffmpeg.js";s.onload=resolve;s.onerror=()=>reject(Error("Could not load MP4 encoder. Check your internet connection and retry."));document.head.appendChild(s);});
 }
 const FFmpegClass=window.FFmpegWASM&&window.FFmpegWASM.FFmpeg;
 if(!FFmpegClass)throw Error("MP4 encoder could not initialize.");
 const ffmpeg=new FFmpegClass(),base="https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
 const blobURL=async(url,type)=>{const res=await fetch(url);if(!res.ok)throw Error("Could not download encoder: "+res.status);return URL.createObjectURL(new Blob([await res.arrayBuffer()],{type}));};
 setExportProgress(67,"Loading MP4 encoder…","First-time setup may take a little while.");
 const coreURL=await blobURL(base+"/ffmpeg-core.js","text/javascript"),wasmURL=await blobURL(base+"/ffmpeg-core.wasm","application/wasm");
 // The UMD build creates a separate 814.ffmpeg.js worker. Browsers block
 // starting that worker directly from unpkg.com on GitHub Pages. Fetch its
 // source first and launch it from a same-origin blob URL instead.
 const workerResponse=await fetch("https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js");
 if(!workerResponse.ok)throw Error("Could not download FFmpeg worker: "+workerResponse.status);
 const workerSource=await workerResponse.text();
 const workerBlobURL=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));
 const NativeWorker=window.Worker;
 window.Worker=class extends NativeWorker{
  constructor(url,options){
   const target=String(url);
   super(target.includes("814.ffmpeg.js")?workerBlobURL:url,options);
  }
 };
 try{await ffmpeg.load({coreURL,wasmURL});}
 finally{window.Worker=NativeWorker;}
 return {ffmpeg,coreURL,wasmURL,workerBlobURL};
}
async function exportVideo(){
 if(exporting||!validateProject())return;
 if(!window.MediaRecorder||!canvas.captureStream){exportStatus.textContent="Use a recent desktop Chrome or Edge browser to export video.";return;}
 exporting=true;pause();const fps=Math.max(12,Math.min(60,Number(project.video.fps)||30)),stream=canvas.captureStream(fps);
 let audioStream=null;if(audioEl&&audioEl.captureStream){audioEl.currentTime=0;audioStream=audioEl.captureStream();audioStream.getAudioTracks().forEach(t=>stream.addTrack(t));}
 const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
 if(!mime){stream.getTracks().forEach(t=>t.stop());exporting=false;exportStatus.textContent="This browser cannot record the animation.";return;}
 const chunks=[];let recorder;
 try{recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});}catch(e){stream.getTracks().forEach(t=>t.stop());exporting=false;exportStatus.textContent="Could not start recording: "+e.message;return;}
 recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
 recorder.onerror=e=>{stream.getTracks().forEach(t=>t.stop());finishExportUI("Recording failed: "+(e.error?.message||"unknown error"));};
 const total=totalDuration(),started=performance.now();
 setExportProgress(0,"Recording animation…","0% · Capturing scenes and audio.");recorder.start(250);drawAt(0);
 if(audioEl){audioEl.currentTime=0;audioEl.play().catch(()=>{});}
 function recordFrame(now){
  if(recorder.state==="inactive")return;
  const elapsed=Math.min(total,(now-started)/1000);drawAt(elapsed);
  const pct=total?elapsed/total*65:65;setExportProgress(pct,"Recording animation…",Math.round(pct)+"% · Capturing video frames.");
  if(elapsed>=total){if(audioEl)audioEl.pause();setTimeout(()=>{if(recorder.state!=="inactive")recorder.stop();},300);return;}
  requestAnimationFrame(recordFrame);
 }
 recorder.onstop=async()=>{
  stream.getTracks().forEach(t=>t.stop());
  try{
   const webm=new Blob(chunks,{type:mime});if(!webm.size)throw Error("Recording is empty. Please retry.");
   setExportProgress(66,"Preparing MP4…","Starting the browser-based MP4 encoder.");
   const {ffmpeg,coreURL,wasmURL}=await loadFFmpeg();
   ffmpeg.on("progress",({progress})=>{const p=68+Math.max(0,Math.min(1,progress))*30;setExportProgress(p,"Converting to MP4…",Math.round(p)+"% · Encoding video.");});
   await ffmpeg.writeFile("input.webm",new Uint8Array(await webm.arrayBuffer()));
   await ffmpeg.exec(["-i","input.webm","-c:v","libx264","-preset","ultrafast","-crf","23","-pix_fmt","yuv420p",...(audioEl?["-c:a","aac","-b:a","128k"]:["-an"]),"-movflags","+faststart","output.mp4"]);
   const data=await ffmpeg.readFile("output.mp4"),mp4=new Blob([data.buffer],{type:"video/mp4"});
   if(!mp4.size)throw Error("MP4 conversion returned an empty file.");
   setExportProgress(100,"MP4 ready!","100% · Starting download.");
   const url=URL.createObjectURL(mp4),a=document.createElement("a");a.href=url;a.download=(project.video.title||"booterspace-animation").replace(/[^a-z0-9-_]+/gi,"-").toLowerCase()+".mp4";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   URL.revokeObjectURL(coreURL);URL.revokeObjectURL(wasmURL);drawAt(0);finishExportUI("MP4 downloaded · "+(mp4.size/1024/1024).toFixed(1)+" MB.");
  }catch(e){console.error("MP4 export failed:",e);drawAt(0);finishExportUI("MP4 export failed: "+e.message);}
 };
 requestAnimationFrame(recordFrame);
}
$("sampleBtn").addEventListener("click",()=>{editor.value=JSON.stringify(sampleProject,null,2);validateProject();});
$("validateBtn").addEventListener("click",()=>validateProject());
$("previewBtn")?.addEventListener("click",()=>{if(validateProject())drawAt(0);});
$("playBtn").addEventListener("click",play);$("pauseBtn").addEventListener("click",pause);$("stopBtn").addEventListener("click",stop);
scrubber.addEventListener("input",()=>{if(!validateProject(false))return;pause();drawAt(totalDuration()*Number(scrubber.value)/1000);});
$("downloadBtn").addEventListener("click",()=>{if(!validateProject())return;const blob=new Blob([JSON.stringify(project,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=(project.video.title||"booterspace-project").replace(/[^a-z0-9-_]+/gi,"-").toLowerCase()+".json";a.click();URL.revokeObjectURL(url);});
$("audioFile").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];if(f)attachAudio(f);});
$("exportBtn").addEventListener("click",exportVideo);
$("aspectRatio").addEventListener("change",()=>{if(project)drawAt(playhead);});
editor.addEventListener("input",()=>{status.textContent="UNSAVED CHANGES";setMessage("Changes detected. Validate your JSON to refresh the preview.");});
try{validateProject(true);setMessage("Sample project loaded. Preview is ready — press Play to animate it.","success");}catch(e){console.error("Preview initialization failed:",e);setMessage("Preview error: "+e.message,"error");}
