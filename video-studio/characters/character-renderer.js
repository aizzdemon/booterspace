/* BooterSpace Character Renderer
 * Phase 2: polished, expressive, original 2D farmer character.
 * Procedural Canvas artwork; keeps the existing CharacterRenderer API.
 * Requires character-rig.js first.
 */
(function (global) {
  "use strict";
  const Rig = global.CharacterRig;
  if (!Rig) throw new Error("CharacterRig is missing. Load character-rig.js first.");

  const C = Object.freeze({
    ink:"#49352f", skin:"#efbd98", skinShade:"#ce9270", skinLight:"#ffdbc0",
    hair:"#65412f", hairLight:"#8a5c3d", hat:"#e7bd69", hatLight:"#f6d58d",
    hatDark:"#a8753e", shirt:"#d95f55", shirtLight:"#f28c79", shirtDark:"#a94343",
    denim:"#3976a8", denimLight:"#70a5d0", denimDark:"#244d72",
    stitch:"#e8c88a", boot:"#70472f", bootLight:"#a8754d", bootDark:"#42291f",
    eye:"#2f83c7", white:"#fff8ed", cheek:"#df8c80"
  });
  const TAU = Math.PI * 2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function color(v,f){return typeof v==="string"&&v.trim()?v:f;}
  function path(ctx, build, fill, stroke=C.ink, width=2){
    ctx.beginPath(); build(); if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin="round";ctx.lineCap="round";ctx.stroke();}
  }
  function rr(ctx,x,y,w,h,r,fill,stroke=C.ink,lw=2){
    const rad=clamp(r||0,0,Math.min(Math.abs(w),Math.abs(h))/2);
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x,y,w,h,rad);
    else {ctx.moveTo(x+rad,y);ctx.lineTo(x+w-rad,y);ctx.quadraticCurveTo(x+w,y,x+w,y+rad);ctx.lineTo(x+w,y+h-rad);ctx.quadraticCurveTo(x+w,y+h,x+w-rad,y+h);ctx.lineTo(x+rad,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-rad);ctx.lineTo(x,y+rad);ctx.quadraticCurveTo(x,y,x+rad,y);}
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineJoin="round";ctx.stroke();}
  }
  function ellipse(ctx,x,y,rx,ry,fill,stroke=C.ink,lw=1.8,rotation=0){
    path(ctx,()=>ctx.ellipse(x,y,rx,ry,rotation,0,TAU),fill,stroke,lw);
  }
  function line(ctx,pts,stroke,width=2){
    ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
  }
  function organicLimb(ctx,x,y,length,width,fill,highlight,side){
    // One continuous tapered silhouette instead of a pair of toy-like capsules.
    const sign=side==="left"?-1:1, w=width, L=length;
    path(ctx,()=>{
      ctx.moveTo(-w*.72,2);
      ctx.bezierCurveTo(-w*1.12,-L*.18,-w*.72,-L*.72,-w*.48,-L);
      ctx.quadraticCurveTo(0,-L-w*.10,w*.48,-L);
      ctx.bezierCurveTo(w*.76,-L*.72,w*1.10,-L*.18,w*.72,2);
      ctx.quadraticCurveTo(0,w*.30,-w*.72,2);
      ctx.closePath();
    },fill,C.ink,2.1);
    path(ctx,()=>{
      ctx.moveTo(-w*.42,-w*.12);
      ctx.bezierCurveTo(-w*.58,-L*.25,-w*.20,-L*.74,-w*.16,-L*.88);
      ctx.quadraticCurveTo(w*.02,-L*.93,w*.20,-L*.80);
      ctx.bezierCurveTo(w*.03,-L*.46,w*.14,-L*.20,-w*.08,-w*.05);
      ctx.closePath();
    },highlight,null,0);
    // Soft contour seam, not a hard mechanical joint.
    path(ctx,()=>{
      ctx.moveTo(-w*.48,-L*.76);
      ctx.quadraticCurveTo(0,-L*.69,w*.48,-L*.76);
    },null,"rgba(65,43,36,.42)",1.1);
  }
  function capsule(ctx,x1,y1,x2,y2,r,fill,outline=C.ink,lw=2){
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=r*2;ctx.lineCap="round";ctx.strokeStyle=outline;ctx.stroke();
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=Math.max(1,r*2-lw*2);ctx.lineCap="round";ctx.strokeStyle=fill;ctx.stroke();
  }
  function drawBoot(ctx,leg,side,appearance){
    const dir=side==="left"?-1:1, w=leg.footLength, h=leg.footHeight, x=dir<0?-w:0;
    rr(ctx,x,0,w,h+2,4,appearance.shoeColor,C.ink,2);
    // Curved toe cap and sole give the boot a finished silhouette.
    ellipse(ctx,dir<0?x+3:x+w-3,h*.48,Math.max(4,w*.22),h*.43,appearance.shoeHighlight,C.ink,1.2);
    line(ctx,[[x+2,2],[x+w-2,2]],C.bootDark,2);
    rr(ctx,dir<0?x+w*.55:x+w*.16,h+1,w*.29,5,2,appearance.shoeColor,C.ink,1.3);
    line(ctx,[[x+w*.57,h+3],[x+w*.79,h+3]],C.stitch,1);
  }
  function drawLeg(ctx,m,pose,side,a){
    const leg=m.legs[side],p=pose.angles,hs=p[side+"Hip"]*Math.PI/180,ks=p[side+"Knee"]*Math.PI/180,as=p[side+"Ankle"]*Math.PI/180;
    Rig.withSavedContext(ctx,()=>{
      ctx.translate(leg.hip.x,leg.hip.y);ctx.rotate(hs);
      organicLimb(ctx,0,0,leg.upperLength,10.5*m.proportions.legScale,a.pantsColor,a.denimHighlight,side);
      // Denim seam and knee patch.
      line(ctx,[[-2,-7],[-2,-leg.upperLength+5]],a.denimHighlight,1.5);
      ellipse(ctx,0,-leg.upperLength+2,8.8*m.proportions.legScale,7.5*m.proportions.legScale,a.pantsColor,C.ink,1.4);\n      ctx.translate(0,-leg.upperLength);ctx.rotate(ks);
      organicLimb(ctx,0,0,leg.lowerLength,9.2*m.proportions.legScale,a.pantsColor,a.denimHighlight,side);
      line(ctx,[[-2,-5],[-2,-leg.lowerLength+5]],a.denimHighlight,1.3);
      ellipse(ctx,0,-leg.lowerLength+2,7.6*m.proportions.legScale,6.5*m.proportions.legScale,a.pantsColor,C.ink,1.2);\n      ctx.translate(0,-leg.lowerLength);ctx.rotate(as);drawBoot(ctx,leg,side,a);
    });
  }
  function drawHand(ctx,r,a,side){
    // Palm, thumb and four small curved fingers.
    ellipse(ctx,0,-r*.25,r*.82,r*.9,a.skin,C.ink,1.7);
    const sign=side==="left"?-1:1;
    path(ctx,()=>{ctx.moveTo(sign*r*.48,-r*.2);ctx.quadraticCurveTo(sign*r*1.2,-r*.3,sign*r*.82,-r*.75);},null,C.skinShade,2.5);
    for(let i=0;i<3;i++){
      const x=(i-1)*r*.36;
      path(ctx,()=>{ctx.moveTo(x,-r*.72);ctx.quadraticCurveTo(x+r*.05,-r*1.12,x+r*.18,-r*.92);},null,C.ink,1);
    }
  }
  function drawArm(ctx,m,pose,side,a){
    const sh=m.shoulders[side],arm=m.arms[side],p=pose.angles;
    Rig.withSavedContext(ctx,()=>{
      ctx.translate(sh.x,sh.y);ctx.rotate(p[side+"Shoulder"]*Math.PI/180);
      // Puffy plaid sleeve.
      organicLimb(ctx,0,0,arm.upperLength,10*m.proportions.armScale,a.shirtColor,a.shirtHighlight,side);
      line(ctx,[[-3,-5],[-3,-arm.upperLength+4]],a.shirtHighlight,1.4);
      ellipse(ctx,0,-arm.upperLength+1,8.1*m.proportions.armScale,7.2*m.proportions.armScale,a.shirtColor,C.ink,1.2);\n      ctx.translate(0,-arm.upperLength);ctx.rotate(p[side+"Elbow"]*Math.PI/180);
      organicLimb(ctx,0,0,arm.lowerLength,7.8*m.proportions.armScale,a.skin,a.skinLight,side);
      ellipse(ctx,0,-arm.lowerLength+1,7.2*m.proportions.armScale,6.3*m.proportions.armScale,a.skin,C.ink,1.1);\n      ctx.translate(0,-arm.lowerLength);drawHand(ctx,arm.handRadius,a,side);
    });
  }
  function drawShirtPattern(ctx,m){
    const hw=m.width/2;
    ctx.save();ctx.beginPath();ctx.moveTo(-hw*.72,0);ctx.lineTo(hw*.72,0);ctx.lineTo(hw,m.length-8);ctx.quadraticCurveTo(0,m.length+8,-hw,m.length-8);ctx.closePath();ctx.clip();
    ctx.strokeStyle="rgba(255,224,190,.62)";ctx.lineWidth=2;
    for(let x=-hw;x<=hw;x+=9){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,m.length+8);ctx.stroke();}
    ctx.strokeStyle="rgba(111, forty, 45, .28)".replace("forty","40");ctx.lineWidth=1.7;
    for(let y=5;y<m.length+5;y+=9){ctx.beginPath();ctx.moveTo(-hw,y);ctx.lineTo(hw,y);ctx.stroke();}
    ctx.restore();
  }
  function drawTorso(ctx,m,a){
    const t=m.torso,hw=t.width/2;
    path(ctx,()=>{ctx.moveTo(-hw*.72,0);ctx.quadraticCurveTo(-hw*.9,t.length*.5,-hw,t.length-8);ctx.quadraticCurveTo(0,t.length+8,hw,t.length-8);ctx.quadraticCurveTo(hw*.9,t.length*.5,hw*.72,0);ctx.closePath();},a.shirtColor,C.ink,2.5);
    drawShirtPattern(ctx,t);
    // Shirt collar and central placket.
    path(ctx,()=>{ctx.moveTo(-9,t.length-3);ctx.lineTo(0,t.length-12);ctx.lineTo(9,t.length-3);ctx.lineTo(5,t.length-17);ctx.lineTo(-5,t.length-17);ctx.closePath();},a.shirtHighlight,C.ink,1.5);
    line(ctx,[[0,7],[0,t.length-13]],a.shirtDark,2);
    for(let y=18;y<t.length-13;y+=10) ellipse(ctx,1,y,1.5,1.5,C.stitch,null,0);
    // Overalls body bib.
    path(ctx,()=>{ctx.moveTo(-hw*.58,5);ctx.quadraticCurveTo(0,1,hw*.58,5);ctx.lineTo(hw*.49,29);ctx.quadraticCurveTo(0,34,-hw*.49,29);ctx.closePath();},a.pantsColor,C.ink,2);
    // Front pocket with double stitching.
    rr(ctx,-9,10,18,12,3,a.denimLight,C.denimDark,1.3);
    line(ctx,[[-6,19],[6,19]],a.stitch,1);
    // Straps, outlined and highlighted.
    for(const s of [-1,1]){
      path(ctx,()=>{ctx.moveTo(s*hw*.56,8);ctx.quadraticCurveTo(s*hw*.48,22,s*hw*.28,t.length-7);ctx.lineTo(s*hw*.12,t.length-9);ctx.quadraticCurveTo(s*hw*.3,20,s*hw*.38,8);ctx.closePath();},a.pantsColor,C.denimDark,1.8);
      line(ctx,[[s*hw*.43,12],[s*hw*.25,t.length-10]],a.denimHighlight,1.7);
      rr(ctx,s*hw*.48-3,8,6,6,1,C.stitch,C.denimDark,1);
    }
    // Waistband and side seams.
    line(ctx,[[-hw*.65,1],[hw*.65,1]],a.denimHighlight,2);
    line(ctx,[[-hw*.73,7],[-hw*.73,20]],C.denimDark,1.4);
    line(ctx,[[hw*.73,7],[hw*.73,20]],C.denimDark,1.4);
  }
  function drawNeck(ctx,m,a){
    rr(ctx,-7,0,14,m.neck.length+4,4,a.skin,C.ink,1.7);
    ellipse(ctx,0,m.neck.length+2,6,2.5,a.skinLight,null,0);
  }
  function drawHair(ctx,r,a){
    // Back hair silhouette and sideburns.
    path(ctx,()=>{ctx.moveTo(-r*.9,-r*.1);ctx.quadraticCurveTo(-r*1.18,r*.35,-r*.82,r*.83);ctx.quadraticCurveTo(-r*.25,r*1.18,r*.25,r*1.08);ctx.quadraticCurveTo(r*1.12,r*.9,r*.9,-r*.12);ctx.closePath();},a.hair,C.ink,1.6);
    path(ctx,()=>{ctx.moveTo(-r*.91,r*.25);ctx.quadraticCurveTo(-r*1.12,-r*.05,-r*.78,-r*.56);ctx.lineTo(-r*.65,-r*.1);ctx.closePath();},a.hairLight,null,0);
    path(ctx,()=>{ctx.moveTo(r*.91,r*.25);ctx.quadraticCurveTo(r*1.12,-r*.05,r*.78,-r*.56);ctx.lineTo(r*.65,-r*.1);ctx.closePath();},a.hairLight,null,0);
  }
  function drawEye(ctx,x,y,r,expression){
    const wink=expression==="winking"&&x>0;
    const closed=expression==="sleepy"||wink;
    if(closed){
      path(ctx,()=>{ctx.moveTo(x-r*1.1,y);ctx.quadraticCurveTo(x,y-r*.48,x+r*1.1,y);},null,C.ink,2.6);
      return;
    }
    const eyeScale=expression==="shocked"||expression==="surprised"?1.18:1;
    ellipse(ctx,x,y,r*1.16*eyeScale,r*1.42*eyeScale,C.white,C.ink,1.45);
    const lookX=expression==="thinking"?r*.34:r*.12;
    const lookY=expression==="thinking"?r*.25:-r*.05;
    ellipse(ctx,x+lookX,y+lookY,r*.56,r*.86,C.eye,C.ink,.6);
    ellipse(ctx,x+lookX+r*.16,y+lookY+r*.43,r*.20,r*.24,"#ffffff",null,0);
  }
  function drawHead(ctx,m,pose,a){
    const h=m.head,r=h.radius,expression=a.expression;
    Rig.withSavedContext(ctx,()=>{
      ctx.translate(h.x,h.y);
      ctx.rotate(pose.angles.head*Math.PI/180);

      // Rounded hair silhouette behind the face.
      path(ctx,()=>{ctx.moveTo(-r*.82,r*.48);ctx.quadraticCurveTo(-r*1.12,r*.18,-r*.94,-r*.42);ctx.quadraticCurveTo(-r*.82,-r*.96,-r*.25,-r*1.02);ctx.quadraticCurveTo(r*.48,-r*1.08,r*.91,-r*.52);ctx.quadraticCurveTo(r*1.12,r*.08,r*.82,r*.48);ctx.closePath();},a.hair,C.ink,1.8);

      // Face silhouette and soft lower-face shading.
      ellipse(ctx,0,-r*.015,r*.86,r*1.02,a.skin,C.ink,2.4);
      path(ctx,()=>{ctx.moveTo(-r*.67,-r*.32);ctx.quadraticCurveTo(0,-r*1.12,r*.67,-r*.32);ctx.quadraticCurveTo(r*.45,-r*.91,0,-r*.91);ctx.quadraticCurveTo(-r*.45,-r*.91,-r*.67,-r*.32);ctx.closePath();},a.skinShade,null,0);

      // Ears with visible inner detail.
      ellipse(ctx,-r*.83,-r*.03,r*.19,r*.27,a.skin,C.ink,1.5);
      ellipse(ctx,r*.83,-r*.03,r*.19,r*.27,a.skin,C.ink,1.5);
      path(ctx,()=>{ctx.moveTo(-r*.88,-r*.02);ctx.quadraticCurveTo(-r*.76,r*.12,-r*.78,-r*.13);},null,a.skinShade,1.4);
      path(ctx,()=>{ctx.moveTo(r*.88,-r*.02);ctx.quadraticCurveTo(r*.76,r*.12,r*.78,-r*.13);},null,a.skinShade,1.4);

      // Brows sit higher and eyes are larger and more separated.
      const browY=r*.34;
      if(expression==="surprised"){
        ellipse(ctx,-r*.34,browY+r*.10,r*.20,r*.045,a.hair,null,0);
        ellipse(ctx,r*.34,browY+r*.10,r*.20,r*.045,a.hair,null,0);
      }else{
        path(ctx,()=>{ctx.moveTo(-r*.57,browY);ctx.quadraticCurveTo(-r*.36,browY+r*.13,-r*.15,browY);},null,a.hair,3.1);
        path(ctx,()=>{ctx.moveTo(r*.15,browY);ctx.quadraticCurveTo(r*.36,browY+r*.13,r*.57,browY);},null,a.hair,3.1);
      }
      drawEye(ctx,-r*.34,r*.13,r*.17,expression);
      drawEye(ctx,r*.34,r*.13,r*.17,expression);

      // Short, shaped beard frames the jaw like the character reference.
      path(ctx,()=>{ctx.moveTo(-r*.70,-r*.27);ctx.quadraticCurveTo(-r*.68,-r*.67,-r*.36,-r*.82);ctx.quadraticCurveTo(0,-r*1.02,r*.36,-r*.82);ctx.quadraticCurveTo(r*.68,-r*.67,r*.70,-r*.27);ctx.quadraticCurveTo(r*.48,-r*.52,r*.27,-r*.56);ctx.quadraticCurveTo(0,-r*.48,-r*.27,-r*.56);ctx.quadraticCurveTo(-r*.48,-r*.52,-r*.70,-r*.27);ctx.closePath();},a.hair,C.ink,1.4);
      // Warm cheeks and a simple rounded nose.
      ellipse(ctx,-r*.53,-r*.27,r*.17,r*.085,a.cheek,null,0);
      ellipse(ctx,r*.53,-r*.27,r*.17,r*.085,a.cheek,null,0);
      ellipse(ctx,0,-r*.13,r*.105,r*.13,a.skinShade,null,0);
      ellipse(ctx,-r*.035,-r*.08,r*.035,r*.045,a.skinLight,null,0);

      // Neat, compact moustache leaves the mouth visible.
      path(ctx,()=>{ctx.moveTo(-r*.06,-r*.34);ctx.quadraticCurveTo(-r*.28,-r*.22,-r*.47,-r*.34);ctx.quadraticCurveTo(-r*.37,-r*.49,-r*.17,-r*.45);ctx.quadraticCurveTo(-r*.06,-r*.43,0,-r*.37);ctx.quadraticCurveTo(r*.06,-r*.43,r*.17,-r*.45);ctx.quadraticCurveTo(r*.37,-r*.49,r*.47,-r*.34);ctx.quadraticCurveTo(r*.28,-r*.22,r*.06,-r*.34);ctx.closePath();},a.hair,C.ink,1);

      // Expression-specific mouth.
      if(expression==="surprised"){
        ellipse(ctx,0,-r*.66,r*.09,r*.14,"#87433d",C.ink,1.2);
      }else if(expression==="sad"){
        path(ctx,()=>{ctx.moveTo(-r*.20,-r*.67);ctx.quadraticCurveTo(0,-r*.53,r*.20,-r*.67);},null,"#87433d",2.3);
      }else if(expression==="sleepy"){
        path(ctx,()=>{ctx.moveTo(-r*.18,-r*.66);ctx.quadraticCurveTo(0,-r*.70,r*.18,-r*.66);},null,"#87433d",2);
      }else{
        path(ctx,()=>{ctx.moveTo(-r*.22,-r*.64);ctx.quadraticCurveTo(0,-r*.82,r*.22,-r*.64);},null,"#87433d",2.5);
      }

      // Straw hat with a defined brim, crown and band.
      ellipse(ctx,0,r*.78,r*1.28,r*.20,a.hatDark,C.ink,1.8);
      ellipse(ctx,0,r*.81,r*1.18,r*.13,a.hat,C.hatDark,1);
      path(ctx,()=>{ctx.moveTo(-r*.69,r*.79);ctx.quadraticCurveTo(-r*.73,r*1.48,-r*.34,r*1.62);ctx.quadraticCurveTo(0,r*1.75,r*.34,r*1.62);ctx.quadraticCurveTo(r*.73,r*1.48,r*.69,r*.79);ctx.closePath();},a.hat,C.ink,2);
      path(ctx,()=>{ctx.moveTo(-r*.62,r*.99);ctx.quadraticCurveTo(0,r*1.15,r*.62,r*.99);},null,a.hatDark,1.5);
      rr(ctx,-r*.65,r*.77,r*1.30,5,2,a.hatDark,C.ink,1);
      for(let i=-2;i<=2;i++) line(ctx,[[i*r*.19,r*1.18],[i*r*.17,r*1.47]],"rgba(255,245,205,.5)",1);
      rr(ctx,-r*.10,r*.79,r*.20,5,1,C.stitch,C.hatDark,1);
    });
  }
  function normalizeAppearance(input){
    const x=input&&typeof input==="object"?input:{};
    return {
      skin:color(x.skinTone,C.skin),skinShade:color(x.skinShade,C.skinShade),hair:color(x.hairColor,C.hair),
      hat:color(x.hatColor,C.hat),hatDark:color(x.hatShade,C.hatDark),
      shirtColor:color(x.shirtColor,C.shirt),shirtHighlight:color(x.shirtHighlight,C.shirtLight),shirtDark:color(x.shirtDark,C.shirtDark),
      pantsColor:color(x.pantsColor,C.denim),denimHighlight:color(x.denimHighlight,C.denimLight),
      shoeColor:color(x.shoeColor,C.boot),shoeHighlight:color(x.shoeHighlight,C.bootLight),
      expression:["happy","sad","angry","surprised","thinking","winking","shocked","confident","sleepy"].includes(x.expression)?x.expression:"happy",
      cheek:color(x.cheekColor,C.cheek)
    };
  }
  function renderCharacter(ctx,options){
    if(!ctx||typeof ctx.save!=="function")return;
    const o=options&&typeof options==="object"?options:{};
    const proportions=Rig.normalizeProportions(o.proportions),m=Rig.buildSkeletonMetrics(proportions),pose=Rig.normalizePose(o.pose),a=normalizeAppearance(o.appearance);
    Rig.withSavedContext(ctx,()=>{
      ctx.translate(pose.root.x,pose.root.y);ctx.rotate(pose.root.rotation*Math.PI/180);
      const scale=clamp(Number.isFinite(Number(o.scale))?Number(o.scale):1,.1,4);ctx.scale(scale,scale);ctx.scale(1,-1);
      drawLeg(ctx,m,pose,"left",a);drawLeg(ctx,m,pose,"right",a);
      Rig.withSavedContext(ctx,()=>{
        ctx.translate(m.pelvis.x,m.pelvis.y);ctx.rotate(pose.angles.torso*Math.PI/180);
        if(!pose.depth.leftArmInFront)drawArm(ctx,m,pose,"left",a);
        if(!pose.depth.rightArmInFront)drawArm(ctx,m,pose,"right",a);
        drawTorso(ctx,m,a);
        Rig.withSavedContext(ctx,()=>{ctx.translate(0,m.torso.length);drawNeck(ctx,m,a);});
        drawHead(ctx,m,pose,a);
        if(pose.depth.leftArmInFront)drawArm(ctx,m,pose,"left",a);
        if(pose.depth.rightArmInFront)drawArm(ctx,m,pose,"right",a);
      });
    });
    return {metrics:m,pose,appearance:a};
  }
  global.CharacterRenderer=Object.freeze({renderCharacter,mergeAppearance:normalizeAppearance});
})(window);
