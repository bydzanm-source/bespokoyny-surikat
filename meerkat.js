import { sprite, toAsset } from "./game.js?v=18";

// Each pose records the atlas cell and the x coordinate of its planted paw in the 256px frame.
const mainSteps = [
  { length: 52, poses: [[1, 152], [6, 117], [3, 102]] },
  { length: 49, poses: [[5, 150], [7, 126], [0, 104]] }
];
const plainSteps = [
  { length: 51, poses: [[1, 161], [6, 126], [3, 111]] },
  { length: 35, poses: [[5, 153], [0, 140], [7, 123]] }
];
const stepsFor = outfit => outfit === "plain" ? plainSteps : mainSteps;
export const stepLength = 21;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const add = ([x, y], dx, dy) => [x + dx, y + dy];
const rotate = ([x, y], [px, py], angle) => [
  px + (x - px) * Math.cos(angle) - (y - py) * Math.sin(angle),
  py + (x - px) * Math.sin(angle) + (y - py) * Math.cos(angle)
];

// Joint coordinates are measured on the calm 256px illustrations, in image space.
const base = {
  pelvis: [132, 192], chest: [133, 153], neck: [135, 120],
  nearArm: [[105, 137], [96, 169], [94, 195]],
  farArm: [[163, 138], [173, 165], [177, 190]],
  nearLeg: [[121, 190], [114, 216], [111, 240]],
  farLeg: [[147, 191], [151, 218], [159, 241]],
  tail: [[103, 206], [82, 226], [62, 232]],
  eyes: [[123, 86, 19, 16], [156, 77, 16, 16]]
};
const costumes = {
  plain: {},
  astronomer: {
    legSeam: 130,
    neck: [133, 111], nearArm: [[101, 128], [96, 157], [100, 177]],
    farArm: [[162, 129], [169, 155], [173, 176]], nearLeg: [[116, 187], [108, 215], [111, 241]],
    farLeg: [[148, 186], [145, 215], [151, 240]], eyes: [[123, 73, 16, 15], [153, 72, 15, 15]]
  },
  forester: {
    neck: [132, 110], nearArm: [[97, 124], [86, 153], [83, 171]],
    farArm: [[160, 125], [172, 150], [179, 170]], nearLeg: [[122, 203], [111, 225], [118, 242]],
    farLeg: [[147, 195], [140, 223], [134, 239]], tail: [[99, 202], [74, 221], [54, 222]],
    eyes: [[121, 72, 16, 16], [154, 71, 15, 16]]
  },
  meerkat: {
    neck: [132, 115], nearArm: [[98, 134], [86, 163], [82, 181]],
    farArm: [[163, 135], [175, 161], [180, 174]], nearLeg: [[119, 190], [111, 221], [122, 241]],
    farLeg: [[148, 186], [150, 216], [144, 233]], tail: [[101, 198], [77, 216], [53, 219]],
    eyes: [[123, 77, 16, 15], [155, 75, 15, 15]]
  },
  raincoat: {
    neck: [132, 112], nearArm: [[99, 128], [86, 152], [81, 174]],
    farArm: [[161, 130], [171, 151], [182, 170]], nearLeg: [[118, 190], [116, 216], [124, 241]],
    farLeg: [[148, 188], [149, 215], [142, 236]], tail: [[101, 198], [74, 216], [55, 219]],
    eyes: [[123, 72, 16, 15], [154, 72, 15, 15]]
  },
  heisenberg: {
    neck: [133, 115], nearArm: [[100, 133], [88, 158], [83, 179]],
    farArm: [[161, 133], [175, 157], [181, 173]], nearLeg: [[119, 191], [116, 218], [124, 241]],
    farLeg: [[145, 188], [146, 215], [141, 236]], eyes: [[122, 73, 16, 15], [154, 73, 15, 15]]
  },
  golden: {
    neck: [132, 117], nearArm: [[105, 138], [92, 161], [85, 181]],
    farArm: [[159, 137], [172, 160], [178, 179]], nearLeg: [[122, 192], [115, 218], [124, 241]],
    farLeg: [[146, 190], [149, 215], [145, 234]], eyes: [[123, 83, 15, 14], [155, 82, 14, 14]]
  },
  coach: {
    neck: [131, 113], nearArm: [[99, 132], [86, 158], [83, 180]],
    farArm: [[159, 133], [173, 154], [180, 174]], nearLeg: [[120, 191], [114, 218], [121, 242]],
    farLeg: [[146, 188], [146, 215], [141, 237]], eyes: [[123, 76, 17, 15], [154, 75, 15, 15]]
  },
  hungry: {
    neck: [139, 119], pelvis: [132, 192], chest: [137, 152],
    nearArm: [[105, 127], [100, 146], [122, 161]], farArm: [[169, 127], [181, 145], [168, 161]],
    nearLeg: [[115, 194], [110, 221], [113, 242]], farLeg: [[151, 196], [152, 221], [156, 241]],
    tail: [[103, 209], [78, 223], [57, 224]], eyes: [[132, 79, 17, 15], [170, 83, 14, 15]],
    mouth: [153, 107, 17, 9]
  },
  devil: {
    neck: [132, 119], nearArm: [[103, 138], [90, 163], [83, 182]],
    farArm: [[159, 139], [170, 161], [179, 178]], nearLeg: [[121, 204], [116, 222], [122, 241]],
    farLeg: [[147, 201], [146, 219], [139, 236]], tail: [[104, 207], [80, 222], [57, 224]],
    eyes: [[123, 77, 16, 15], [154, 76, 15, 15]]
  }
};

