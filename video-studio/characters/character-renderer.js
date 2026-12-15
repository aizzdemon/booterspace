/* BooterSpace Character Renderer
 * Phase 1: procedural American-farmer puppet renderer.
 * Requires character-rig.js to be loaded first.
 * Exposes window.CharacterRenderer.
 */
(function (global) {
  "use strict";

  const Rig = global.CharacterRig;
  if (!Rig) {
    throw new Error("CharacterRig is missing. Load character-rig.js before character-renderer.js.");
  }

  const COLORS = Object.freeze({
    skin: "#e9b58e",
    skinShade: "#c98e6b",
    hair: "#76503a",
    hat: "#d8ad58",
    hatShade: "#a97835",
    shirt: "#d95c55",
    shirtLight: "#f18b76",
    shirtDark: "#9f3f42",
    denim: "#376b9d",
    denimLight: "#5e91bf",
    denimDark: "#244a72",
    boot: "#68452f",
    bootLight: "#91623f",
    eye: "#302b2b"
  });

  function safeColor(value, fallback) {
    return typeof value === "string" && value.trim() ? value : fallback;
  }

  function roundedRect(ctx, x, y, width, height, radius, fill) {
    const r = Math.max(0, Math.min(radius || 0, Math.abs(width) / 2, Math.abs(height) / 2));
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, width, height, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      ctx.lineTo(x + width, y + height - r);
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      ctx.lineTo(x + r, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
    }
    ctx.closePath();
    if (fill) ctx.fill();
  }

  function capsule(ctx, x1, y1, x2, y2, radius, color) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = radius * 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function drawSegment(ctx, length, thickness, color, highlight) {
    capsule(ctx, 0, 0, 0, -length, thickness / 2, color);
    if (highlight) {
      ctx.beginPath();
      ctx.moveTo(-thickness * 0.18, -4);
      ctx.lineTo(-thickness * 0.18, -length + 4);
      ctx.lineWidth = Math.max(1, thickness * 0.12);
      ctx.lineCap = "round";
      ctx.strokeStyle = highlight;
      ctx.stroke();
    }
  }

  function drawBoot(ctx, leg, side, shoeColor, shoeStyle) {
    // Ankle is exactly footHeight above ground. The boot rectangle ends at y=0.
    // Left and right feet point away from the body's center.
    const direction = side === "left" ? -1 : 1;
    const length = leg.footLength;
    const height = leg.footHeight;
    const x = direction < 0 ? -length : 0;
    roundedRect(ctx, x, 0, length, height, 4, shoeColor);
    ctx.fillStyle = shoeStyle === "boots" ? COLORS.bootLight : "rgba(255,255,255,.18)";
    ctx.fillRect(direction < 0 ? -length + 3 : 3, height - 4, Math.max(2, length - 7), 2);
    ctx.fillStyle = COLORS.bootShade || "#49301f";
    ctx.fillRect(direction < 0 ? -length : 0, 0, length, 2);
  }

  function drawLeg(ctx, metrics, pose, side, appearance) {
    const leg = metrics.legs[side];
    const hipAngle = pose.angles[side + "Hip"] * Math.PI / 180;
    const kneeAngle = pose.angles[side + "Knee"] * Math.PI / 180;
    const ankleAngle = pose.angles[side + "Ankle"] * Math.PI / 180;
    const pants = safeColor(appearance.pantsColor, COLORS.denim);
    const shoe = safeColor(appearance.shoeColor, COLORS.boot);
    const shoeStyle = appearance.shoeStyle || "boots";

    Rig.withSavedContext(ctx, function () {
      ctx.translate(leg.hip.x, leg.hip.y);
      ctx.rotate(hipAngle);
      drawSegment(ctx, leg.upperLength, 17 * metrics.proportions.legScale, pants, COLORS.denimLight);
      ctx.translate(0, -leg.upperLength);
      ctx.rotate(kneeAngle);
      drawSegment(ctx, leg.lowerLength, 14 * metrics.proportions.legScale, pants, COLORS.denimLight);
      ctx.translate(0, -leg.lowerLength);
      ctx.rotate(ankleAngle);
      drawBoot(ctx, leg, side, shoe, shoeStyle);
    });
  }

  function drawArm(ctx, metrics, pose, side, appearance) {
    const shoulder = metrics.shoulders[side];
    const arm = metrics.arms[side];
    const shoulderAngle = pose.angles[side + "Shoulder"] * Math.PI / 180;
    const elbowAngle = pose.angles[side + "Elbow"] * Math.PI / 180;
    const skin = safeColor(appearance.skinTone, COLORS.skin);
    const shirt = safeColor(appearance.shirtColor, COLORS.shirt);

    Rig.withSavedContext(ctx, function () {
      ctx.translate(shoulder.x, shoulder.y);
      ctx.rotate(shoulderAngle);
      drawSegment(ctx, arm.upperLength, 13 * metrics.proportions.armScale, shirt, COLORS.shirtLight);
      ctx.translate(0, -arm.upperLength);
      ctx.rotate(elbowAngle);
      drawSegment(ctx, arm.lowerLength, 11 * metrics.proportions.armScale, skin, COLORS.skinShade);
      ctx.translate(0, -arm.lowerLength);
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(0, -arm.handRadius * 0.3, arm.handRadius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawTorso(ctx, metrics, appearance) {
    const m = metrics.torso;
    const shirt = safeColor(appearance.shirtColor, COLORS.shirt);
    const denim = safeColor(appearance.pantsColor, COLORS.denim);
    const halfW = m.width / 2;

    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.72, 0);
    ctx.lineTo(halfW * 0.72, 0);
    ctx.lineTo(halfW, m.length - 8);
    ctx.quadraticCurveTo(0, m.length + 8, -halfW, m.length - 8);
    ctx.closePath();
    ctx.fill();

    // Simple check pattern on the shirt.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.72, 0);
    ctx.lineTo(halfW * 0.72, 0);
    ctx.lineTo(halfW, m.length - 8);
    ctx.quadraticCurveTo(0, m.length + 8, -halfW, m.length - 8);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = COLORS.shirtLight;
    ctx.lineWidth = 2;
    for (let x = -halfW; x <= halfW; x += 9) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, m.length + 5); ctx.stroke();
    }
    for (let y = 0; y <= m.length + 5; y += 9) {
      ctx.beginPath(); ctx.moveTo(-halfW, y); ctx.lineTo(halfW, y); ctx.stroke();
    }
    ctx.restore();

    // Denim bib and straps.
    ctx.fillStyle = denim;
    roundedRect(ctx, -halfW * 0.66, 0, m.width * 0.66, 25, 5, true);
    ctx.strokeStyle = COLORS.denimLight;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.58, 17);
    ctx.lineTo(-halfW * 0.28, m.length - 7);
    ctx.moveTo(halfW * 0.58, 17);
    ctx.lineTo(halfW * 0.28, m.length - 7);
    ctx.stroke();
    ctx.fillStyle = "#d7b46b";
    ctx.beginPath();
    ctx.arc(-halfW * 0.58, 17, 2.4, 0, Math.PI * 2);
    ctx.arc(halfW * 0.58, 17, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHead(ctx, metrics, pose, appearance) {
    const head = metrics.head;
    const skin = safeColor(appearance.skinTone, COLORS.skin);
    const hair = safeColor(appearance.hairColor, COLORS.hair);
    const expression = appearance.expression || pose.expression || "happy";
    const r = head.radius;

    Rig.withSavedContext(ctx, function () {
      ctx.translate(head.x, head.y);
      ctx.rotate(pose.angles.head * Math.PI / 180);

      // Ears and face.
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(-r * 0.92, 0, r * 0.22, r * 0.34, 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.92, 0, r * 0.22, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Hair at the sides/back.
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 1.02, Math.PI, Math.PI * 2);
      ctx.lineTo(r * 0.83, -r * 0.15);
      ctx.quadraticCurveTo(r * 0.55, r * 0.35, r * 0.2, r * 0.45);
      ctx.quadraticCurveTo(-r * 0.35, r * 0.5, -r * 0.83, -r * 0.12);
      ctx.closePath();
      ctx.fill();

      // Face details.
      ctx.fillStyle = COLORS.eye;
      ctx.beginPath();
      ctx.arc(-r * 0.36, r * 0.05, 2.1, 0, Math.PI * 2);
      ctx.arc(r * 0.36, r * 0.05, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.hatShade;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, r * 0.25); ctx.lineTo(-r * 0.2, r * 0.29);
      ctx.moveTo(r * 0.2, r * 0.29); ctx.lineTo(r * 0.52, r * 0.25);
      ctx.stroke();
      ctx.strokeStyle = COLORS.skinShade;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.02); ctx.lineTo(-2, -r * 0.2); ctx.stroke();

      ctx.strokeStyle = "#8b4d3d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (expression === "sad") {
        ctx.arc(0, -r * 0.38, r * 0.22, Math.PI * 1.12, Math.PI * 1.88);
      } else if (expression === "surprised") {
        ctx.ellipse(0, -r * 0.34, r * 0.12, r * 0.18, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(0, -r * 0.48, r * 0.25, 0.15, Math.PI - 0.15);
      }
      ctx.stroke();

      // Straw/cowboy-inspired farmer hat.
      ctx.fillStyle = COLORS.hat;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.82, r * 1.32, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.hatShade;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.82);
      ctx.quadraticCurveTo(-r * 0.68, r * 1.65, 0, r * 1.7);
      ctx.quadraticCurveTo(r * 0.68, r * 1.65, r * 0.72, r * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COLORS.hat;
      ctx.beginPath();
      ctx.ellipse(0, r * 1.02, r * 0.72, r * 0.16, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9d6d32";
      ctx.fillRect(-r * 0.7, r * 0.77, r * 1.4, 3);
    });
  }

  function drawNeck(ctx, metrics, appearance) {
    const skin = safeColor(appearance.skinTone, COLORS.skin);
    ctx.fillStyle = skin;
    roundedRect(ctx, -7, 0, 14, metrics.neck.length + 3, 4, true);
  }

  function mergeAppearance(input) {
    const a = input && typeof input === "object" ? input : {};
    return {
      skinTone: safeColor(a.skinTone, COLORS.skin),
      hairColor: safeColor(a.hairColor, COLORS.hair),
      shirtColor: safeColor(a.shirtColor, COLORS.shirt),
      pantsColor: safeColor(a.pantsColor, COLORS.denim),
      shoeColor: safeColor(a.shoeColor, COLORS.boot),
      shoeStyle: a.shoeStyle === "shoes" ? "shoes" : "boots",
      expression: typeof a.expression === "string" ? a.expression : "happy"
    };
  }

  function renderCharacter(ctx, options) {
    if (!ctx || typeof ctx.save !== "function") return;
    const opts = options && typeof options === "object" ? options : {};
    const proportions = Rig.normalizeProportions(opts.proportions);
    const metrics = Rig.buildSkeletonMetrics(proportions);
    const pose = Rig.normalizePose(opts.pose);
    const appearance = mergeAppearance(opts.appearance);

    Rig.withSavedContext(ctx, function () {
      ctx.translate(pose.root.x, pose.root.y);
      ctx.rotate(pose.root.rotation * Math.PI / 180);
      const scale = Math.max(0.1, Math.min(4, Number.isFinite(Number(opts.scale)) ? Number(opts.scale) : 1));
      ctx.scale(scale, scale);

      // Root coordinates use y-up; flip the canvas coordinate system for natural joint math.
      ctx.scale(1, -1);

      // Legs stay anchored to the shared pelvis/ground reference.
      drawLeg(ctx, metrics, pose, "left", appearance);
      drawLeg(ctx, metrics, pose, "right", appearance);

      // Torso pivot is the pelvis. Arms, neck and head inherit torso rotation.
      Rig.withSavedContext(ctx, function () {
        ctx.translate(metrics.pelvis.x, metrics.pelvis.y);
        ctx.rotate(pose.angles.torso * Math.PI / 180);

        if (!pose.depth.leftArmInFront) drawArm(ctx, metrics, pose, "left", appearance);
        if (!pose.depth.rightArmInFront) drawArm(ctx, metrics, pose, "right", appearance);

        drawTorso(ctx, metrics, appearance);
        Rig.withSavedContext(ctx, function () {
          ctx.translate(0, metrics.torso.length);
          drawNeck(ctx, metrics, appearance);
        });
        drawHead(ctx, metrics, pose, appearance);

        if (pose.depth.leftArmInFront) drawArm(ctx, metrics, pose, "left", appearance);
        if (pose.depth.rightArmInFront) drawArm(ctx, metrics, pose, "right", appearance);
      });
    });

    return { metrics, pose, appearance };
  }

  global.CharacterRenderer = Object.freeze({
    renderCharacter,
    mergeAppearance
  });
})(window);
