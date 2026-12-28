/* BooterSpace Character Renderer
 * - Phase 3: polished, expressive, multi-character 2D renderer.
 * - Procedural Canvas artwork; preserves the existing CharacterRenderer API.
 * - Requires character-rig.js to be loaded first.
 *
 * Usage:
 *   CharacterRenderer.renderCharacter(ctx, {
 *     pose,
 *     proportions,
 *     scale: 1,
 *     appearance: {
 *       preset: "farmer" | "gardener" | "beekeeper" | "chef" | "explorer",
 *       expression: "happy" | "sad" | "angry" | "surprised" | "thinking" | "winking" | "shocked" | "confident" | "sleepy",
 *       // Any palette key below can also be overridden individually:
 *       skinTone, shirtColor, pantsColor, hatColor, hairColor, shoeColor, ...
 *     }
 *   });
 */
(function (global) {
  "use strict";

  const Rig = global.CharacterRig;
  if (!Rig) {
    throw new Error("CharacterRig is missing. Load character-rig.js first.");
  }

  // ---------------------------------------------------------------------------
  // Base Palette & Constants
  // ---------------------------------------------------------------------------
  const C = Object.freeze({
    ink: "#49352f",
    skin: "#efbd98",
    skinShade: "#ce9270",
    skinLight: "#ffdbc0",
    hair: "#65412f",
    hairLight: "#8a5c3d",
    hat: "#e7bd69",
    hatLight: "#f6d58d",
    hatDark: "#a8753e",
    shirt: "#d95f55",
    shirtLight: "#f28c79",
    shirtDark: "#a94343",
    denim: "#3976a8",
    denimLight: "#70a5d0",
    denimDark: "#244d72",
    stitch: "#e8c88a",
    boot: "#70472f",
    bootLight: "#a8754d",
    bootDark: "#42291f",
    eye: "#2f83c7",
    white: "#fff8ed",
    cheek: "#df8c80",
    mouth: "#87433d"
  });

  const VALID_EXPRESSIONS = Object.freeze([
    "happy",
    "sad",
    "angry",
    "surprised",
    "thinking",
    "winking",
    "shocked",
    "confident",
    "sleepy"
  ]);

  // ---------------------------------------------------------------------------
  // Character Presets
  // ---------------------------------------------------------------------------
  const PRESETS = Object.freeze({
    farmer: {
      name: "Farmer",
      skin: C.skin,
      skinShade: C.skinShade,
      skinLight: C.skinLight,
      hair: C.hair,
      hairLight: C.hairLight,
      hat: C.hat,
      hatLight: C.hatLight,
      hatDark: C.hatDark,
      shirtColor: C.shirt,
      shirtHighlight: C.shirtLight,
      shirtDark: C.shirtDark,
      pantsColor: C.denim,
      denimHighlight: C.denimLight,
      denimDark: C.denimDark,
      stitch: C.stitch,
      shoeColor: C.boot,
      shoeHighlight: C.bootLight,
      shoeDark: C.bootDark,
      eyeColor: C.eye,
      cheek: C.cheek,
      hatStyle: "straw",
      outfitStyle: "overalls",
      shirtPattern: "plaid",
      hairStyle: "short",
      hasBeard: true,
      hasMoustache: true,
      hasGlasses: false
    },
    gardener: {
      name: "Gardener",
      skin: "#f3c7a7",
      skinShade: "#d69e7d",
      skinLight: "#ffe3cf",
      hair: "#7a3b2a",
      hairLight: "#a8563c",
      hat: "#7ea16b",
      hatLight: "#9fc489",
      hatDark: "#537043",
      shirtColor: "#f0e6d2",
      shirtHighlight: "#fffaf0",
      shirtDark: "#cbbba0",
      pantsColor: "#6f8a5e",
      denimHighlight: "#92ad80",
      denimDark: "#495e3d",
      stitch: "#e5d5a8",
      shoeColor: "#5c4a3a",
      shoeHighlight: "#8a725d",
      shoeDark: "#362b21",
      eyeColor: "#468259",
      cheek: "#e6938a",
      hatStyle: "sunhat",
      outfitStyle: "apron",
      shirtPattern: "solid",
      hairStyle: "bob",
      hasBeard: false,
      hasMoustache: false,
      hasGlasses: true
    },
    beekeeper: {
      name: "Beekeeper",
      skin: "#d69e72",
      skinShade: "#b37c54",
      skinLight: "#f0c29e",
      hair: "#2e2420",
      hairLight: "#4f3e37",
      hat: "#f4edd8",
      hatLight: "#ffffff",
      hatDark: "#c9bea0",
      shirtColor: "#f5f1e6",
      shirtHighlight: "#ffffff",
      shirtDark: "#d4cdbd",
      pantsColor: "#d9cfba",
      denimHighlight: "#ede5d3",
      denimDark: "#a69b85",
      stitch: "#d9a441",
      shoeColor: "#4e3e33",
      shoeHighlight: "#786252",
      shoeDark: "#2b211a",
      eyeColor: "#4b3629",
      cheek: "#d48377",
      hatStyle: "beekeeper",
      outfitStyle: "overalls",
      shirtPattern: "solid",
      hairStyle: "short",
      hasBeard: false,
      hasMoustache: true,
      hasGlasses: false
    },
    chef: {
      name: "Chef",
      skin: "#e8b48e",
      skinShade: "#c78b63",
      skinLight: "#ffd5b5",
      hair: "#3c2a24",
      hairLight: "#61463c",
      hat: "#fffdf7",
      hatLight: "#ffffff",
      hatDark: "#d9d2c5",
      shirtColor: "#fffdf7",
      shirtHighlight: "#ffffff",
      shirtDark: "#d6cfc2",
      pantsColor: "#3e4652",
      denimHighlight: "#5d6878",
      denimDark: "#242930",
      stitch: "#d95f55",
      shoeColor: "#2d2926",
      shoeHighlight: "#524c47",
      shoeDark: "#171412",
      eyeColor: "#5c4033",
      cheek: "#de8a7e",
      hatStyle: "toque",
      outfitStyle: "chef",
      shirtPattern: "solid",
      hairStyle: "short",
      hasBeard: false,
      hasMoustache: true,
      hasGlasses: false
    },
    explorer: {
      name: "Explorer",
      skin: "#b87c56",
      skinShade: "#8f5b3c",
      skinLight: "#d99e77",
      hair: "#241b18",
      hairLight: "#453630",
      hat: "#8c6d46",
      hatLight: "#b59164",
      hatDark: "#5e4629",
      shirtColor: "#c4a77d",
      shirtHighlight: "#e3cca6",
      shirtDark: "#967b56",
      pantsColor: "#596348",
      denimHighlight: "#7b8766",
      denimDark: "#39402e",
      stitch: "#f0d48f",
      shoeColor: "#4a3321",
      shoeHighlight: "#755338",
      shoeDark: "#2b1c11",
      eyeColor: "#3d2b1f",
      cheek: "#b86b5e",
      hatStyle: "fedora",
      outfitStyle: "explorer",
      shirtPattern: "solid",
      hairStyle: "short",
      hasBeard: true,
      hasMoustache: true,
      hasGlasses: false
    }
  });

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function color(v, fallback) {
    return typeof v === "string" && v.trim() ? v : fallback;
  }

  // ---------------------------------------------------------------------------
  // Drawing Primitives
  // ---------------------------------------------------------------------------
  function path(ctx, build, fill, stroke = C.ink, width = 2) {
    ctx.beginPath();
    build();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  function rr(ctx, x, y, w, h, r, fill, stroke = C.ink, lw = 2) {
    const rad = clamp(r || 0, 0, Math.min(Math.abs(w), Math.abs(h)) / 2);
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, rad);
    } else {
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke = C.ink, lw = 1.8, rotation = 0) {
    path(ctx, () => ctx.ellipse(x, y, rx, ry, rotation, 0, TAU), fill, stroke, lw);
  }

  function line(ctx, pts, stroke, width = 2) {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  function organicLimb(ctx, x, y, length, width, fill, highlight) {
    const w = width;
    const L = length;

    // Continuous tapered silhouette
    path(
      ctx,
      () => {
        ctx.moveTo(-w * 0.72, 2);
        ctx.bezierCurveTo(-w * 1.12, -L * 0.18, -w * 0.72, -L * 0.72, -w * 0.48, -L);
        ctx.quadraticCurveTo(0, -L - w * 0.1, w * 0.48, -L);
        ctx.bezierCurveTo(w * 0.76, -L * 0.72, w * 1.1, -L * 0.18, w * 0.72, 2);
        ctx.quadraticCurveTo(0, w * 0.3, -w * 0.72, 2);
        ctx.closePath();
      },
      fill,
      C.ink,
      2.1
    );

    // Subtle directional highlight
    path(
      ctx,
      () => {
        ctx.moveTo(-w * 0.42, -w * 0.12);
        ctx.bezierCurveTo(-w * 0.58, -L * 0.25, -w * 0.2, -L * 0.74, -w * 0.16, -L * 0.88);
        ctx.quadraticCurveTo(w * 0.02, -L * 0.93, w * 0.2, -L * 0.8);
        ctx.bezierCurveTo(w * 0.03, -L * 0.46, w * 0.14, -L * 0.2, -w * 0.08, -w * 0.05);
        ctx.closePath();
      },
      highlight,
      null,
      0
    );

    // Soft contour crease
    path(
      ctx,
      () => {
        ctx.moveTo(-w * 0.48, -L * 0.76);
        ctx.quadraticCurveTo(0, -L * 0.69, w * 0.48, -L * 0.76);
      },
      null,
      "rgba(65, 43, 36, 0.42)",
      1.1
    );
  }

  // ---------------------------------------------------------------------------
  // Body Parts: Legs, Boots, Arms, Hands
  // ---------------------------------------------------------------------------
  function drawBoot(ctx, leg, side, a) {
    const dir = side === "left" ? -1 : 1;
    const w = leg.footLength;
    const h = leg.footHeight;
    const x = dir < 0 ? -w : 0;

    rr(ctx, x, 0, w, h + 2, 4, a.shoeColor, C.ink, 2);
    // Toe cap highlight
    ellipse(
      ctx,
      dir < 0 ? x + 3 : x + w - 3,
      h * 0.48,
      Math.max(4, w * 0.22),
      h * 0.43,
      a.shoeHighlight,
      C.ink,
      1.2
    );
    // Sole
    line(ctx, [[x + 2, 2], [x + w - 2, 2]], a.shoeDark, 2);
    // Tongue / cuff strap
    rr(ctx, dir < 0 ? x + w * 0.55 : x + w * 0.16, h + 1, w * 0.29, 5, 2, a.shoeColor, C.ink, 1.3);
    line(ctx, [[x + w * 0.57, h + 3], [x + w * 0.79, h + 3]], a.stitch, 1);
  }

  function drawLeg(ctx, m, pose, side, a) {
    const leg = m.legs[side];
    const p = pose.angles;
    const hs = (p[side + "Hip"] * Math.PI) / 180;
    const ks = (p[side + "Knee"] * Math.PI) / 180;
    const as = (p[side + "Ankle"] * Math.PI) / 180;

    Rig.withSavedContext(ctx, () => {
      ctx.translate(leg.hip.x, leg.hip.y);
      ctx.rotate(hs);
      organicLimb(ctx, 0, 0, leg.upperLength, 10.5 * m.proportions.legScale, a.pantsColor, a.denimHighlight);
      line(ctx, [[-2, -7], [-2, -leg.upperLength + 5]], a.denimHighlight, 1.5);
      ellipse(
        ctx,
        0,
        -leg.upperLength + 2,
        8.8 * m.proportions.legScale,
        7.5 * m.proportions.legScale,
        a.pantsColor,
        C.ink,
        1.4
      );

      ctx.translate(0, -leg.upperLength);
      ctx.rotate(ks);
      organicLimb(ctx, 0, 0, leg.lowerLength, 9.2 * m.proportions.legScale, a.pantsColor, a.denimHighlight);
      line(ctx, [[-2, -5], [-2, -leg.lowerLength + 5]], a.denimHighlight, 1.3);
      ellipse(
        ctx,
        0,
        -leg.lowerLength + 2,
        7.6 * m.proportions.legScale,
        6.5 * m.proportions.legScale,
        a.pantsColor,
        C.ink,
        1.2
      );

      ctx.translate(0, -leg.lowerLength);
      ctx.rotate(as);
      drawBoot(ctx, leg, side, a);
    });
  }

  function drawHand(ctx, r, a, side) {
    ellipse(ctx, 0, -r * 0.25, r * 0.82, r * 0.9, a.skin, C.ink, 1.7);
    const sign = side === "left" ? -1 : 1;
    // Thumb
    path(
      ctx,
      () => {
        ctx.moveTo(sign * r * 0.48, -r * 0.2);
        ctx.quadraticCurveTo(sign * r * 1.2, -r * 0.3, sign * r * 0.82, -r * 0.75);
      },
      null,
      a.skinShade,
      2.5
    );
    // Curved fingers
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * r * 0.36;
      path(
        ctx,
        () => {
          ctx.moveTo(x, -r * 0.72);
          ctx.quadraticCurveTo(x + r * 0.05, -r * 1.12, x + r * 0.18, -r * 0.92);
        },
        null,
        C.ink,
        1
      );
    }
  }

  function drawArm(ctx, m, pose, side, a) {
    const sh = m.shoulders[side];
    const arm = m.arms[side];
    const p = pose.angles;

    Rig.withSavedContext(ctx, () => {
      ctx.translate(sh.x, sh.y);
      ctx.rotate((p[side + "Shoulder"] * Math.PI) / 180);
      organicLimb(ctx, 0, 0, arm.upperLength, 10 * m.proportions.armScale, a.shirtColor, a.shirtHighlight);
      line(ctx, [[-3, -5], [-3, -arm.upperLength + 4]], a.shirtHighlight, 1.4);
      ellipse(
        ctx,
        0,
        -arm.upperLength + 1,
        8.1 * m.proportions.armScale,
        7.2 * m.proportions.armScale,
        a.shirtColor,
        C.ink,
        1.2
      );

      ctx.translate(0, -arm.upperLength);
      ctx.rotate((p[side + "Elbow"] * Math.PI) / 180);
      organicLimb(ctx, 0, 0, arm.lowerLength, 7.8 * m.proportions.armScale, a.skin, a.skinLight);
      ellipse(
        ctx,
        0,
        -arm.lowerLength + 1,
        7.2 * m.proportions.armScale,
        6.3 * m.proportions.armScale,
        a.skin,
        C.ink,
        1.1
      );

      ctx.translate(0, -arm.lowerLength);
      drawHand(ctx, arm.handRadius, a, side);
    });
  }

  // ---------------------------------------------------------------------------
  // Torso & Outfits
  // ---------------------------------------------------------------------------
  function drawShirtPattern(ctx, t, a) {
    if (a.shirtPattern !== "plaid") return;
    const hw = t.width / 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-hw * 0.72, 0);
    ctx.lineTo(hw * 0.72, 0);
    ctx.lineTo(hw, t.length - 8);
    ctx.quadraticCurveTo(0, t.length + 8, -hw, t.length - 8);
    ctx.closePath();
    ctx.clip();

    ctx.strokeStyle = "rgba(255, 224, 190, 0.62)";
    ctx.lineWidth = 2;
    for (let x = -hw; x <= hw; x += 9) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, t.length + 8);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(111, 40, 45, 0.28)";
    ctx.lineWidth = 1.7;
    for (let y = 5; y < t.length + 5; y += 9) {
      ctx.beginPath();
      ctx.moveTo(-hw, y);
      ctx.lineTo(hw, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTorso(ctx, m, a) {
    const t = m.torso;
    const hw = t.width / 2;

    // Base shirt shape
    path(
      ctx,
      () => {
        ctx.moveTo(-hw * 0.72, 0);
        ctx.quadraticCurveTo(-hw * 0.9, t.length * 0.5, -hw, t.length - 8);
        ctx.quadraticCurveTo(0, t.length + 8, hw, t.length - 8);
        ctx.quadraticCurveTo(hw * 0.9, t.length * 0.5, hw * 0.72, 0);
        ctx.closePath();
      },
      a.shirtColor,
      C.ink,
      2.5
    );

    drawShirtPattern(ctx, t, a);

    // Collar & placket
    path(
      ctx,
      () => {
        ctx.moveTo(-9, t.length - 3);
        ctx.lineTo(0, t.length - 12);
        ctx.lineTo(9, t.length - 3);
        ctx.lineTo(5, t.length - 17);
        ctx.lineTo(-5, t.length - 17);
        ctx.closePath();
      },
      a.shirtHighlight,
      C.ink,
      1.5
    );
    line(ctx, [[0, 7], [0, t.length - 13]], a.shirtDark, 2);

    if (a.outfitStyle === "overalls") {
      for (let y = 18; y < t.length - 13; y += 10) {
        ellipse(ctx, 1, y, 1.5, 1.5, a.stitch, null, 0);
      }
      // Bib
      path(
        ctx,
        () => {
          ctx.moveTo(-hw * 0.58, 5);
          ctx.quadraticCurveTo(0, 1, hw * 0.58, 5);
          ctx.lineTo(hw * 0.49, 29);
          ctx.quadraticCurveTo(0, 34, -hw * 0.49, 29);
          ctx.closePath();
        },
        a.pantsColor,
        C.ink,
        2
      );
      rr(ctx, -9, 10, 18, 12, 3, a.denimHighlight, a.denimDark, 1.3);
      line(ctx, [[-6, 19], [6, 19]], a.stitch, 1);
      // Straps
      for (const s of [-1, 1]) {
        path(
          ctx,
          () => {
            ctx.moveTo(s * hw * 0.56, 8);
            ctx.quadraticCurveTo(s * hw * 0.48, 22, s * hw * 0.28, t.length - 7);
            ctx.lineTo(s * hw * 0.12, t.length - 9);
            ctx.quadraticCurveTo(s * hw * 0.3, 20, s * hw * 0.38, 8);
            ctx.closePath();
          },
          a.pantsColor,
          a.denimDark,
          1.8
        );
        line(ctx, [[s * hw * 0.43, 12], [s * hw * 0.25, t.length - 10]], a.denimHighlight, 1.7);
        rr(ctx, s * hw * 0.48 - 3, 8, 6, 6, 1, a.stitch, a.denimDark, 1);
      }
    } else if (a.outfitStyle === "apron") {
      // Gardening apron
      path(
        ctx,
        () => {
          ctx.moveTo(-hw * 0.52, 2);
          ctx.lineTo(hw * 0.52, 2);
          ctx.lineTo(hw * 0.42, t.length - 14);
          ctx.lineTo(-hw * 0.42, t.length - 14);
          ctx.closePath();
        },
        a.pantsColor,
        C.ink,
        1.8
      );
      rr(ctx, -10, 8, 20, 11, 2, a.denimHighlight, a.denimDark, 1.2);
      // Neck strap
      path(
        ctx,
        () => {
          ctx.moveTo(-hw * 0.32, t.length - 14);
          ctx.quadraticCurveTo(0, t.length - 2, hw * 0.32, t.length - 14);
        },
        null,
        a.denimDark,
        2.5
      );
    } else if (a.outfitStyle === "chef") {
      // Double-breasted buttons
      for (let y = 14; y < t.length - 10; y += 9) {
        ellipse(ctx, -6, y, 2, 2, a.pantsColor, C.ink, 0.8);
        ellipse(ctx, 6, y, 2, 2, a.pantsColor, C.ink, 0.8);
      }
      // Neckerchief
      path(
        ctx,
        () => {
          ctx.moveTo(-9, t.length - 4);
          ctx.lineTo(0, t.length - 14);
          ctx.lineTo(9, t.length - 4);
          ctx.closePath();
        },
        a.stitch,
        C.ink,
        1.3
      );
    } else if (a.outfitStyle === "explorer") {
      // Belt and buckle
      rr(ctx, -hw * 0.72, 2, hw * 1.44, 6, 2, a.shoeDark, C.ink, 1.4);
      rr(ctx, -5, 1.5, 10, 7, 1.5, a.stitch, a.ink, 1.2);
      // Chest pockets
      rr(ctx, -hw * 0.56, t.length - 22, 11, 10, 2, a.shirtHighlight, C.ink, 1.2);
      rr(ctx, hw * 0.56 - 11, t.length - 22, 11, 10, 2, a.shirtHighlight, C.ink, 1.2);
    }

    // Waistband and side seams
    line(ctx, [[-hw * 0.65, 1], [hw * 0.65, 1]], a.denimHighlight, 2);
    line(ctx, [[-hw * 0.73, 7], [-hw * 0.73, 20]], a.denimDark, 1.4);
    line(ctx, [[hw * 0.73, 7], [hw * 0.73, 20]], a.denimDark, 1.4);
  }

  function drawNeck(ctx, m, a) {
    rr(ctx, -7, 0, 14, m.neck.length + 4, 4, a.skin, C.ink, 1.7);
    ellipse(ctx, 0, m.neck.length + 2, 6, 2.5, a.skinLight, null, 0);
  }

  // ---------------------------------------------------------------------------
  // Head, Hair, Expressions & Hats
  // ---------------------------------------------------------------------------
  function drawHairBack(ctx, r, a) {
    if (a.hairStyle === "bob") {
      path(
        ctx,
        () => {
          ctx.moveTo(-r * 0.96, r * 0.52);
          ctx.quadraticCurveTo(-r * 1.25, -r * 0.1, -r * 1.05, -r * 0.78);
          ctx.quadraticCurveTo(0, -r * 1.05, r * 1.05, -r * 0.78);
          ctx.quadraticCurveTo(r * 1.25, -r * 0.1, r * 0.96, r * 0.52);
          ctx.closePath();
        },
        a.hair,
        C.ink,
        1.8
      );
    } else {
      path(
        ctx,
        () => {
          ctx.moveTo(-r * 0.82, r * 0.48);
          ctx.quadraticCurveTo(-r * 1.12, r * 0.18, -r * 0.94, -r * 0.42);
          ctx.quadraticCurveTo(-r * 0.82, -r * 0.96, -r * 0.25, -r * 1.02);
          ctx.quadraticCurveTo(r * 0.48, -r * 1.08, r * 0.91, -r * 0.52);
          ctx.quadraticCurveTo(r * 1.12, r * 0.08, r * 0.82, r * 0.48);
          ctx.closePath();
        },
        a.hair,
        C.ink,
        1.8
      );
    }
  }

  function drawEye(ctx, x, y, r, expression, eyeColor) {
    const wink = expression === "winking" && x > 0;
    const closed = expression === "sleepy" || wink;
    if (closed) {
      path(
        ctx,
        () => {
          ctx.moveTo(x - r * 1.1, y);
          ctx.quadraticCurveTo(x, y - r * 0.48, x + r * 1.1, y);
        },
        null,
        C.ink,
        2.6
      );
      return;
    }

    const eyeScale = expression === "shocked" || expression === "surprised" ? 1.18 : 1;
    ellipse(ctx, x, y, r * 1.16 * eyeScale, r * 1.42 * eyeScale, C.white, C.ink, 1.45);
    const lookX = expression === "thinking" ? r * 0.34 : r * 0.12;
    const lookY = expression === "thinking" ? r * 0.25 : -r * 0.05;
    ellipse(ctx, x + lookX, y + lookY, r * 0.56, r * 0.86, eyeColor, C.ink, 0.6);
    ellipse(ctx, x + lookX + r * 0.16, y + lookY + r * 0.43, r * 0.2, r * 0.24, "#ffffff", null, 0);
  }

  function drawHat(ctx, r, a) {
    switch (a.hatStyle) {
      case "sunhat":
        ellipse(ctx, 0, r * 0.78, r * 1.42, r * 0.22, a.hatDark, C.ink, 1.8);
        ellipse(ctx, 0, r * 0.81, r * 1.32, r * 0.14, a.hat, a.hatDark, 1);
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.72, r * 0.8);
            ctx.quadraticCurveTo(-r * 0.68, r * 1.45, 0, r * 1.52);
            ctx.quadraticCurveTo(r * 0.68, r * 1.45, r * 0.72, r * 0.8);
            ctx.closePath();
          },
          a.hat,
          C.ink,
          2
        );
        rr(ctx, -r * 0.68, r * 0.77, r * 1.36, 5, 2, a.stitch, a.hatDark, 1);
        break;

      case "beekeeper":
        // Wide helmet + veil hint
        ellipse(ctx, 0, r * 0.76, r * 1.38, r * 0.2, a.hatDark, C.ink, 1.8);
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.75, r * 0.78);
            ctx.quadraticCurveTo(-r * 0.7, r * 1.52, 0, r * 1.58);
            ctx.quadraticCurveTo(r * 0.7, r * 1.52, r * 0.75, r * 0.78);
            ctx.closePath();
          },
          a.hat,
          C.ink,
          2
        );
        rr(ctx, -r * 0.72, r * 0.75, r * 1.44, 5, 2, a.hatDark, C.ink, 1);
        // Subtle mesh band
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 1.0, r * 0.68);
            ctx.lineTo(r * 1.0, r * 0.68);
          },
          null,
          "rgba(60, 50, 40, 0.35)",
          3
        );
        break;

      case "toque":
        // Chef hat base + puffy crown
        rr(ctx, -r * 0.68, r * 0.72, r * 1.36, r * 0.55, 4, a.hat, C.ink, 1.8);
        ellipse(ctx, -r * 0.42, r * 1.48, r * 0.42, r * 0.34, a.hat, C.ink, 1.6);
        ellipse(ctx, r * 0.42, r * 1.48, r * 0.42, r * 0.34, a.hat, C.ink, 1.6);
        ellipse(ctx, 0, r * 1.62, r * 0.52, r * 0.38, a.hat, C.ink, 1.6);
        line(ctx, [[-r * 0.62, r * 0.92], [r * 0.62, r * 0.92]], a.hatDark, 1.3);
        break;

      case "fedora":
        ellipse(ctx, 0, r * 0.78, r * 1.32, r * 0.18, a.hatDark, C.ink, 1.8);
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.7, r * 0.79);
            ctx.quadraticCurveTo(-r * 0.62, r * 1.46, -r * 0.25, r * 1.5);
            ctx.lineTo(0, r * 1.38);
            ctx.lineTo(r * 0.25, r * 1.5);
            ctx.quadraticCurveTo(r * 0.62, r * 1.46, r * 0.7, r * 0.79);
            ctx.closePath();
          },
          a.hat,
          C.ink,
          2
        );
        rr(ctx, -r * 0.66, r * 0.77, r * 1.32, 5, 2, a.hatDark, C.ink, 1);
        rr(ctx, r * 0.2, r * 0.78, r * 0.18, 5, 1, a.stitch, a.hatDark, 1);
        break;

      case "straw":
      default:
        ellipse(ctx, 0, r * 0.78, r * 1.28, r * 0.2, a.hatDark, C.ink, 1.8);
        ellipse(ctx, 0, r * 0.81, r * 1.18, r * 0.13, a.hat, a.hatDark, 1);
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.69, r * 0.79);
            ctx.quadraticCurveTo(-r * 0.73, r * 1.48, -r * 0.34, r * 1.62);
            ctx.quadraticCurveTo(0, r * 1.75, r * 0.34, r * 1.62);
            ctx.quadraticCurveTo(r * 0.73, r * 1.48, r * 0.69, r * 0.79);
            ctx.closePath();
          },
          a.hat,
          C.ink,
          2
        );
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.62, r * 0.99);
            ctx.quadraticCurveTo(0, r * 1.15, r * 0.62, r * 0.99);
          },
          null,
          a.hatDark,
          1.5
        );
        rr(ctx, -r * 0.65, r * 0.77, r * 1.3, 5, 2, a.hatDark, C.ink, 1);
        for (let i = -2; i <= 2; i++) {
          line(ctx, [[i * r * 0.19, r * 1.18], [i * r * 0.17, r * 1.47]], "rgba(255,245,205,.5)", 1);
        }
        rr(ctx, -r * 0.1, r * 0.79, r * 0.2, 5, 1, a.stitch, a.hatDark, 1);
        break;
    }
  }

  function drawHead(ctx, m, pose, a) {
    const h = m.head;
    const r = h.radius;
    const expression = a.expression;

    Rig.withSavedContext(ctx, () => {
      ctx.translate(h.x, h.y);
      ctx.rotate((pose.angles.head * Math.PI) / 180);

      drawHairBack(ctx, r, a);

      // Face silhouette and soft lower-face shading
      ellipse(ctx, 0, -r * 0.015, r * 0.86, r * 1.02, a.skin, C.ink, 2.4);
      path(
        ctx,
        () => {
          ctx.moveTo(-r * 0.67, -r * 0.32);
          ctx.quadraticCurveTo(0, -r * 1.12, r * 0.67, -r * 0.32);
          ctx.quadraticCurveTo(r * 0.45, -r * 0.91, 0, -r * 0.91);
          ctx.quadraticCurveTo(-r * 0.45, -r * 0.91, -r * 0.67, -r * 0.32);
          ctx.closePath();
        },
        a.skinShade,
        null,
        0
      );

      // Ears
      ellipse(ctx, -r * 0.83, -r * 0.03, r * 0.19, r * 0.27, a.skin, C.ink, 1.5);
      ellipse(ctx, r * 0.83, -r * 0.03, r * 0.19, r * 0.27, a.skin, C.ink, 1.5);
      path(
        ctx,
        () => {
          ctx.moveTo(-r * 0.88, -r * 0.02);
          ctx.quadraticCurveTo(-r * 0.76, r * 0.12, -r * 0.78, -r * 0.13);
        },
        null,
        a.skinShade,
        1.4
      );
      path(
        ctx,
        () => {
          ctx.moveTo(r * 0.88, -r * 0.02);
          ctx.quadraticCurveTo(r * 0.76, r * 0.12, r * 0.78, -r * 0.13);
        },
        null,
        a.skinShade,
        1.4
      );

      // Brows
      const browY = r * 0.34;
      if (expression === "surprised" || expression === "shocked") {
        ellipse(ctx, -r * 0.34, browY + r * 0.1, r * 0.2, r * 0.045, a.hair, null, 0);
        ellipse(ctx, r * 0.34, browY + r * 0.1, r * 0.2, r * 0.045, a.hair, null, 0);
      } else if (expression === "angry") {
        line(ctx, [[-r * 0.56, browY + r * 0.1], [-r * 0.16, browY - r * 0.06]], a.hair, 3.1);
        line(ctx, [[r * 0.16, browY - r * 0.06], [r * 0.56, browY + r * 0.1]], a.hair, 3.1);
      } else {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.57, browY);
            ctx.quadraticCurveTo(-r * 0.36, browY + r * 0.13, -r * 0.15, browY);
          },
          null,
          a.hair,
          3.1
        );
        path(
          ctx,
          () => {
            ctx.moveTo(r * 0.15, browY);
            ctx.quadraticCurveTo(r * 0.36, browY + r * 0.13, r * 0.57, browY);
          },
          null,
          a.hair,
          3.1
        );
      }

      // Eyes
      drawEye(ctx, -r * 0.34, r * 0.13, r * 0.17, expression, a.eyeColor);
      drawEye(ctx, r * 0.34, r * 0.13, r * 0.17, expression, a.eyeColor);

      // Optional glasses
      if (a.hasGlasses) {
        ellipse(ctx, -r * 0.34, r * 0.13, r * 0.27, r * 0.25, null, C.ink, 1.8);
        ellipse(ctx, r * 0.34, r * 0.13, r * 0.27, r * 0.25, null, C.ink, 1.8);
        line(ctx, [[-r * 0.07, r * 0.13], [r * 0.07, r * 0.13]], C.ink, 1.8);
      }

      // Optional beard
      if (a.hasBeard) {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.7, -r * 0.27);
            ctx.quadraticCurveTo(-r * 0.68, -r * 0.67, -r * 0.36, -r * 0.82);
            ctx.quadraticCurveTo(0, -r * 1.02, r * 0.36, -r * 0.82);
            ctx.quadraticCurveTo(r * 0.68, -r * 0.67, r * 0.7, -r * 0.27);
            ctx.quadraticCurveTo(r * 0.48, -r * 0.52, r * 0.27, -r * 0.56);
            ctx.quadraticCurveTo(0, -r * 0.48, -r * 0.27, -r * 0.56);
            ctx.quadraticCurveTo(-r * 0.48, -r * 0.52, -r * 0.7, -r * 0.27);
            ctx.closePath();
          },
          a.hair,
          C.ink,
          1.4
        );
      }

      // Cheeks and nose
      ellipse(ctx, -r * 0.53, -r * 0.27, r * 0.17, r * 0.085, a.cheek, null, 0);
      ellipse(ctx, r * 0.53, -r * 0.27, r * 0.17, r * 0.085, a.cheek, null, 0);
      ellipse(ctx, 0, -r * 0.13, r * 0.105, r * 0.13, a.skinShade, null, 0);
      ellipse(ctx, -r * 0.035, -r * 0.08, r * 0.035, r * 0.045, a.skinLight, null, 0);

      // Optional moustache
      if (a.hasMoustache) {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.06, -r * 0.34);
            ctx.quadraticCurveTo(-r * 0.28, -r * 0.22, -r * 0.47, -r * 0.34);
            ctx.quadraticCurveTo(-r * 0.37, -r * 0.49, -r * 0.17, -r * 0.45);
            ctx.quadraticCurveTo(-r * 0.06, -r * 0.43, 0, -r * 0.37);
            ctx.quadraticCurveTo(r * 0.06, -r * 0.43, r * 0.17, -r * 0.45);
            ctx.quadraticCurveTo(r * 0.37, -r * 0.49, r * 0.47, -r * 0.34);
            ctx.quadraticCurveTo(r * 0.28, -r * 0.22, r * 0.06, -r * 0.34);
            ctx.closePath();
          },
          a.hair,
          C.ink,
          1
        );
      }

      // Expression-specific mouth
      if (expression === "surprised" || expression === "shocked") {
        ellipse(ctx, 0, -r * 0.66, r * 0.09, r * 0.14, C.mouth, C.ink, 1.2);
      } else if (expression === "sad" || expression === "angry") {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.2, -r * 0.67);
            ctx.quadraticCurveTo(0, -r * 0.53, r * 0.2, -r * 0.67);
          },
          null,
          C.mouth,
          2.3
        );
      } else if (expression === "sleepy") {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.18, -r * 0.66);
            ctx.quadraticCurveTo(0, -r * 0.7, r * 0.18, -r * 0.66);
          },
          null,
          C.mouth,
          2
        );
      } else if (expression === "confident") {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.18, -r * 0.65);
            ctx.quadraticCurveTo(r * 0.05, -r * 0.78, r * 0.24, -r * 0.58);
          },
          null,
          C.mouth,
          2.4
        );
      } else {
        path(
          ctx,
          () => {
            ctx.moveTo(-r * 0.22, -r * 0.64);
            ctx.quadraticCurveTo(0, -r * 0.82, r * 0.22, -r * 0.64);
          },
          null,
          C.mouth,
          2.5
        );
      }

      drawHat(ctx, r, a);
    });
  }

  // ---------------------------------------------------------------------------
  // Appearance Normalization & Public API
  // ---------------------------------------------------------------------------
  function normalizeAppearance(input) {
    const x = input && typeof input === "object" ? input : {};
    const presetKey =
      typeof x.preset === "string" && Object.prototype.hasOwnProperty.call(PRESETS, x.preset)
        ? x.preset
        : "farmer";
    const base = PRESETS[presetKey];

    return {
      preset: presetKey,
      skin: color(x.skinTone, base.skin),
      skinShade: color(x.skinShade, base.skinShade),
      skinLight: color(x.skinLight, base.skinLight),
      hair: color(x.hairColor, base.hair),
      hairLight: color(x.hairLight, base.hairLight),
      hat: color(x.hatColor, base.hat),
      hatLight: color(x.hatLight, base.hatLight),
      hatDark: color(x.hatShade, base.hatDark),
      shirtColor: color(x.shirtColor, base.shirtColor),
      shirtHighlight: color(x.shirtHighlight, base.shirtHighlight),
      shirtDark: color(x.shirtDark, base.shirtDark),
      pantsColor: color(x.pantsColor, base.pantsColor),
      denimHighlight: color(x.denimHighlight, base.denimHighlight),
      denimDark: color(x.denimDark, base.denimDark),
      stitch: color(x.stitchColor, base.stitch),
      shoeColor: color(x.shoeColor, base.shoeColor),
      shoeHighlight: color(x.shoeHighlight, base.shoeHighlight),
      shoeDark: color(x.shoeDark, base.shoeDark),
      eyeColor: color(x.eyeColor, base.eyeColor),
      cheek: color(x.cheekColor, base.cheek),
      hatStyle: x.hatStyle || base.hatStyle,
      outfitStyle: x.outfitStyle || base.outfitStyle,
      shirtPattern: x.shirtPattern || base.shirtPattern,
      hairStyle: x.hairStyle || base.hairStyle,
      hasBeard: typeof x.hasBeard === "boolean" ? x.hasBeard : base.hasBeard,
      hasMoustache: typeof x.hasMoustache === "boolean" ? x.hasMoustache : base.hasMoustache,
      hasGlasses: typeof x.hasGlasses === "boolean" ? x.hasGlasses : base.hasGlasses,
      expression: VALID_EXPRESSIONS.includes(x.expression) ? x.expression : "happy"
    };
  }

  function renderCharacter(ctx, options) {
    if (!ctx || typeof ctx.save !== "function") return;
    const o = options && typeof options === "object" ? options : {};
    const proportions = Rig.normalizeProportions(o.proportions);
    const m = Rig.buildSkeletonMetrics(proportions);
    const pose = Rig.normalizePose(o.pose);
    const a = normalizeAppearance(o.appearance);

    Rig.withSavedContext(ctx, () => {
      ctx.translate(pose.root.x, pose.root.y);
      ctx.rotate((pose.root.rotation * Math.PI) / 180);
      const scale = clamp(Number.isFinite(Number(o.scale)) ? Number(o.scale) : 1, 0.1, 4);
      ctx.scale(scale, scale);
      ctx.scale(1, -1);

      drawLeg(ctx, m, pose, "left", a);
      drawLeg(ctx, m, pose, "right", a);

      Rig.withSavedContext(ctx, () => {
        ctx.translate(m.pelvis.x, m.pelvis.y);
        ctx.rotate((pose.angles.torso * Math.PI) / 180);

        if (!pose.depth.leftArmInFront) drawArm(ctx, m, pose, "left", a);
        if (!pose.depth.rightArmInFront) drawArm(ctx, m, pose, "right", a);

        drawTorso(ctx, m, a);

        Rig.withSavedContext(ctx, () => {
          ctx.translate(0, m.torso.length);
          drawNeck(ctx, m, a);
        });

        drawHead(ctx, m, pose, a);

        if (pose.depth.leftArmInFront) drawArm(ctx, m, pose, "left", a);
        if (pose.depth.rightArmInFront) drawArm(ctx, m, pose, "right", a);
      });
    });

    return { metrics: m, pose, appearance: a };
  }

  global.CharacterRenderer = Object.freeze({
    renderCharacter,
    mergeAppearance: normalizeAppearance,
    presets: PRESETS,
    expressions: VALID_EXPRESSIONS
  });
})(window);