const skinSource = (outfit, mood) => outfit === "hungry" ? toAsset("meerkat_hungry.png") : sprite(outfit, mood);

export function meerkatArt(outfit, mood = "calm", alt = "Сурикат", walks = false) {
  return `<span class="meerkat-rig" data-outfit="${outfit}"><img src="${skinSource(outfit, mood)}" alt="${alt}">
    <canvas width="256" height="256" aria-hidden="true"></canvas>
    ${walks ? `<span class="meerkat-steps" aria-hidden="true"><img src="${toAsset(`cave_${outfit}_walk.webp`)}" alt=""></span>` : ""}</span>`;
}

function bindPose(layout) {
  const joints = [
    layout.pelvis, layout.chest, layout.neck, add(layout.neck, -2, -57),
    ...layout.nearArm, ...layout.farArm, ...layout.nearLeg, add(layout.nearLeg[2], 15, 0),
    ...layout.farLeg, add(layout.farLeg[2], 15, 0), ...layout.tail
  ];
  const parent = [0, 0, 1, 2, 1, 4, 5, 1, 7, 8, 0, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19];
  const bones = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [7, 8], [8, 9], [10, 11], [11, 12], [12, 13],
    [14, 15], [15, 16], [16, 17], [18, 19], [19, 20]];
  return { joints, parent, bones };
}

function weightVertex(x, y, joints, part) {
  const neck = joints[2][1], hip = joints[0][1];
  const armHeight = smooth(neck + 9, neck + 29, y) * (1 - smooth(194, 212, y));
  const nearArm = armHeight * (1 - smooth(joints[4][0] - 13, joints[4][0] + 12, x));
  const farArm = armHeight * smooth(joints[7][0] - 11, joints[7][0] + 13, x);
  const head = 1 - smooth(neck - 8, neck + 12, y);
  const chest = 1 - smooth(joints[1][1] - 4, hip - 6, y);
  const nearElbow = smooth(joints[5][1] - 14, joints[5][1] + 12, y);
  const farElbow = smooth(joints[8][1] - 14, joints[8][1] + 12, y);
  // Match both strips at the hip seam, then assign each sole to just one foot.
  const tail = part ? Number(part === "tail") : smooth(192, 212, y) * (1 - smooth(87, 105, x));
  const right = mix(smooth(120, 146, x), Number(part === "far"), smooth(216, 228, y));
  const tip = 1 - smooth(67, 99, x);
  const leg = smooth(hip - 5, 212, y);
  const paw = smooth(207, 236, y);
  const bend = .4 * Math.sin(Math.PI * smooth(199, 236, y));
  const body = (1 - tail) * (1 - nearArm) * (1 - farArm);
  const torso = body * (1 - leg);
  const left = body * leg * (1 - right), far = body * leg * right;
  const thigh = (1 - paw) * (1 - bend), sole = paw * (1 - bend);
  return [
    torso * (1 - head) * (1 - chest), torso * (1 - head) * chest, torso * head,
    nearArm * (1 - tail) * (1 - nearElbow), nearArm * (1 - tail) * nearElbow,
    farArm * (1 - tail) * (1 - farElbow), farArm * (1 - tail) * farElbow,
    left * thigh, left * bend, left * sole, far * thigh, far * bend, far * sole,
    tail * (1 - tip), tail * tip
  ];
}

