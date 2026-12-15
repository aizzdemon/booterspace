/* BooterSpace Character Rig
 * Phase 1: reusable skeleton metrics and transform helpers.
 * Classic-script compatible; exposes window.CharacterRig.
 */
(function (global) {
  "use strict";

  const DEFAULT_PROPORTIONS = Object.freeze({
    headScale: 1,
    torsoScale: 1,
    armScale: 1,
    legScale: 1
  });

  const BASE = Object.freeze({
    torsoLength: 58,
    torsoWidth: 36,
    neckLength: 10,
    headRadius: 22,
    shoulderY: 49,
    shoulderX: 19,
    upperArmLength: 27,
    forearmLength: 25,
    handRadius: 6,
    hipX: 10,
    upperLegLength: 34,
    lowerLegLength: 34,
    footLength: 22,
    footHeight: 12
  });

  function number(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function positiveScale(value, fallback) {
    return Math.max(0.1, Math.min(4, number(value, fallback)));
  }

  function normalizeProportions(input) {
    const p = input && typeof input === "object" ? input : {};
    return {
      headScale: positiveScale(p.headScale, DEFAULT_PROPORTIONS.headScale),
      torsoScale: positiveScale(p.torsoScale, DEFAULT_PROPORTIONS.torsoScale),
      armScale: positiveScale(p.armScale, DEFAULT_PROPORTIONS.armScale),
      legScale: positiveScale(p.legScale, DEFAULT_PROPORTIONS.legScale)
    };
  }

  function buildSkeletonMetrics(proportions) {
    const p = normalizeProportions(proportions);
    const torsoLength = BASE.torsoLength * p.torsoScale;
    const torsoWidth = BASE.torsoWidth * p.torsoScale;
    const upperLegLength = BASE.upperLegLength * p.legScale;
    const lowerLegLength = BASE.lowerLegLength * p.legScale;
    const footHeight = BASE.footHeight * p.legScale;
    const pelvisY = -(upperLegLength + lowerLegLength + footHeight);
    const armLengthScale = p.armScale;
    const shoulderY = -torsoLength + BASE.shoulderY * p.torsoScale;

    return {
      proportions: p,
      groundY: 0,
      pelvis: { x: 0, y: pelvisY },
      torso: { x: 0, y: pelvisY, length: torsoLength, width: torsoWidth },
      neck: { x: 0, y: torsoLength, length: BASE.neckLength * p.headScale },
      head: { x: 0, y: torsoLength + BASE.neckLength * p.headScale, radius: BASE.headRadius * p.headScale },
      shoulders: {
        left: { x: -BASE.shoulderX * p.torsoScale, y: torsoLength - 9 * p.torsoScale },
        right: { x: BASE.shoulderX * p.torsoScale, y: torsoLength - 9 * p.torsoScale }
      },
      arms: {
        left: { upperLength: BASE.upperArmLength * armLengthScale, lowerLength: BASE.forearmLength * armLengthScale, handRadius: BASE.handRadius * armLengthScale },
        right: { upperLength: BASE.upperArmLength * armLengthScale, lowerLength: BASE.forearmLength * armLengthScale, handRadius: BASE.handRadius * armLengthScale }
      },
      legs: {
        left: {
          hip: { x: -BASE.hipX * p.legScale, y: pelvisY },
          upperLength: upperLegLength, lowerLength: lowerLegLength,
          footLength: BASE.footLength * p.legScale, footHeight
        },
        right: {
          hip: { x: BASE.hipX * p.legScale, y: pelvisY },
          upperLength: upperLegLength, lowerLength: lowerLegLength,
          footLength: BASE.footLength * p.legScale, footHeight
        }
      }
    };
  }

  function normalizePose(input) {
    const pose = input && typeof input === "object" ? input : {};
    const angles = pose.angles && typeof pose.angles === "object" ? pose.angles : {};
    const root = pose.root && typeof pose.root === "object" ? pose.root : {};
    return {
      root: {
        x: number(root.x, 0),
        y: number(root.y, 0),
        rotation: number(root.rotation, 0)
      },
      angles: {
        torso: number(angles.torso, 0),
        head: number(angles.head, 0),
        leftShoulder: number(angles.leftShoulder, 0),
        leftElbow: number(angles.leftElbow, 0),
        rightShoulder: number(angles.rightShoulder, 0),
        rightElbow: number(angles.rightElbow, 0),
        leftHip: number(angles.leftHip, 0),
        leftKnee: number(angles.leftKnee, 0),
        rightHip: number(angles.rightHip, 0),
        rightKnee: number(angles.rightKnee, 0),
        leftAnkle: number(angles.leftAnkle, 0),
        rightAnkle: number(angles.rightAnkle, 0)
      },
      depth: {
        leftArmInFront: !!(pose.depth && pose.depth.leftArmInFront),
        rightArmInFront: pose.depth ? pose.depth.rightArmInFront !== false : true
      }
    };
  }

  function withSavedContext(ctx, callback) {
    if (!ctx || typeof callback !== "function") return;
    ctx.save();
    try {
      callback();
    } finally {
      ctx.restore();
    }
  }

  function rotateAt(ctx, x, y, radians, callback) {
    withSavedContext(ctx, function () {
      ctx.translate(x, y);
      ctx.rotate(radians);
      callback();
    });
  }

  global.CharacterRig = Object.freeze({
    BASE,
    DEFAULT_PROPORTIONS,
    normalizeProportions,
    buildSkeletonMetrics,
    normalizePose,
    withSavedContext,
    rotateAt
  });
})(window);
