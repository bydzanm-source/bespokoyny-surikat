type Point = number[];
interface Layout {
  pelvis: Point;
  chest: Point;
  neck: Point;
  nearArm: Point[];
  farArm: Point[];
  nearLeg: Point[];
  farLeg: Point[];
  tail: Point[];
  eyes: number[][];
  mouth?: number[];
  legSeam?: number[];
  tailEdge?: number;
  layered?: boolean;
}
interface PoseState {
  time: number;
  walkPhase?: number | null;
  walkLength?: number;
  sit?: number;
  mood?: string;
  action?: string | null;
  elapsed?: number;
  look?: number;
  attention?: number;
  tilt?: number;
  flinch?: number;
  dance?: number;
  raise?: number;
  observing?: boolean;
  scene?: string;
}
interface AnimationOptions {
  mood?: string;
  action?: string | null;
  sit?: number;
  rest?: () => string;
  direction?: () => number;
}
type Rig = ReturnType<typeof bindPose>;
type Vertex = [number, number, string | null | number[][], number, number];
import { sprite, toAsset } from "../../game/player";

// Each pose records the atlas cell and the x coordinate of its planted paw in the 256px frame.
const mainSteps = [
  {
    length: 52,
    poses: [
      [1, 152],
      [6, 117],
      [3, 102],
    ],
  },
  {
    length: 49,
    poses: [
      [5, 150],
      [7, 126],
      [0, 104],
    ],
  },
];
const plainSteps = [
  {
    length: 51,
    poses: [
      [1, 161],
      [6, 126],
      [3, 111],
    ],
  },
  {
    length: 35,
    poses: [
      [5, 153],
      [0, 140],
      [7, 123],
    ],
  },
];
const stepsFor = (outfit: string) =>
  outfit === "plain" ? plainSteps : mainSteps;