// The feet pass in front of one another. Keep the hem continuous and give
// each paw a separate strip of triangles below it.
function bodyMesh(layout) {
  const vertices = [], triangles = [];
  const crossed = layout.farLeg[2][0] < 150;
  const split = layout.legSeam ?? 135;
  const tail = crossed ? 102 : 98;
  function patch(left, right, top, bottom, part) {
    const cols = Math.ceil((right - left) / 8);
    for (let y = top; y <= bottom; y += part ? 4 : 8) {
      for (let col = 0; col <= cols; col++) {
        const i = vertices.length;
        const t = col / cols;
        const x = mix(left, right, t);
        let point = [x, y, part, x, y];
        if (crossed && (part === "near" || part === "far")) {
          // The rear toes are hidden under the nearer leg in the standing
          // illustration. Sample the complete paw of the same costume.
          const edge = [131, 131, 130, 130, 131, 134, 136, 135, 132, 130, 130][(y - 216) / 4];
          const u = mix(tail, edge, t);
          const back = part === "far";
          const start = smooth(216, 240, y);
          const offset = back ? mix(29, 17, smooth(216, 240, y)) : 0;
          point = [u + offset, y - (back ? start * 3 : 0), part, u, y];
        }
        vertices.push(point);
        if (y === bottom || col === cols) continue;
        triangles.push(i, i + cols + 1, i + 1, i + 1, i + cols + 1, i + cols + 2);
      }
    }
  }
  patch(0, 256, 0, 216);
  patch(0, tail, 216, 256, "tail");
  patch(crossed ? 131 : split, crossed ? 163 : 256, 216, 256, "far");
  patch(tail, split, 216, 256, "near");
  return { vertices, triangles };
}

