/* BooterSpace Character Rig
 * - Phase 2: reusable skeleton metrics, pose utilities, presets, and transform helpers.
 * - Classic-script compatible; exposes window.CharacterRig.
 */
(function (global) {
  "use strict";

  // ---------------------------------------------------------------------------
  // Defaults & Base Dimensions
  // ---------------------------------------------------------------------------
  const DEFAULT_PROPORTIONS = Object.freeze({
    headScale: 1,
    torsoScale: 1,
    armScale: 1,
    legScale: 1
  });

  const BASE = Object.freeze({
    torsoLength: 58,
    torsoWidth: 36,
    neckLength: 12,
    headRadius: 29,
    shoulderX: 19,
    shoulderOffsetFromTop: 9,
    upperArmLength: 27,
    forearmLength: 25,
    handRadius: 6,
    hipX: 10,
    upperLegLength: 34,
    lowerLegLength: 34,
    footLength: 22,
    footHeight: 12
  });

  const JOINT_NAMES = Object.freeze([
    "torso",
    "head",
    "leftShoulder",
    "leftElbow",
    "rightShoulder",
    "rightElbow",
    "leftHip",
    "leftKnee",
    "rightHip",
    "rightKnee",
    "leftAnkle",
    "rightAnkle"
  ]);

  // ---------------------------------------------------------------------------
  // Math & Validation Helpers
  // ---------------------------------------------------------------------------
  const DEG_TO_RAD = Math.PI / 180;

  function number(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function positiveScale(value, fallback) {
    return clamp(number(value, fallback), 0.1, 4);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function degToRad(degrees) {
    return number(degrees, 0) * DEG_TO_RAD;
  }

  // ---------------------------------------------------------------------------
  // Proportions & Skeleton Metrics
  // ---------------------------------------------------------------------------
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
    const neckLength = BASE.neckLength * p.headScale;
    const upperLegLength = BASE.upperLegLength * p.legScale;
    const lowerLegLength = BASE.lowerLegLength * p.legScale;
    const footHeight = BASE.footHeight * p.legScale;
    const pelvisY = -(upperLegLength + lowerLegLength + footHeight);
    const shoulderY = torsoLength - BASE.shoulderOffsetFromTop * p.torsoScale;

    return {
      proportions: p,
      groundY: 0,
      totalHeight: Math.abs(pelvisY) + torsoLength + neckLength + BASE.headRadius * p.headScale * 2,
      pelvis: { x: 0, y: pelvisY },
      torso: { x: 0, y: pelvisY, length: torsoLength, width: torsoWidth },
      neck: { x: 0, y: torsoLength, length: neckLength },
      head: {
        x: 0,
        y: torsoLength + neckLength,
        radius: BASE.headRadius * p.headScale
      },
      shoulders: {
        left: { x: -BASE.shoulderX * p.torsoScale, y: shoulderY },
        right: { x: BASE.shoulderX * p.torsoScale, y: shoulderY }
      },
      arms: {
        left: {
          upperLength: BASE.upperArmLength * p.armScale,
          lowerLength: BASE.forearmLength * p.armScale,
          handRadius: BASE.handRadius * p.armScale
        },
        right: {
          upperLength: BASE.upperArmLength * p.armScale,
          lowerLength: BASE.forearmLength * p.armScale,
          handRadius: BASE.handRadius * p.armScale
        }
      },
      legs: {
        left: {
          hip: { x: -BASE.hipX * p.legScale, y: pelvisY },
          upperLength: upperLegLength,
          lowerLength: lowerLegLength,
          footLength: BASE.footLength * p.legScale,
          footHeight
        },
        right: {
          hip: { x: BASE.hipX * p.legScale, y: pelvisY },
          upperLength: upperLegLength,
          lowerLength: lowerLegLength,
          footLength: BASE.footLength * p.legScale,
          footHeight
        }
      }
    };
  }

  // ---------------------------------------------------------------------------
  // Pose Normalization, Cloning & Interpolation
  // ---------------------------------------------------------------------------
  function normalizePose(input) {
    const pose = input && typeof input === "object" ? input : {};
    const rawAngles = pose.angles && typeof pose.angles === "object" ? pose.angles : {};
    const rawRoot = pose.root && typeof pose.root === "object" ? pose.root : {};
    const rawDepth = pose.depth && typeof pose.depth === "object" ? pose.depth : null;

    const angles = {};
    for (let i = 0; i < JOINT_NAMES.length; i++) {
      const joint = JOINT_NAMES[i];
      angles[joint] = number(rawAngles[joint], 0);
    }

    return {
      root: {
        x: number(rawRoot.x, 0),
        y: number(rawRoot.y, 0),
        rotation: number(rawRoot.rotation, 0)
      },
      angles,
      depth: {
        leftArmInFront: Boolean(rawDepth && rawDepth.leftArmInFront),
        rightArmInFront: rawDepth ? rawDepth.rightArmInFront !== false : true
      }
    };
  }

  function clonePose(pose) {
    const n = normalizePose(pose);
    return {
      root: { x: n.root.x, y: n.root.y, rotation: n.root.rotation },
      angles: Object.assign({}, n.angles),
      depth: {
        leftArmInFront: n.depth.leftArmInFront,
        rightArmInFront: n.depth.rightArmInFront
      }
    };
  }

  function lerpPose(fromPose, toPose, t) {
    const a = normalizePose(fromPose);
    const b = normalizePose(toPose);
    const k = clamp(number(t, 0), 0, 1);

    const angles = {};
    for (let i = 0; i < JOINT_NAMES.length; i++) {
      const joint = JOINT_NAMES[i];
      angles[joint] = lerp(a.angles[joint], b.angles[joint], k);
    }

    return {
      root: {
        x: lerp(a.root.x, b.root.x, k),
        y: lerp(a.root.y, b.root.y, k),
        rotation: lerp(a.root.rotation, b.root.rotation, k)
      },
      angles,
      depth: k < 0.5 ? Object.assign({}, a.depth) : Object.assign({}, b.depth)
    };
  }

  // ---------------------------------------------------------------------------
  // Built-in Pose Presets
  // ---------------------------------------------------------------------------
  const POSE_PRESETS = Object.freeze({
    idle: normalizePose({
      angles: {
        leftShoulder: -10,
        leftElbow: -8,
        rightShoulder: 10,
        rightElbow: 8
      }
    }),
    wave: normalizePose({
      angles: {
        head: -6,
        leftShoulder: -12,
        leftElbow: -10,
        rightShoulder: 135,
        rightElbow: 30
      }
    }),
    walkA: normalizePose({
      angles: {
        torso: 4,
        leftShoulder: 28,
        leftElbow: -18,
        rightShoulder: -28,
        rightElbow: -12,
        leftHip: -24,
        leftKnee: 16,
        rightHip: 22,
        rightKnee: 6
      }
    }),
    walkB: normalizePose({
      angles: {
        torso: 4,
        leftShoulder: -28,
        leftElbow: -12,
        rightShoulder: 28,
        rightElbow: -18,
        leftHip: 22,
        leftKnee: 6,
        rightHip: -24,
        rightKnee: 16
      }
    }),
    celebrate: normalizePose({
      angles: {
        head: -4,
        leftShoulder: -145,
        leftElbow: -15,
        rightShoulder: 145,
        rightElbow: 15,
        leftHip: -8,
        rightHip: 8
      }
    }),
    think: normalizePose({
      angles: {
        head: 10,
        torso: -3,
        leftShoulder: -12,
        leftElbow: -20,
        rightShoulder: 42,
        rightElbow: 105
      }
    })
  });

  // ---------------------------------------------------------------------------
  // Canvas Context Transform Helpers
  // ---------------------------------------------------------------------------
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
    JOINT_NAMES,
    POSE_PRESETS,
    degToRad,
    normalizeProportions,
    buildSkeletonMetrics,
    normalizePose,
    clonePose,
    lerpPose,
    withSavedContext,
    rotateAt
  });
})(window);