export const stepLength = 21;
const clamp = (x: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const add = ([x, y]: Point, dx: number, dy: number) => [x + dx, y + dy];
const rotate = ([x, y]: Point, [px, py]: Point, angle: number) => [
  px + (x - px) * Math.cos(angle) - (y - py) * Math.sin(angle),
  py + (x - px) * Math.sin(angle) + (y - py) * Math.cos(angle),
];

// Joint coordinates are measured on the calm 256px illustrations, in image space.
const base: Layout = {
  pelvis: [132, 192],
  chest: [133, 153],
  neck: [135, 120],
  nearArm: [
    [105, 137],
    [96, 169],
    [94, 195],
  ],
  farArm: [
    [163, 138],
    [173, 165],
    [177, 190],
  ],
  nearLeg: [
    [121, 190],
    [114, 216],
    [111, 240],
  ],
  farLeg: [
    [147, 191],
    [151, 218],
    [159, 241],
  ],
  tail: [
    [103, 206],
    [82, 226],
    [62, 232],
  ],
  eyes: [
    [123, 86, 19, 16],
    [156, 77, 16, 16],
  ],
};
const costumes: Record<string, Partial<Layout>> = {
  plain: {
    mouth: [148, 109, 14, -0.16],
    legSeam: Array(13).fill(136),
    tailEdge: 100,
  },
  astronomer: {
    mouth: [143, 97, 16, 0.01],
    legSeam: Array(13).fill(130),
    neck: [133, 111],
    nearArm: [
      [101, 128],
      [96, 157],
      [100, 177],
    ],
    farArm: [
      [162, 129],
      [169, 155],
      [173, 176],
    ],
    nearLeg: [
      [116, 187],
      [108, 215],
      [111, 241],
    ],
    farLeg: [
      [148, 186],
      [145, 215],
      [151, 240],
    ],
    eyes: [
      [123, 73, 16, 15],
      [153, 72, 15, 15],
    ],
  },
  forester: {
    mouth: [144, 95, 16, -0.05],
    legSeam: [134, 134, 133, 132, 131, 129, 127, 130, 136, 138, 138, 138, 138],
    neck: [132, 110],
    nearArm: [
      [97, 124],
      [86, 153],
      [83, 171],
    ],
    farArm: [
      [160, 125],
      [172, 150],
      [179, 170],
    ],
    nearLeg: [
      [122, 203],
      [111, 225],
      [118, 242],
    ],
    farLeg: [
      [147, 195],
      [140, 223],
      [134, 239],
    ],
    tail: [
      [99, 202],
      [74, 221],
      [54, 222],
    ],
    eyes: [
      [121, 72, 16, 16],
      [154, 71, 15, 16],
    ],
  },
  meerkat: {
    mouth: [142, 100, 16, -0.02],
    legSeam: [134, 134, 133, 132, 131, 130, 131, 134, 137, 138, 138, 138, 138],
    neck: [132, 115],
    nearArm: [
      [98, 134],
      [86, 163],
      [82, 181],
    ],
    farArm: [
      [163, 135],
      [175, 161],
      [180, 174],
    ],
    nearLeg: [
      [119, 190],
      [111, 221],
      [122, 241],
    ],
    farLeg: [
      [148, 186],
      [150, 216],
      [144, 233],
    ],
    tail: [
      [101, 198],
      [77, 216],
      [53, 219],
    ],
    eyes: [
      [123, 77, 16, 15],
      [155, 75, 15, 15],
    ],
  },
  raincoat: {
    mouth: [144, 95, 16, -0.02],
    legSeam: [135, 134, 132, 131, 131, 131, 131, 135, 138, 139, 140, 140, 140],
    neck: [132, 112],
    nearArm: [
      [99, 128],
      [86, 152],
      [81, 174],
    ],
    farArm: [
      [161, 130],
      [171, 151],
      [182, 170],
    ],
    nearLeg: [
      [118, 190],
      [116, 216],
      [124, 241],
    ],
    farLeg: [
      [148, 188],
      [149, 215],
      [142, 236],
    ],
    tail: [
      [101, 198],
      [74, 216],
      [55, 219],
    ],
    eyes: [
      [123, 72, 16, 15],
      [154, 72, 15, 15],
    ],
  },
  heisenberg: {
    mouth: [144, 96, 16, 0.01],
    legSeam: [136, 136, 135, 135, 134, 134, 133, 132, 136, 138, 139, 139, 139],
    neck: [133, 115],
    nearArm: [
      [100, 133],
      [88, 158],
      [83, 179],
    ],
    farArm: [
      [161, 133],
      [175, 157],
      [181, 173],
    ],
    nearLeg: [
      [119, 191],
      [116, 218],
      [124, 241],
    ],
    farLeg: [
      [145, 188],
      [146, 215],
      [141, 236],
    ],
    eyes: [
      [122, 73, 16, 15],
      [154, 73, 15, 15],
    ],
  },
  golden: {
    mouth: [142, 106, 16, 0.01],
    legSeam: [133, 133, 132, 131, 130, 128, 127, 131, 135, 137, 137, 137, 137],
    neck: [132, 117],
    nearArm: [
      [105, 138],
      [92, 161],
      [85, 181],
    ],
    farArm: [
      [159, 137],
      [172, 160],
      [178, 179],
    ],
    nearLeg: [
      [122, 192],
      [115, 218],
      [124, 241],
    ],
    farLeg: [
      [146, 190],
      [149, 215],
      [145, 234],
    ],
    eyes: [
      [123, 83, 15, 14],
      [155, 82, 14, 14],
    ],
  },
  pushkarik: {
    neck: [140, 84],
    chest: [141, 130],
    pelvis: [144, 174],
    nearArm: [
      [111, 104],
      [106, 137],
      [112, 171],
    ],
    farArm: [
      [173, 104],
      [179, 137],
      [182, 170],
    ],
    nearLeg: [
      [128, 178],
      [126, 212],
      [126, 244],
    ],
    farLeg: [
      [159, 177],
      [160, 212],
      [165, 244],
    ],
    layered: true,
    tail: [
      [116, 186],
      [96, 209],
      [69, 219],
    ],
    eyes: [
      [125, 45, 10, 5],
      [151, 45, 10, 5],
    ],
    mouth: [142, 67, 15, 0],
  },
  coach: {
    mouth: [143, 100, 16, -0.02],
    legSeam: [134, 133, 132, 131, 131, 130, 130, 130, 134, 137, 138, 138, 138],
    neck: [131, 113],
    nearArm: [
      [99, 132],
      [86, 158],
      [83, 180],
    ],
    farArm: [
      [159, 133],
      [173, 154],
      [180, 174],
    ],
    nearLeg: [
      [120, 191],
      [114, 218],
      [121, 242],
    ],
    farLeg: [
      [146, 188],
      [146, 215],
      [141, 237],
    ],
    eyes: [
      [123, 76, 17, 15],
      [154, 75, 15, 15],
    ],
  },
  hungry: {
    tailEdge: 91,
    legSeam: Array(13).fill(130),
    neck: [139, 119],
    pelvis: [132, 192],
    chest: [137, 152],
    nearArm: [
      [105, 127],
      [100, 146],
      [122, 161],
    ],
    farArm: [
      [169, 127],
      [181, 145],
      [168, 161],
    ],
    nearLeg: [
      [115, 194],
      [110, 221],
      [113, 242],
    ],
    farLeg: [
      [151, 196],
      [152, 221],
      [156, 241],
    ],
    tail: [
      [103, 209],
      [78, 223],
      [57, 224],
    ],
    eyes: [
      [132, 79, 17, 15],
      [170, 83, 14, 15],
    ],
    mouth: [152, 108, 13, 0.2],
  },
  devil: {
    mouth: [140, 101, 16, 0],
    legSeam: [132, 132, 131, 129, 127, 126, 125, 129, 134, 135, 135, 135, 135],
    neck: [132, 119],
    nearArm: [
      [103, 138],
      [90, 163],
      [83, 182],
    ],
    farArm: [
      [159, 139],
      [170, 161],
      [179, 178],
    ],
    nearLeg: [
      [121, 204],
      [116, 222],
      [122, 241],
    ],
    farLeg: [
      [147, 201],
      [146, 219],
      [139, 236],
    ],
    tail: [
      [104, 207],
      [80, 222],
      [57, 224],
    ],
    eyes: [
      [123, 77, 16, 15],
      [154, 76, 15, 15],
    ],
  },
};

const skinSource = (outfit: string, mood = "calm") =>
  outfit === "hungry" ? toAsset("meerkat_hungry.png") : sprite(outfit, mood);

export function meerkatArt(
  outfit: string,
  mood = "calm",
  alt = "Сурикат",
  walks = false,
) {
  return `<span class="meerkat-rig" data-outfit="${outfit}"><img src="${skinSource(outfit, mood)}" alt="${alt}">
    <canvas width="256" height="256" aria-hidden="true"></canvas>
    ${walks && outfit !== "pushkarik" ? `<span class="meerkat-steps" aria-hidden="true"><img src="${toAsset(`cave_${outfit}_walk.webp`)}" alt=""></span>` : ""}</span>`;
}

function bindPose(layout: Layout) {
  const joints = [
    layout.pelvis,
    layout.chest,
    layout.neck,
    add(layout.neck, -2, -57),
    ...layout.nearArm,
    ...layout.farArm,
    ...layout.nearLeg,
    add(layout.nearLeg[2], 15, 0),
    ...layout.farLeg,
    add(layout.farLeg[2], 15, 0),
    ...layout.tail,
  ];
  const parent = [
    0, 0, 1, 2, 1, 4, 5, 1, 7, 8, 0, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19,
  ];
  const bones = [
    [0, 1],
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [7, 8],
    [8, 9],
    [10, 11],
    [11, 12],
    [12, 13],
    [14, 15],
    [15, 16],
    [16, 17],
    [18, 19],
    [19, 20],
  ];
  return { joints, parent, bones, layered: layout.layered };
}

function weightVertex(x: number, y: number, joints: Point[], part: Vertex[2]) {
  const neck = joints[2][1],
    hip = joints[0][1];
  const armHeight = smooth(neck + 9, neck + 29, y);
  const nearArm =
    armHeight *
    (1 - smooth(joints[6][1] - 4, joints[6][1] + 11, y)) *
    (1 - smooth(joints[4][0] - 13, joints[4][0] + 12, x));
  const farArm =
    armHeight *
    (1 - smooth(joints[9][1] - 4, joints[9][1] + 11, y)) *
    smooth(joints[7][0] - 11, joints[7][0] + 13, x);
  const head = 1 - smooth(neck - 8, neck + 12, y);
  const chest = 1 - smooth(joints[1][1] - 4, hip - 6, y);
  const nearElbow = smooth(joints[5][1] - 14, joints[5][1] + 12, y);
  const farElbow = smooth(joints[8][1] - 14, joints[8][1] + 12, y);
  // Match both strips at the hip seam, then assign each sole to just one foot.
  const tail = mix(
    smooth(192, 212, y) * (1 - smooth(87, 105, x)),
    Number(part === "tail"),
    smooth(208, 220, y),
  );
  const right = mix(
    smooth(120, 146, x),
    Number(part === "far"),
    smooth(208, 231, y),
  );
  const tip = 1 - smooth(67, 99, x);
  const leg = smooth(hip - 5, 212, y);
  const paw = smooth(201, 234, y);
  const bend = 0.32 * Math.sin(Math.PI * smooth(195, 234, y));
  const body = (1 - tail) * (1 - nearArm) * (1 - farArm);
  const torso = body * (1 - leg);
  const left = body * leg * (1 - right),
    far = body * leg * right;
  const thigh = (1 - paw) * (1 - bend),
    sole = paw * (1 - bend);
  return [
    torso * (1 - head) * (1 - chest),
    torso * (1 - head) * chest,
    torso * head,
    nearArm * (1 - tail) * (1 - nearElbow),
    nearArm * (1 - tail) * nearElbow,
    farArm * (1 - tail) * (1 - farElbow),
    farArm * (1 - tail) * farElbow,
    left * thigh,
    left * bend,
    left * sole,
    far * thigh,
    far * bend,
    far * sole,
    tail * (1 - tip),
    tail * tip,
  ];
}

// The jacket, paws and trouser legs touch in this portrait. Give each its
// own silhouette so rotating an arm cannot pull fabric out of the torso.
function pushkarikMesh() {
  const vertices: Vertex[] = [],
    triangles: number[] = [];
  function strip(
    rows: number[][],
    weights: (x: number, y: number) => number[][],
    cols = 6,
  ) {
    for (const [
      row,
      [y, left, right, underLeft = 0, underRight = 0],
    ] of rows.entries()) {
      for (let j = 0; j <= cols; j++) {
        const i = vertices.length,
          t = j / cols;
        const u = mix(left, right, t);
        const x = mix(left - underLeft, right + underRight, t);
        vertices.push([x, y, weights(x, y), u, y]);
        if (row && j)
          triangles.push(i - cols - 2, i - 1, i, i, i - cols - 1, i - cols - 2);
      }
    }
  }
  const pair = (bone: number, t: number) => [
    [bone, 1 - t],
    [bone + 1, t],
  ];
  const arm = (bone: number) => (_x: number, y: number) =>
    pair(bone, smooth(124, 147, y));
  const leg = (bone: number) => (_x: number, y: number) => {
    const knee = smooth(178, 213, y),
      sole = smooth(212, 239, y);
    return [
      [bone, 1 - knee],
      [bone + 1, knee - sole],
      [bone + 2, sole],
    ];
  };
  strip(
    [
      [182, 76, 109, 0, 18],
      [192, 70, 114, 0, 14],
      [204, 63, 114, 0, 9],
      [213, 61, 110],
      [226, 61, 106],
    ],
    (x) => pair(13, 1 - smooth(78, 105, x)),
  );
  strip(
    [
      [99, 168, 177],
      [108, 170, 184, 3],
      [127, 171, 190, 2],
      [149, 174, 193, 2],
      [164, 175, 193, 1],
      [178, 175, 190],
      [182, 176, 187],
    ],
    arm(5),
  );
  strip(
    [
      [164, 144, 173, 3],
      [178, 144, 173, 3],
      [188, 145, 179, 2],
      [199, 145, 179],
      [212, 144, 177],
      [226, 143, 177],
      [236, 143, 186],
      [256, 143, 186],
    ],
    leg(10),
  );
  strip(
    [
      [165, 123, 145, 9, 2],
      [178, 121, 145, 7, 2],
      [184, 116, 146, 2],
      [196, 115, 145, 1],
      [209, 115, 144, 2],
      [220, 111, 143],
      [236, 107, 143],
      [256, 107, 143],
    ],
    leg(7),
  );
  strip(
    [
      [0, 86, 186],
      [64, 86, 186],
      [78, 88, 185],
      [87, 103, 178],
      [97, 109, 168, 2, 4],
      [108, 119, 169, 10, 4],
      [126, 119, 170, 9, 3],
      [146, 118, 173, 7, 2],
      [160, 119, 174, 7, 1],
      [170, 123, 174, 10, 1],
      [180, 121, 173, 7],
    ],
    (_x, y) =>
      y < 100
        ? pair(1, 1 - smooth(76, 96, y))
        : pair(0, 1 - smooth(125, 172, y)),
    14,
  );
  strip(
    [
      [98, 106, 111],
      [103, 98, 116],
      [111, 96, 119],
      [131, 92, 118],
      [147, 92, 117.5],
      [159, 94, 119],
      [170, 98, 122.5],
      [175, 100, 122],
      [181, 103, 118],
      [182, 108, 116],
    ],
    arm(3),
  );
  return { vertices, triangles };
}

// Follow the inner contour of the foreground leg every four pixels from y=208.
// Both legs retain their own fur, cuffs and toes from the original illustration.
function bodyMesh(layout: Layout) {
  const vertices: Vertex[] = [],
    triangles: number[] = [];
  const seam = layout.legSeam!;
  const overlap = layout.farLeg[2][0] < 150;
  const tail = layout.tailEdge ?? 101;
  for (const [part, cols] of [
    ["body", 32],
    ["tail", 13],
    ["far", 16],
    ["near", 6],
  ] as [string, number][]) {
    const body = part === "body";
    const bottom = body ? 208 : 256;
    for (let y = body ? 0 : 208; y <= bottom; y += body ? 8 : 4) {
      const edge = seam[(y - 208) / 4] ?? 135;
      const left = part === "far" ? edge : part === "near" ? tail : 0;
      const right = part === "near" ? edge : part === "tail" ? tail : 256;
      for (let col = 0; col <= cols; col++) {
        const i = vertices.length;
        const u = mix(left, right, col / cols);
        // Keep the shaded heel behind the foreground toes as the feet separate.
        const back = overlap && part === "far";
        const heel = back
          ? (1 - smooth(0, 20, u - edge)) * smooth(208, 230, y)
          : 0;
        const trim = heel * smooth(236, 244, y) * 4;
        vertices.push([u - heel * 6, y, body ? null : part, u + trim, y]);
        if (y === bottom || col === cols) continue;
        triangles.push(
          i,
          i + cols + 1,
          i + 1,
          i + 1,
          i + cols + 1,
          i + cols + 2,
        );
      }
    }
  }
  return { vertices, triangles };
}

function drawSystem(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  layout: Layout,
  rig: Rig,
) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const makeShader = (kind: number, source: string) => {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const vertex = makeShader(
    gl.VERTEX_SHADER,
    `
    attribute vec2 point;
    attribute vec2 tex;
    varying vec2 uv;
    uniform float facing;
    void main() {
      gl_Position = vec4((point.x / 128.0 - 1.0) * facing, 1.0 - point.y / 128.0, 0.0, 1.0);
      uv = tex;
    }`,
  );
  const fragment = makeShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D skin;
    uniform vec4 nearEye;
    uniform vec4 farEye;
    uniform vec4 mouth;
    uniform vec3 face;
    uniform float blink;
    uniform float tilt;
    uniform float surprise;
    vec2 eyelid(vec2 p, vec4 eye) {
      vec2 local = (p - eye.xy) / eye.zw;
      float amount = blink * (1.0 - smoothstep(0.35, 1.0, abs(local.x)));
      float soft = 1.0 - smoothstep(0.45, 1.0, abs(local.y));
      local.y = sign(local.y) * mix(abs(local.y), pow(abs(local.y), 0.16), amount * soft);
      float focus = 1.0 - smoothstep(0.38, 1.0, length(local));
      float brow = (1.0 - smoothstep(.44, 1.18, abs(local.x)))
        * (1.0 - smoothstep(.23, .79, abs(local.y + 1.19)));
      float inside = local.x * sign(mouth.x - eye.x * 256.0);
      float lift = .28 * surprise + face.y * (.12 - .15 * inside) + .09 * tilt;
      local.y *= 1.0 + focus * (.11 * face.y - .11 * surprise);
      return vec2(p.x - face.x * focus * eye.z * .16,
        eye.y + (local.y + brow * lift + tilt * focus * .16) * eye.w);
    }
    vec3 restingLid(vec3 fur, vec4 eye) {
      vec2 d = (uv - eye.xy) / eye.zw;
      float curve = .10 - d.x * d.x * .48;
      float line = (1.0 - smoothstep(.055, .15, abs(d.y - curve)))
        * (1.0 - smoothstep(.42, .69, abs(d.x)));
      return mix(fur, vec3(.14, .065, .04), line * smoothstep(.64, .97, blink));
    }
    void main() {
      vec2 p = eyelid(eyelid(uv, nearEye), farEye);
      vec2 d = uv * 256.0 - mouth.xy;
      float joy = max(0.0, face.y);
      float cheek = 1.0 - smoothstep(3.0, 15.0, length(vec2(abs(d.x) - 19.0, d.y + 4.0)));
      p.y += cheek * joy * .010;
      float u = d.x / mouth.z;
      float line = d.y - d.x * mouth.w + 3.6 * u * u;
      float lipMask = (1.0 - smoothstep(.7, 1.35, abs(u))) * (1.0 - smoothstep(3.0, 9.0, abs(line)));
      float curl = face.y * 3.6 * smoothstep(.06, .94, abs(u));
      p.y += lipMask * (curl - face.z * 1.8) / 256.0;
      gl_FragColor = texture2D(skin, p);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.98,.36,.25), .23 * joy * cheek * gl_FragColor.a);
      if (face.z > .01 && abs(u) < 1.1 && abs(d.y) < 13.0) {
        float width = mix(.84, .39, surprise) * (.8 + .2 * face.z);
        float x = u / width;
        float y = (line + curl - 2.4 * face.z) / (5.5 * face.z + .2);
        float edge = 1.0 - smoothstep(.84, 1.1, length(vec2(x,y)));
        vec3 lip = mix(vec3(.12,.032,.025), vec3(.38,.115,.065), smoothstep(.5,1.0,length(vec2(x,y))));
        float tongue = smoothstep(.18,.44,y - .58*x*x);
        lip = mix(lip, vec3(.95,.44,.38), tongue * .88);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, lip, edge * smoothstep(.01,.28,face.z));
      }
      if (blink > .64) gl_FragColor.rgb = restingLid(restingLid(gl_FragColor.rgb, nearEye), farEye);
    }`,
  );
  const program = gl.createProgram()!;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const pointBuffer = gl.createBuffer();
  const texBuffer = gl.createBuffer();
  const triangleBuffer = gl.createBuffer();
  const attribute = (
    name: string,
    buffer: WebGLBuffer | null,
    data: Float32Array,
  ) => {
    const location = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      data,
      name === "point" ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW,
    );
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(location);
  };
  const { vertices, triangles } = layout.layered
    ? pushkarikMesh()
    : bodyMesh(layout);
  const textureCoords = new Float32Array(
    vertices.flatMap(([, , , u, v]) => [u / 256, v / 256]),
  );
  const points = new Float32Array(textureCoords.length);
  attribute("point", pointBuffer, points);
  attribute("tex", texBuffer, textureCoords);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangleBuffer);
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(triangles),
    gl.STATIC_DRAW,
  );
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform4fv(
    gl.getUniformLocation(program, "nearEye"),
    layout.eyes[0].map((n) => n / 256),
  );
  gl.uniform4fv(
    gl.getUniformLocation(program, "farEye"),
    layout.eyes[1].map((n) => n / 256),
  );
  // Lip centre, half-width and slope in the original portrait.
  gl.uniform4fv(gl.getUniformLocation(program, "mouth"), layout.mouth!);
  const surpriseUniform = gl.getUniformLocation(program, "surprise");
  const tiltUniform = gl.getUniformLocation(program, "tilt");
  const faceUniform = gl.getUniformLocation(program, "face");
  const blinkUniform = gl.getUniformLocation(program, "blink");
  const facingUniform = gl.getUniformLocation(program, "facing");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const weights = vertices.map(([x, y, part]) => {
    if (Array.isArray(part)) return part;
    const values = weightVertex(x, y, rig.joints, part);
    const total = values.reduce((sum, weight) => sum + weight, 0);
    return values.flatMap((weight, bone) =>
      weight / total > 0.001 ? [[bone, weight / total]] : [],
    );
  });
  const bindAngles = rig.bones.map(([i, j]) =>
    angle(rig.joints[i], rig.joints[j]),
  );
  gl.clearColor(0, 0, 0, 0);
  return {
    render(
      pose: Point[],
      facing: number,
      blink: number,
      gaze = 0,
      smile = 0,
      talking = 0,
      tilt = 0,
      surprise = 0,
    ) {
      if (gl.isContextLost()) return;
      const transforms = rig.bones.map(([i, j], k) => {
        const [x, y] = rig.joints[i];
        const [tx, ty] = pose[i];
        // Interpolate leg landmarks directly. Rotating adjacent bones in opposite
        // directions folds the texture at the knee in a deep crouch.
        const turn =
          i >= 10 && i < 18 && i !== 12 && i !== 16
            ? 0
            : angle(pose[i], pose[j]) - bindAngles[k];
        const c = Math.cos(turn),
          s = Math.sin(turn);
        return [c, s, tx - x * c + y * s, ty - x * s - y * c];
      });
      for (let i = 0; i < vertices.length; i++) {
        const [x, y] = vertices[i];
        let px = 0,
          py = 0;
        for (const [bone, weight] of weights[i]) {
          const [c, s, tx, ty] = transforms[bone];
          px += (c * x - s * y + tx) * weight;
          py += (s * x + c * y + ty) * weight;
        }
        points[i * 2] = px;
        points[i * 2 + 1] = py;
      }
      gl.uniform1f(tiltUniform, tilt);
      gl.uniform1f(surpriseUniform, surprise);
      gl.uniform1f(blinkUniform, blink);
      gl.uniform3f(faceUniform, gaze, smile, talking);
      gl.uniform1f(facingUniform, facing);
      gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, points);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.deleteTexture(texture);
      [pointBuffer, texBuffer, triangleBuffer].forEach((buffer) =>
        gl.deleteBuffer(buffer),
      );
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

const angle = ([x, y]: Point, [a, b]: Point) => Math.atan2(b - y, a - x);
const length = ([x, y]: Point, [a, b]: Point) => Math.hypot(a - x, b - y);
const from = ([x, y]: Point, distance: number, turn: number) => [
  x + distance * Math.cos(turn),
  y + distance * Math.sin(turn),
];

// Time is distance in steps. During stance the paw moves backwards exactly
// as fast as the body advances. The swing travels between two floor contacts.
function footAt(step: number, end: number, side: number) {
  if (!step || step >= end) return [0, 0];
  const center = 2 * Math.round((step - side) / 2) + side;
  const start = Math.max(0, center - 0.5);
  const finish = Math.min(end, center + 0.5);
  const u = smooth(start, finish, step);
  const contact = mix(Math.max(0, center - 1), Math.min(end, center + 1), u);
  const lift = Math.sin(Math.PI * u) * Math.min(1, finish - start + 0.15);
  return [(contact - step) * stepLength, lift];
}

function moveJoints(rig: Rig, state: PoseState) {
  const { joints: bind, parent } = rig;
  const { time, sit = 0, mood, action, elapsed = 0, look = 0 } = state;
  const idle = Math.sin(time * 2.45);
  const scan =
    Math.sin(time * 0.82 + 0.8) * 0.45 + Math.sin(time * 1.47) * 0.17;
  const tired = mood === "tired";
  const pose = [...bind];
  const jump =
    action === "bounce" ? elapsed - 0.84 : action === "hop" ? elapsed : -1;
  const hop = Math.sin(Math.PI * clamp((jump - 0.12) / 0.42, 0, 1));
  const crouch =
    Math.sin(Math.PI * clamp(jump / 0.15, 0, 1)) * 5 +
    Math.sin(Math.PI * clamp((jump - 0.52) / 0.15, 0, 1)) * 3;
  const nibble =
    action === "nibble" ? Math.sin(Math.PI * clamp(elapsed / 0.42, 0, 1)) : 0;
  const perk =
    action === "perk" ? Math.sin(Math.PI * clamp(elapsed / 0.72, 0, 1)) : 0;
  const listen = action === "listen" ? Math.sin(time * 5.2) : 0;
  const { attention = 0, tilt = 0, flinch = 0, dance = 0 } = state;
  const sniff = action === "sniff" ? attention * Math.sin(elapsed * 15) : 0;
  const warming = action === "warm" ? attention : 0;
  const peek =
    action === "telescope"
      ? attention * (12 * smooth(0.48, 1.32, elapsed) - 6)
      : 0;
  const press =
    action === "dig"
      ? smooth(0.37, 0.82, elapsed) * (1 - smooth(0.85, 1.28, elapsed))
      : action === "rug"
        ? smooth(0.56, 0.96, elapsed) * (1 - smooth(1.11, 1.7, elapsed))
        : 0;
  const lean =
    peek +
    dance * 5 +
    flinch * 8 +
    press * 7 +
    attention * (action === "nap" ? -3 : action === "watch" ? 1 : 5);
  const step = (state.walkPhase ?? 0) * 2;
  const end = (state.walkLength ?? 1) * 2;
  const weight = Math.sin(Math.PI * step);
  const stride = Math.sin(2 * Math.PI * step) * 0.5;
  const moving = rig.layered ? smooth(0, 0.48, Math.min(step, end - step)) : 0;
  const shift = -sit * 5 + weight * 1.25 + dance * 3;
  // Lower the pelvis at double support, then rise over the planted paw.
  const rise =
    sit * 13 +
    crouch +
    3 * Math.abs(dance) +
    press * 3 -
    hop * 23 +
    weight * weight * 2.3 -
    moving * 0.8;
  pose[0] = add(bind[0], shift, rise);
  pose[1] = add(
    bind[1],
    shift + moving * 2 + idle * 0.8 + lean * 0.55 - stride * 1.7,
    rise - idle * 1.1 + Number(tired) * 1.5,
  );
  pose[2] = add(
    bind[2],
    shift +
      moving * 3 -
      sit * 2 +
      look * 3 +
      nibble * 9 +
      listen * 1.1 +
      lean +
      sniff,
    rise -
      idle * 1.55 +
      Number(tired) * 2.6 +
      nibble * 10 -
      perk * 3 -
      tilt * 4 +
      sniff * 1.4,
  );
  const turn =
    scan * 0.052 +
    look * 0.105 +
    nibble * 0.23 -
    perk * 0.11 +
    listen * 0.062 +
    weight * 0.023 -
    tilt * 0.16 +
    sniff * 0.03;
  pose[3] = rotate(
    add(bind[3], pose[2][0] - bind[2][0], pose[2][1] - bind[2][1]),
    pose[2],
    turn,
  );
  // Lead with the opposite shoulder and let the wrist follow the elbow.
  const counter = rig.layered
    ? 0.049 + moving * (0.176 * Math.sin(Math.PI * step + 0.18) - 0.025)
    : weight * 0.18;
  for (const [shoulder, direction] of [
    [4, 1],
    [7, -1],
  ]) {
    const elbow = shoulder + 1,
      paw = shoulder + 2;
    pose[shoulder] = add(
      bind[shoulder],
      pose[1][0] - bind[1][0],
      pose[1][1] - bind[1][1],
    );
    const reach = direction === -1 ? (state.raise ?? 0) : 0;
    const swing =
      moving * 0.1 +
      dance * 0.22 +
      reach * -0.32 +
      (counter - sit * 0.07) * direction -
      perk * 0.19 * direction -
      hop * 0.14 * direction -
      warming * (0.14 + 0.04 * Math.sin(elapsed * 8 + direction)) -
      attention * (action === "inspect" && direction === -1 ? 0.21 : 0);
    const move = (index: number, rotation: number) => {
      const pivot = parent[index];
      const offset = rotate(bind[index], bind[pivot], rotation);
      return add(
        pose[pivot],
        offset[0] - bind[pivot][0],
        offset[1] - bind[pivot][1],
      );
    };
    pose[elbow] = move(elbow, swing);
    pose[paw] = move(
      paw,
      swing -
        moving * (0.26 + 0.085 * direction * Math.cos(Math.PI * step)) +
        nibble * 0.2 -
        warming * 0.08 -
        reach * 0.25,
    );
    if (direction === -1 && press) {
      pose[elbow] = add(pose[elbow], 3 * press, 5 * press);
      pose[paw] = add(pose[paw], 5 * press, 12 * press);
    }
  }
  for (const [hip, side] of [
    [10, 1],
    [14, -1],
  ]) {
    const knee = hip + 1,
      foot = hip + 2,
      toe = hip + 3;
    pose[hip] = add(bind[hip], shift, rise);
    const [reach, lift] = footAt(step, end, side === 1 ? 0 : 1);
    pose[foot] = add(bind[foot], reach - hop * 2, -lift * 7.5 - hop * 20);
    pose[knee] = add(
      bind[knee],
      reach * 0.46 + (2.2 + 5.2 * moving) * lift + sit * (1 - side * 2),
      rise * 0.49 - lift * 4 - hop * 10,
    );
    // Roll through toe-off and lift the toes before landing.
    const roll = rig.layered
      ? -0.024 * lift * reach
      : -0.17 * lift * Math.sin(2 * Math.PI * step);
    pose[toe] = from(pose[foot], 15, roll + hop * 0.2);
  }
  pose[18] = add(bind[18], shift, rise * 0.5);
  pose[19] = from(
    pose[18],
    length(bind[18], bind[19]),
    angle(bind[18], bind[19]) + idle * 0.07 + weight * 0.11 + sit * 0.13,
  );
  pose[20] = from(
    pose[19],
    length(bind[19], bind[20]),
    angle(bind[19], bind[20]) + Math.sin(time * 2.45 - 0.8) * 0.14 + sit * 0.1,
  );
  return pose;
}

function blinkAt(time: number, tired: boolean) {
  const stamps = tired ? [2, 5.2, 7.7, 8.02] : [2.4, 6.1, 9.2, 9.52];
  const cycle = time % (tired ? 10.8 : 13.4);
  return Math.max(
    ...stamps.map((at) => {
      const age = cycle - at;
      return smooth(0, 0.065, age) * (1 - smooth(0.065, 0.18, age));
    }),
  );
}

// The crystal and the skeleton use the same timeline, including after a tab switch.
function crystalTrick(
  ctx: CanvasRenderingContext2D,
  t: number,
  facing: number,
  hand: Point,
) {
  const tau = 2 * Math.PI;
  const charge = smooth(0.08, 0.74, t);
  const burst = smooth(2.12, 2.85, t);
  const lift = smooth(0.54, 1.52, t);
  const x = mix(hand[0] + 8, 211, lift);
  const y = mix(hand[1] - 14, 81 + 6 * Math.sin(t * 6), lift);
  ctx.setTransform(facing, 0, 0, 1, facing < 0 ? 320 : 64, 64);
  ctx.clearRect(-64, -64, 384, 384);
  if (t >= 3.25) return;
  ctx.save();
  ctx.translate(x, y);
  const light = ctx.createRadialGradient(0, 0, 2, 0, 0, 72);
  light.addColorStop(0, "#e5ffff");
  light.addColorStop(0.34, "#16eaffaa");
  light.addColorStop(1, "#00aaff00");
  ctx.fillStyle = light;
  ctx.globalAlpha = charge * (1 - burst);
  ctx.fillRect(-72, -72, 144, 144);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + t * (i % 2 ? 1 : -1);
    const r =
      (1 - charge) * 55 + 23 + (i % 5) * 3 + burst * (44 + (i % 4) * 19);
    ctx.save();
    ctx.translate(
      r * Math.cos(a),
      r * Math.sin(a) * (0.54 + burst) + burst * burst * 38,
    );
    ctx.rotate(a);
    ctx.fillStyle = i % 3 ? "#ebffff" : "#62fff7";
    ctx.globalAlpha = smooth(0, 0.28, t) * (1 - burst);
    const size = 1.3 + burst * 6 + Math.sin(i + t * 7);
    ctx.fillRect(-size, -1, 2 * size, 2);
    ctx.fillRect(-1, -size, 2, 2 * size);
    ctx.restore();
  }
  ctx.save();
  const scale =
    charge * (1 - smooth(2.1, 2.31, t)) * (1 + 0.26 * smooth(1.86, 2.1, t));
  ctx.scale(scale, scale);
  ctx.rotate(0.18 * Math.sin(t * 4));
  const ring = Array.from({ length: 6 }, (_, i) => {
    const a = (i * tau) / 6 + t * 2.2;
    return [19 * Math.cos(a), 6 * Math.sin(a)];
  });
  const facets = [
    "#0936bd",
    "#008be5",
    "#48fff1",
    "#e7ffff",
    "#37c1ff",
    "#3853ec",
  ];
  for (let i = 0; i < 6; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 6];
    if (a[0] <= b[0]) continue;
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, sign * 27);
      ctx.lineTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.closePath();
      ctx.fillStyle = facets[(i + (sign > 0 ? 2 : 0)) % 6];
      ctx.fill();
      ctx.strokeStyle = "#d7ffff";
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }
  ctx.restore();
  const flash = Math.sin(Math.PI * smooth(2.04, 2.45, t));
  ctx.globalAlpha = Math.sin(Math.PI * burst);
  ctx.strokeStyle = "#bfffff";
  ctx.lineWidth = 3 * (1 - burst);
  ctx.beginPath();
  ctx.arc(0, 0, 12 + burst * 68, 0, tau);
  ctx.stroke();
  ctx.globalAlpha = flash;
  ctx.fillStyle = "#f4ffff";
  for (let i = 0; i < 8; i++) {
    ctx.rotate(tau / 8);
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(0, i % 2 ? 42 : 69);
    ctx.lineTo(6, 0);
    ctx.fill();
  }
  ctx.restore();
}

export function mountMeerkat(element: HTMLElement, mood = "calm") {
  const canvas = element.querySelector("canvas")!;
  const outfit = element.dataset.outfit!;
  const atlas = element.querySelector<HTMLImageElement>(".meerkat-steps img");
  const [first, second] = stepsFor(outfit);
  let previousCell = -1;
  let walking = false;
  const layout = { ...base, ...costumes[outfit] };
  const rig = bindPose(layout);
  const image = new Image();
  let renderer: ReturnType<typeof drawSystem> = null,
    disposed = false;
  let crystal: CanvasRenderingContext2D | undefined;
  let previous = -Infinity;
  let facing = 1;
  let frameState: PoseState = { time: 0 };
  let lastPose: Point[] | undefined,
    stoppingPose: Point[] | undefined | null,
    stoppedAt = 0;
  let idleSmile = 0,
    lastExpression = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const paint = () => {
    if (!renderer) return;
    const trick = !reduce.matches && frameState.action === "crystal";
    if (crystal && !trick) crystal.canvas.hidden = true;
    if (reduce.matches) renderer.render(rig.joints, Math.sign(facing) || 1, 0);
    else {
      const { look = 0, time } = frameState;
      const beat = trick ? (frameState.elapsed ?? 0) % 5.6 : 0;
      const tossReach =
        smooth(0.05, 0.73, beat) * (1 - smooth(1.91, 2.21, beat));
      const toss = beat >= 2.02 && beat < 2.82;
      const action = toss ? "hop" : (frameState.action ?? "");
      const elapsed = toss ? beat - 2.02 : (frameState.elapsed ?? 0);
      const joy =
        action === "perk" || action === "hop"
          ? Math.sin(Math.PI * clamp(elapsed / 0.8, 0, 1))
          : 0;
      const chewing =
        action === "nibble"
          ? Math.abs(Math.sin(elapsed * 17)) * (1 - smooth(0.28, 0.5, elapsed))
          : 0;
      const rest = action === "nap" || action === "nest" || action === "rug";
      const sky = action === "window" || action === "telescope";
      const end = frameState.scene || rest ? 4.2 : 2.65;
      const attention = frameState.observing
        ? smooth(0, 0.54, elapsed) * (1 - smooth(end - 0.55, end, elapsed))
        : 0;
      const dance = action === "dance" ? attention * Math.sin(elapsed * 5) : 0;
      const sneeze =
        action === "sneeze" ? Math.exp(-(((elapsed - 1.21) * 7) ** 2)) : 0;
      const flinch =
        sneeze -
        (action === "pop" ? Math.exp(-(((elapsed - 1.89) * 5) ** 2)) : 0);
      const sleeping = action === "nap" ? attention : sneeze;
      const hold =
        smooth(0.62, 1.64, elapsed) * (1 - smooth(2.42, 3.46, elapsed));
      const raise =
        tossReach +
        attention *
          (action === "paint"
            ? 0.55 + 0.4 * Math.sin(elapsed * 6)
            : action === "play"
              ? 0.56 - 0.41 * Math.cos(elapsed * 7)
              : action === "dance"
                ? 0.46 + 0.32 * dance
                : action === "release"
                  ? smooth(0.62, 2.32, elapsed)
                  : action === "dig"
                    ? 1 - smooth(0.24, 0.81, elapsed)
                    : ["catch", "warm", "read", "sip", "pop"].includes(action)
                      ? hold
                      : 0);
      const high = [
        "books",
        "lantern",
        "clock",
        "charm",
        "shelf",
        "picture",
      ].includes(frameState.scene ?? "");
      const track = high ? 0.94 - 0.86 * hold : -0.42 + 0.83 * hold;
      const tilt =
        0.31 * dance -
        0.94 * flinch +
        tossReach * (0.95 * smooth(0.54, 1.52, beat) - 0.55) +
        attention *
          (action === "watch"
            ? 1 + 0.26 * Math.sin(elapsed * 3)
            : action === "window"
              ? 1.3 -
                0.5 * smooth(0.38, 1.31, elapsed) +
                0.2 * Math.sin(elapsed * 4)
              : action === "telescope"
                ? 1.36 - 0.5 * smooth(0.55, 1.35, elapsed)
                : action === "rug"
                  ? -0.76 + 0.42 * smooth(1.16, 1.84, elapsed)
                  : action === "follow"
                    ? (high ? 1 : 0.35) + 0.28 * Math.sin(elapsed * 4)
                    : action === "dig"
                      ? -0.75 + 0.94 * smooth(0.9, 1.78, elapsed)
                      : action === "read" || action === "sip"
                        ? 0.32 - 0.92 * hold
                        : action === "release"
                          ? 0.3 + 0.82 * smooth(1.7, 3, elapsed)
                          : action === "inspect" || action === "sniff"
                            ? -0.78
                            : track) -
        sleeping * (0.78 + 0.23 * Math.sin(elapsed * 3.6));
      const idle = !action && frameState.walkPhase == null;
      const dt = Math.max(0, time - lastExpression);
      lastExpression = time;
      idleSmile = mix(idleSmile, idle ? 1 : 0, 1 - Math.exp(-dt * 10));
      const grin = idleSmile * Math.max(0, Math.sin(time * 1.11 - 0.55)) ** 4;
      const wonder =
        sky || ["watch", "inspect", "pop", "follow", "release"].includes(action)
          ? attention
          : 0;
      const surprise = Math.max(
        tossReach * 0.88,
        Math.abs(flinch),
        wonder * (0.7 + 0.3 * Math.sin(elapsed * 3)),
      );
      const relax =
        rest ||
        ["warm", "dance", "play", "catch", "bounce", "sniff", "paint"].includes(
          action,
        )
          ? attention
          : 0;
      const moodSmile =
        mood === "happy" ? 0.48 : mood === "tired" ? -0.38 : 0.04;
      const smile =
        mix(moodSmile, 0.94, Math.max(grin * 0.85, joy, relax * 0.72)) -
        surprise * 0.25;
      const opening = Math.max(
        action === "sip" ? hold * 0.7 : 0,
        joy,
        chewing * 0.68,
        surprise * 0.85,
        grin * 0.61,
        action === "listen" ? 0.32 + 0.26 * Math.sin(time * 5.2) : 0,
      );
      const blink = Math.max(blinkAt(time, mood === "tired"), sleeping);
      const focus =
        action === "follow" || action === "paint"
          ? 0.73 * Math.sin(elapsed * 4)
          : action === "window"
            ? 0.31 + facing * (0.64 - 1.28 * smooth(0.4, 1.32, elapsed))
            : 0.88;
      const gaze = mix(
        Math.sin(time * 0.82 + 1.1) * 0.63 + look * 0.67,
        focus,
        Math.max(raise, Math.abs(tilt) * 0.75),
      );
      const pose = moveJoints(rig, {
        mood,
        ...frameState,
        attention,
        tilt,
        action,
        elapsed,
        raise,
        dance,
        flinch,
      });
      // A tap can interrupt a step while a paw is still in the air.
      if (stoppingPose) {
        const t = smooth(0, 0.16, time - stoppedAt);
        if (t === 1) stoppingPose = null;
        else
          pose.forEach(([x, y], i) => {
            const [a, b] = stoppingPose![i];
            pose[i] = [mix(a, x, t), mix(b, y, t)];
          });
      }
      if (trick) {
        if (!crystal) {
          const layer = canvas.cloneNode(false) as HTMLCanvasElement;
          layer.className = "crystal-trick";
          layer.width = layer.height = 384;
          layer.style.cssText =
            "pointer-events:none;inset:-25%;width:150%;height:150%";
          element.append(layer);
          crystal = layer.getContext("2d")!;
        }
        crystal!.canvas.hidden = false;
        crystalTrick(crystal!, beat, facing, pose[9]);
      }
      lastPose = pose;
      renderer.render(
        pose,
        facing,
        blink,
        gaze,
        smile,
        opening,
        tilt,
        surprise,
      );
    }
  };
  image.onload = () => {
    if (disposed || !element.isConnected) return;
    renderer = drawSystem(canvas, image, layout, rig);
    if (!renderer) return;
    paint();
    element.classList.add("rig-ready");
  };
  image.src = skinSource(outfit);
  const contextLost = () => element.classList.remove("rig-ready");
  canvas.addEventListener("webglcontextlost", contextLost);
  const readyToWalk = () =>
    !reduce.matches &&
    Boolean(renderer || (atlas?.complete && atlas.naturalWidth));
  const showSteps = (state: PoseState, direction: number) => {
    const next = state.walkPhase != null && readyToWalk();
    if (next !== walking) {
      stoppingPose = next || reduce.matches ? null : lastPose;
      stoppedAt = state.time;
      walking = next;
      element.classList.toggle("rig-walking", walking);
      previous = -Infinity;
    }
    if (!walking || element.classList.contains("rig-ready")) return;
    const travel =
      (state.walkPhase! * stepLength * 2) % (first.length + second.length);
    const step = travel < first.length ? first : second;
    const distance = step === first ? travel : travel - first.length;
    const start = step.poses[0][1];
    // Choose the closest drawn contact, then pin that paw while the frame is held.
    const [cell, contact] = step.poses.reduce((closest, pose) =>
      Math.abs(start - pose[1] - distance) <
      Math.abs(start - closest[1] - distance)
        ? pose
        : closest,
    );
    element.style.setProperty(
      "--step-offset",
      `${(100 * (start - contact - distance)) / 256}%`,
    );
    if (cell !== previousCell) {
      atlas!.style.setProperty("--step-cell", `${-cell * 12.5}%`);
      previousCell = cell;
    }
    element.style.setProperty("--step-direction", String(direction));
  };
  const motionChanged = () => {
    showSteps(frameState, facing);
    paint();
  };
  reduce.addEventListener("change", motionChanged);
  return {
    readyToWalk,
    draw(state: PoseState, direction = 1) {
      frameState = state;
      showSteps(state, direction);
      if (
        direction === facing &&
        (reduce.matches ||
          (state.walkPhase == null &&
            !state.sit &&
            state.time - previous < 1 / 60 - 0.001))
      )
        return;
      facing = direction;
      previous = state.time;
      paint();
    },
    destroy() {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", contextLost);
      reduce.removeEventListener("change", motionChanged);
      crystal?.canvas.remove();
      renderer?.destroy();
    },
  };
}

export function animateMeerkat(
  element: HTMLElement,
  options: AnimationOptions = {},
) {
  const rig = mountMeerkat(element, options.mood);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let frame = 0,
    action = options.action,
    until = action ? start + 760 : 0,
    began = start;
  const update = (now: number) => {
    const time = (now - start) / 1000;
    const walking = action === "walk" && now < until;
    const elapsed = (now - began) / 1000;
    rig.draw(
      {
        time,
        walkPhase: walking ? elapsed / ((until - began) / 1000) : null,
        sit: options.sit ?? 0,
        action: now < until ? action : options.rest?.(),
        elapsed,
      },
      options.direction?.() ?? 1,
    );
    if (!reduce.matches) frame = requestAnimationFrame(update);
  };
  const motionChanged = () => {
    cancelAnimationFrame(frame);
    update(performance.now());
  };
  reduce.addEventListener("change", motionChanged);
  update(start);
  return {
    play(next: string, duration = 760) {
      action = next;
      began = performance.now();
      until = began + duration;
    },
    stop() {
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", motionChanged);
      rig.destroy();
    },
  };
}