function drawSystem(canvas, image, layout, rig) {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const makeShader = (kind, source) => {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const vertex = makeShader(gl.VERTEX_SHADER, `
    attribute vec2 point;
    attribute vec2 tex;
    varying vec2 uv;
    uniform float facing;
    void main() {
      gl_Position = vec4((point.x / 128.0 - 1.0) * facing, 1.0 - point.y / 128.0, 0.0, 1.0);
      uv = tex;
    }`);
  const fragment = makeShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D skin;
    uniform vec4 nearEye;
    uniform vec4 farEye;
    uniform vec4 mouth;
    uniform vec3 face;
    uniform float blink;
    uniform float tilt;
    vec2 eyelid(vec2 p, vec4 eye) {
      vec2 local = (p - eye.xy) / eye.zw;
      float amount = blink * (1.0 - smoothstep(0.35, 1.0, abs(local.x)));
      float soft = 1.0 - smoothstep(0.45, 1.0, abs(local.y));
      local.y = sign(local.y) * mix(abs(local.y), pow(abs(local.y), 0.16), amount * soft);
      float focus = 1.0 - smoothstep(0.38, 1.0, length(local));
      float brow = (1.0 - smoothstep(0.30, 0.94, abs(local.x)))
        * (1.0 - smoothstep(0.16, 0.54, abs(local.y + 0.79)));
      return vec2(p.x - face.x * focus * eye.z * .16,
        eye.y + (local.y + brow * face.y * .13 + tilt * focus * .16) * eye.w);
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
      vec2 lip = (p - mouth.xy) / mouth.zw;
      float lipMask = 1.0 - smoothstep(.44, 1.0, length(lip));
      float corner = smoothstep(.08, .68, abs(lip.x));
      p.y += (face.y * corner * .40 - lip.y * face.z * .38) * lipMask * mouth.w;
      gl_FragColor = texture2D(skin, p);
      if (blink > .64) gl_FragColor.rgb = restingLid(restingLid(gl_FragColor.rgb, nearEye), farEye);
    }`);
  const program = gl.createProgram();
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
  const attribute = (name, buffer, data) => {
    const location = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, name === "point" ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(location);
  };
  const { vertices, triangles } = bodyMesh(layout);
  const textureCoords = new Float32Array(vertices.flatMap(([, , , u, v]) => [u / 256, v / 256]));
  const points = new Float32Array(textureCoords.length);
  attribute("point", pointBuffer, points);
  attribute("tex", texBuffer, textureCoords);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangleBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform4fv(gl.getUniformLocation(program, "nearEye"), layout.eyes[0].map(n => n / 256));
  gl.uniform4fv(gl.getUniformLocation(program, "farEye"), layout.eyes[1].map(n => n / 256));
  const [leftEye, rightEye] = layout.eyes;
  const mouth = layout.mouth ?? [rightEye[0] - 11, (leftEye[1] + rightEye[1]) / 2 + 23, 18, 9];
  gl.uniform4fv(gl.getUniformLocation(program, "mouth"), mouth.map(n => n / 256));
  const tiltUniform = gl.getUniformLocation(program, "tilt");
  const faceUniform = gl.getUniformLocation(program, "face");
  const blinkUniform = gl.getUniformLocation(program, "blink");
  const facingUniform = gl.getUniformLocation(program, "facing");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const weights = vertices.map(([x, y, part]) => {
    const values = weightVertex(x, y, rig.joints, y > 216 ? part : null);
    const total = values.reduce((sum, weight) => sum + weight, 0);
    return values.flatMap((weight, bone) => weight / total > .001 ? [[bone, weight / total]] : []);
  });
  const bindAngles = rig.bones.map(([i, j]) => angle(rig.joints[i], rig.joints[j]));
  gl.clearColor(0, 0, 0, 0);
  return {
    render(pose, facing, blink, gaze = 0, smile = 0, talking = 0, tilt = 0) {
      if (gl.isContextLost()) return;
      const transforms = rig.bones.map(([i, j], k) => {
        const [x, y] = rig.joints[i];
        const [tx, ty] = pose[i];
        // Interpolate leg landmarks directly. Rotating adjacent bones in opposite
        // directions folds the texture at the knee in a deep crouch.
        const turn = i >= 10 && i < 18 ? 0 : angle(pose[i], pose[j]) - bindAngles[k];
        const c = Math.cos(turn), s = Math.sin(turn);
        return [c, s, tx - x * c + y * s, ty - x * s - y * c];
      });
      for (let i = 0; i < vertices.length; i++) {
        const [x, y] = vertices[i];
        let px = 0, py = 0;
        for (const [bone, weight] of weights[i]) {
          const [c, s, tx, ty] = transforms[bone];
          px += (c * x - s * y + tx) * weight;
          py += (s * x + c * y + ty) * weight;
        }
        points[i * 2] = px;
        points[i * 2 + 1] = py;
      }
      gl.uniform1f(tiltUniform, tilt);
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
      [pointBuffer, texBuffer, triangleBuffer].forEach(buffer => gl.deleteBuffer(buffer));
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  };
}

const angle = ([x, y], [a, b]) => Math.atan2(b - y, a - x);
const length = ([x, y], [a, b]) => Math.hypot(a - x, b - y);
const from = ([x, y], distance, turn) => [x + distance * Math.cos(turn), y + distance * Math.sin(turn)];

// Time is distance in steps. During stance the paw moves backwards exactly
// as fast as the body advances. The swing travels between two floor contacts.
function footAt(step, end, side) {
  if (!step || step >= end) return [0, 0];
  const center = 2 * Math.round((step - side) / 2) + side;
  const start = Math.max(0, center - .5);
  const finish = Math.min(end, center + .5);
  const u = smooth(start, finish, step);
  const contact = mix(Math.max(0, center - 1), Math.min(end, center + 1), u);
  const lift = Math.sin(Math.PI * u) * Math.min(1, finish - start + .15);
  return [(contact - step) * stepLength, lift];
}

function moveJoints(rig, state) {
  const { joints: bind, parent } = rig;
  const { time, sit = 0, mood, action, elapsed = 0, look = 0 } = state;
  const idle = Math.sin(time * 2.45);
  const scan = Math.sin(time * .82 + .8) * .45 + Math.sin(time * 1.47) * .17;
  const tired = mood === "tired";
  const pose = [...bind];
  const hop = action === "hop" ? Math.sin(Math.PI * clamp((elapsed - .12) / .42, 0, 1)) : 0;
  const crouch = action === "hop" ? Math.sin(Math.PI * clamp(elapsed / .15, 0, 1)) * 5
    + Math.sin(Math.PI * clamp((elapsed - .52) / .15, 0, 1)) * 3 : 0;
  const nibble = action === "nibble" ? Math.sin(Math.PI * clamp(elapsed / .42, 0, 1)) : 0;
  const perk = action === "perk" ? Math.sin(Math.PI * clamp(elapsed / .72, 0, 1)) : 0;
  const listen = action === "listen" ? Math.sin(time * 5.2) : 0;
  const { attention = 0, tilt = 0 } = state;
  const sniff = action === "sniff" ? attention * Math.sin(elapsed * 15) : 0;
  const warming = action === "warm" ? attention : 0;
  const lean = attention * (action === "nap" ? -3 : action === "watch" ? 1 : 5);
  const step = (state.walkPhase ?? 0) * 2;
  const end = (state.walkLength ?? 1) * 2;
  const weight = Math.sin(Math.PI * step);
  const stride = Math.sin(2 * Math.PI * step) * .5;
  const shift = -sit * 5 + weight * 1.8;
  const rise = sit * 13 + crouch - hop * 23 - weight * weight * 3.4;
  pose[0] = add(bind[0], shift, rise);
  pose[1] = add(bind[1], shift + idle * .8 + lean * .55 - stride * 1.7, rise - idle * 1.1 + tired * 1.5);
  pose[2] = add(bind[2], shift - sit * 2 + look * 3 + nibble * 9 + listen * 1.1 + lean + sniff,
    rise - idle * 1.55 + tired * 2.6 + nibble * 10 - perk * 3 - tilt * 4 + sniff * 1.4);
  const turn = scan * .052 + look * .105 + nibble * .23 - perk * .11 + listen * .062 + weight * .023 - tilt * .16 + sniff * .03;
  pose[3] = rotate(add(bind[3], pose[2][0] - bind[2][0], pose[2][1] - bind[2][1]), pose[2], turn);
  for (const [shoulder, direction] of [[4, 1], [7, -1]]) {
    const elbow = shoulder + 1, paw = shoulder + 2;
    pose[shoulder] = add(bind[shoulder], pose[1][0] - bind[1][0], pose[1][1] - bind[1][1]);
    const swing = (weight * .18 - sit * .07) * direction - perk * .19 * direction - hop * .14 * direction
      - warming * (.23 + .07 * Math.sin(elapsed * 8 + direction))
      - attention * (action === "inspect" && direction === -1 ? .21 : 0);
    const move = (index, rotation) => {
      const pivot = parent[index];
      const offset = rotate(bind[index], bind[pivot], rotation);
      return add(pose[pivot], offset[0] - bind[pivot][0], offset[1] - bind[pivot][1]);
    };
    pose[elbow] = move(elbow, swing);
    pose[paw] = move(paw, swing + nibble * .2 - warming * .16);
  }
  for (const [hip, side] of [[10, 1], [14, -1]]) {
    const knee = hip + 1, foot = hip + 2, toe = hip + 3;
    pose[hip] = add(bind[hip], shift, rise);
    const [reach, lift] = footAt(step, end, side === 1 ? 0 : 1);
    pose[foot] = add(bind[foot], reach - hop * 2, -lift * 10 - hop * 20);
    pose[knee] = add(bind[knee], reach * .49 + 3 * lift + sit * (1 - side * 2),
      rise * .49 - lift * 6 - hop * 10);
    pose[toe] = from(pose[foot], 15, hop * .2);
  }
  pose[18] = add(bind[18], shift, rise * .50);
  pose[19] = from(pose[18], length(bind[18], bind[19]), angle(bind[18], bind[19]) + idle * .07 + weight * .11 + sit * .13);
  pose[20] = from(pose[19], length(bind[19], bind[20]), angle(bind[19], bind[20]) + Math.sin(time * 2.45 - .8) * .14 + sit * .1);
  return pose;
}

function blinkAt(time, tired) {
  const stamps = tired ? [2, 5.2, 7.7, 8.02] : [2.4, 6.1, 9.2, 9.52];
  const cycle = time % (tired ? 10.8 : 13.4);
  return Math.max(...stamps.map(at => {
    const age = cycle - at;
    return smooth(0, .065, age) * (1 - smooth(.065, .18, age));
  }));
}

export function mountMeerkat(element, mood = "calm") {
  const canvas = element.querySelector("canvas");
  const outfit = element.dataset.outfit;
  const atlas = element.querySelector(".meerkat-steps img");
  const [first, second] = stepsFor(outfit);
  let previousCell = -1;
  let walking = false;
  const layout = { ...base, ...costumes[outfit] };
  const rig = bindPose(layout);
  const image = new Image();
  let renderer, disposed = false;
  let previous = -Infinity;
  let facing = 1;
  let frameState = { time: 0 };
  let lastPose, stoppingPose, stoppedAt;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const paint = () => {
    if (!renderer) return;
    if (reduce.matches) renderer.render(rig.joints, Math.sign(facing) || 1, 0);
    else {
      const { action, elapsed = 0, look = 0, time } = frameState;
      const joy = action === "perk" || action === "hop" ? Math.sin(Math.PI * clamp(elapsed / .8, 0, 1)) : 0;
      const chewing = action === "nibble" ? Math.abs(Math.sin(elapsed * 17)) * (1 - smooth(.28, .5, elapsed)) : 0;
      const smile = (mood === "happy" ? .53 : mood === "tired" ? -.31 : .12) + joy * 1.05;
      const rest = action === "nap" || action === "nest";
      const end = rest ? 4.2 : 2.65;
      const attention = frameState.observing ? smooth(0, .54, elapsed) * (1 - smooth(end - .55, end, elapsed)) : 0;
      const sleeping = action === "nap" ? attention : 0;
      const tilt = attention * (action === "watch" ? 1 + .26 * Math.sin(elapsed * 3)
        : action === "warm" ? .44 : action === "inspect" || action === "sniff" ? -.78 : 0)
        - sleeping * (.78 + .23 * Math.sin(elapsed * 3.6));
      const blink = Math.max(blinkAt(time, mood === "tired"), chewing * .18, sleeping);
      const gaze = mix(Math.sin(time * .82 + 1.1) * .63 + look * .67, .72, Math.abs(tilt) * .75);
      const pose = moveJoints(rig, { mood, ...frameState, attention, tilt });
      // A tap can interrupt a step while a paw is still in the air.
      if (stoppingPose) {
        const t = smooth(0, .16, time - stoppedAt);
        if (t === 1) stoppingPose = null;
        else pose.forEach(([x, y], i) => {
          const [a, b] = stoppingPose[i];
          pose[i] = [mix(a, x, t), mix(b, y, t)];
        });
      }
      lastPose = pose;
      renderer.render(pose, facing, blink, gaze, smile + (rest || action === "warm" ? attention * .42 : 0), chewing, tilt);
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
  const readyToWalk = () => !reduce.matches && Boolean(renderer || (atlas?.complete && atlas.naturalWidth));
  const showSteps = (state, direction) => {
    const next = state.walkPhase != null && readyToWalk();
    if (next !== walking) {
      stoppingPose = next || reduce.matches ? null : lastPose;
      stoppedAt = state.time;
      walking = next;
      element.classList.toggle("rig-walking", walking);
      previous = -Infinity;
    }
    if (!walking || element.classList.contains("rig-ready")) return;
    const travel = (state.walkPhase * stepLength * 2) % (first.length + second.length);
    const step = travel < first.length ? first : second;
    const distance = step === first ? travel : travel - first.length;
    const start = step.poses[0][1];
    // Choose the closest drawn contact, then pin that paw while the frame is held.
    const [cell, contact] = step.poses.reduce((closest, pose) =>
      Math.abs(start - pose[1] - distance) < Math.abs(start - closest[1] - distance) ? pose : closest
    );
    element.style.setProperty("--step-offset", `${100 * (start - contact - distance) / 256}%`);
    if (cell !== previousCell) {
      atlas.style.setProperty("--step-cell", `${-cell * 12.5}%`);
      previousCell = cell;
    }
    element.style.setProperty("--step-direction", direction);
  };
  const motionChanged = () => {
    showSteps(frameState, facing);
    paint();
  };
  reduce.addEventListener("change", motionChanged);
  return {
    readyToWalk,
    draw(state, direction = 1) {
      frameState = state;
      showSteps(state, direction);
      if (direction === facing && (reduce.matches || state.walkPhase == null && !state.sit && state.time - previous < 1 / 60 - .001)) return;
      facing = direction;
      previous = state.time;
      paint();
    },
    destroy() {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", contextLost);
      reduce.removeEventListener("change", motionChanged);
      renderer?.destroy();
    }
  };
}

export function animateMeerkat(element, options = {}) {
  const rig = mountMeerkat(element, options.mood);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let frame, action = options.action, until = action ? start + 760 : 0, began = start;
  const update = now => {
    const time = (now - start) / 1000;
    const walking = action === "walk" && now < until;
    const elapsed = (now - began) / 1000;
    rig.draw({
      time, walkPhase: walking ? elapsed / ((until - began) / 1000) : null,
      sit: options.sit ?? 0, action: now < until ? action : options.rest?.(), elapsed
    }, options.direction?.() ?? 1);
    if (!reduce.matches) frame = requestAnimationFrame(update);
  };
  const motionChanged = () => {
    cancelAnimationFrame(frame);
    update(performance.now());
  };
  reduce.addEventListener("change", motionChanged);
  update(start);
  return {
    play(next, duration = 760) {
      action = next;
      began = performance.now();
      until = began + duration;
    },
    stop() {
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", motionChanged);
      rig.destroy();
    }
  };
}
