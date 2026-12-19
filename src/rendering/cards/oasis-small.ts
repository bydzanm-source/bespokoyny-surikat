import { meadowTools } from "./day-small";

// Indices follow the pairs of actions in Капля and Ручей.
export function paintDesert(
  c: CanvasRenderingContext2D,
  id: string,
  index: number,
  t: number,
  p: number,
) {
  const {
    at,
    grad,
    path,
    oval,
    glow,
    star,
    magic,
    heart,
    leaf,
    flower,
    grass,
    steam,
    cup,
    fruit,
    water,
    paw,
    notes,
    rock,
    hill,
    flag,
    home,
    wind,
    face,
    mouse,
    bird,
    skyBlue,
    feather,
    pillow,
    night,
    pond,
    sand,
    sun,
    trail,
    rings,
    lift,
    travel,
    hop,
    wave,
    ink,
    cream,
    gold,
    red,
  } = meadowTools(c, t, p);
  const tau = Math.PI * 2,
    ocean = "#44e8db",
    plum = "#7956bf",
    coral = "#ff808b";
  const progress = (i: number) => Math.max(0, Math.min(1, 3 * p - i * 0.37));
  const sway = 0.13 * wave(1.7);
  function frond() {
    at(0, 58, 1, sway * 0.3, () => {
      path("M39 0Q48 -36 38 -84", null, ink, 13);
      path("M39 0Q48 -36 38 -84", null, "#de7e46", 8);
      for (let j = 0; j < 6; j++)
        at(39, -85, 1, j * 0.55 - 1.6 + sway * 0.4, () => {
          path(
            "M0 0Q-26 -45 -3 -72L3 -59 7 -67Q20 -25 0 0",
            grad(-72, 0, "#ecff94", "#3bc488", "#176961"),
            ink,
            2,
          );
          path("M0 0Q-7 -32 -3 -62", null, "#fff5b997", 2);
        });
      for (let i = 0; i < 2; i++) fruit(31 + i * 15, -76, 0.38, gold, true);
    });
  }
  function shell(x: number, y: number, s: number, color: string) {
    at(x, y, s, 0.18 * wave(1.5, x), () => {
      for (let i = -3; i <= 3; i++)
        at(0, 0, 1, i * 0.32, () => {
          path(
            "M0 0Q-31 -53 -2 -57Q23 -58 0 0",
            grad(-57, 0, cream, color, "#af507b"),
            ink,
            1.8,
          );
          oval(-5, -45, 2, 6, "#fffbd9b0");
        });
      oval(0, 0, 13, 9, cream, ink);
      star(5, -9, 6 + lift);
    });
  }
  function comb() {
    at(-38 * hop, 4 + 12 * wave(4), 1, -0.53 + sway, () => {
      for (let i = -4; i <= 4; i++) path(`M${11 * i} -14v36`, null, ink, 9);
      for (let i = -4; i <= 4; i++) path(`M${11 * i} -14v35`, null, cream, 5);
      path(
        "M-51 -6Q-65 -43 0 -43Q66 -43 51 -6Z",
        grad(-43, -6, cream, coral, plum),
        ink,
      );
      oval(0, -25, 11, 14, skyBlue(), cream);
      star(-4, -31, 5);
    });
  }
  function medal() {
    at(0, lift + 51 * travel, 1, sway, () => {
      path(
        "M-24 13L-44 66 -21 54 -11 70 0 27 16 70 22 53 43 62 22 13Z",
        red,
        ink,
      );
      oval(0, -11, 42, 42, grad(-54, 29, cream, gold, "#d45317"), ink, 3);
      oval(0, -11, 34, 34, grad(-46, 16, "#ad4e20", gold), cream, 2);
      star(0, -11, 18 + lift);
      star(26, -42, 7 - lift);
    });
  }
  function waves(x: number, y: number) {
    for (let i = 0; i < 3; i++)
      at(x, y, 1 + 0.12 * wave(3, i), 0, () => {
        const r = 18 + i * 19;
        path(
          `M${r} ${-r * 0.64}q${r * 0.73} ${r * 0.64} 0 ${r * 1.28}`,
          null,
          cream,
          4,
        );
      });
  }
  function cloud(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path(
        "M-42 9C-71 8 -58 -26 -37 -24C-32 -54 8 -54 12 -33Q32 -42 37 -18C63 -20 67 6 46 9Z",
        grad(-32, 14, "#ffffed", "#b3dcff", "#827fd5"),
        "#613e80",
        2,
      );
      path("M-29 -22Q-24 -38 -11 -37", null, "white", 4);
    });
  }
  function pebbles() {
    for (let i = 0; i < 3; i++)
      at(-47 + 46 * i, 32 - 17 * i + lift, progress(i), sway, () => {
        const color = [coral, ocean, plum][i];
        path(
          "M-21 -12L-11 -24 13 -24 23 -10 0 19Z",
          grad(-24, 17, cream, color, "#3d337c"),
          ink,
        );
        path(
          "M-21 -11H22M-12 -23L-6 -11 0 18 8 -11 13 -23",
          null,
          "#fff5debf",
          1.5,
        );
        star(-9, -16, 6 + wave(4, i) * 3);
      });
  }
  function lookout(x: number, y: number, s: number) {
    at(x, y, s, sway, () => {
      for (const side of [-1, 1]) oval(32 * side, -11, 11, 13, ink);
      oval(0, 0, 39, 33, grad(-33, 33, "#ffdd9b", "#df854e", "#864436"), ink);
      for (const side of [-1, 1]) {
        oval(side * 17, -3, 13, 14, "#602a27");
        oval(side * 16, -3, 8, 10, ink);
        oval(side * 16 - 3, -7, 3, 3, "white");
      }
      oval(0, 14, 24, 14, cream);
      path("M-9 10Q-5 5 9 10Q1 23 -9 10", ink);
      path("M-7 19Q0 24 7 19", null, ink, 2);
    });
  }
  function drop() {
    switch (index) {
      case 0:
        pond();
        at(-70 * hop, 1 - 53 * travel + lift, 1.78 - 0.49 * hop, sway, () => {
          glow(0, 0, 42, "#6defffcc");
          water(0, 0, 1);
          star(7, 3, 4 + lift * 0.5);
        });
        break;
      case 1:
        sun();
        hill();
        for (const s of [-1, 1])
          paw(
            32 * s,
            31 - 24 * hop + lift,
            1.45,
            s * (0.42 + 0.2 * wave(3)),
            cream,
          );
        break;
      case 2:
        comb();
        magic(31, 35);
        break;
      case 3:
        fruit(-54 * hop, 7 + lift, 1.96, red);
        star(32 - 54 * hop, -12, 7 + lift);
        break;
      case 4:
        oval(-6, 58, 63, 9, "#46356276");
        frond();
        pillow();
        break;
      case 5:
        home();
        for (const s of [-1, 1])
          rock(s * (69 - 52 * travel), 49 - 13 * hop, 0.39);
        star(39, -19, 8 + lift);
        break;
      case 6:
        path(
          "M-32 -53L16 -43 -21 60 -124 45Z",
          grad(-45, 64, "#fff7b2d8", "#fff57912"),
        );
        sun();
        magic(-49 + 13 * wave(1.3), 29);
        break;
      case 7:
        at(-29 - 39 * hop, -9 + lift, 1, -0.72 + 0.12 * wave(7), () =>
          feather(0, 43, 0),
        );
        heart(36, -13, 0.92);
        break;
      case 8:
        sand();
        paw(-20, -8 + lift, 1.98, wave(9) * 0.3);
        paw(34, 1 - lift, 1.36, 0.34);
        break;
      case 9:
        home();
        wind();
        break;
      case 10:
        rings(0, 0);
        for (const s of [-1, 1])
          paw(s * 33 * wave(2), s * 27 * Math.cos(2 * t), 1.6, s * 0.38, cream);
        break;
      case 11:
        at(-55 * hop, 4 + lift, 1, sway, () => {
          for (let i = 0; i < 4; i++) leaf(4, -22, 0.8, i * 0.71 - 1.08);
          for (let i = 0; i < 3; i++)
            fruit((i - 1) * 21, 22 - Math.abs(i - 1) * 22, 0.89, plum);
          star(26, -12, 6);
        });
        break;
      case 12:
        grass();
        pillow();
        leaf(0, 27, 1.03, 1.44 + sway);
        break;
      case 13:
        at(0, lift, 1, -0.14 + sway, () => {
          oval(0, 0, 46, 46, grad(-46, 45, cream, gold, "#ee7426"), ink);
          path("M-28 -7q8 11 18 0M9 -7q9 11 18 0", null, ink, 4);
          oval(0, 19, 10, 7 + 7 * hop + lift, ink);
        });
        cloud(44, -52 - lift, 0.37);
        break;
      case 14:
        lookout(38 * wave(1.65), 13 + lift, 1.06);
        path(
          "M-67 -24Q0 -92 67 -24M-65 -45L-67 -24 -48 -23M66 -43L67 -24 49 -24",
          null,
          cream,
          4,
        );
        break;
      case 15:
        wind();
        water(-46 * hop, 20 + lift, 1.42);
        break;
      case 16:
        at(-48 * hop, 13 + lift, 1, sway, () => {
          path("M-55 0Q-41 65 34 44Q46 35 55 0Z", skyBlue(), ink);
          oval(0, 0, 55, 14, cream, ink);
          oval(0, 0, 46, 10, "#d18444");
          fruit(22, -6, 0.68, gold, true);
          steam(-17, -8);
        });
        break;
      case 17:
        pond();
        hill(-10, 65, 0.92);
        for (let i = 0; i < 3; i++)
          paw(i * 27 - 43, 53 - i * 12, progress(i) * 0.79, 0.67, ink);
        break;
      case 18:
        medal();
        break;
      case 19:
        wind();
        leaf(37, 34, 2, -1.03 + sway, "#fd992a");
        break;
      case 20:
        for (let i = 0; i < 5; i++) leaf(9, 53, 1.7, i * 0.59 - 1.22 + sway);
        for (let i = 0; i < 3; i++)
          water(-42 + i * 39, -66 + 97 * ((t * 0.36 + i / 3) % 1), 0.76);
        break;
      case 21:
        sun();
        magic(59 * wave(2) - 17, 22 + 26 * wave(3));
        break;
      case 22:
        at(-43 * hop, 47, 1, sway, () => {
          leaf(0, 6, 1.13, 1.07);
          leaf(0, 4, 0.91, -1.1);
          path("M0 0V-63", null, "#255347", 7);
          flower(0, -73, 1.8, 0.24 * wave(1.8));
        });
        steam(22, -37);
        break;
      case 23:
        paw(-68 * hop, 7 + lift, 2.52, 0.55 - 0.79 * hop, cream);
        star(-44 - 36 * hop, -17, 8 + 14 * hop + lift);
        break;
      case 24:
        for (const s of [-1, 1])
          paw(s * (31 + lift), lift * s, 1.73 + 0.26 * wave(4), s * 0.32);
        break;
      case 25:
        shell(-13 * hop, 36 - 41 * travel, 1.32, coral);
        break;
      case 26:
        heart(0, 15, 1.48);
        notes(-39, -17);
        break;
      case 27:
        at(-47 * hop, lift, 1, sway - 0.19, () => {
          path("M-66 -20H66C47 77 -53 77 -66 -20Z", "#68be57", ink);
          path(
            "M-56 -19H56C39 52 -43 52 -56 -19Z",
            grad(-19, 35, cream, "#ff922d"),
            cream,
            4,
          );
          for (let j = -2; j <= 2; j++)
            oval(j * 16, -4 + 8 * Math.cos(j), 2, 5, "#9c4929");
        });
        break;
      case 28:
        at(0, 3, 1, 0.05 * wave(1.3), () => {
          c.scale(1, 1 - 0.94 * Math.max(0, wave(5)) ** 8);
          path("M-65 0Q0 -73 65 0Q0 73 -65 0", cream, ink, 4);
          oval(-9 * wave(2), 0, 27, 27, skyBlue(), ink);
          oval(-9 * wave(2), 0, 15, 19, ink);
          star(4 - 9 * wave(2), -9, 6);
        });
        break;
      case 29:
        at(-27, lift, 1, -0.23 + sway, () => {
          oval(0, 0, 34, 42, "#e49765", ink, 4);
          oval(0, 0, 23, 31, grad(-30, 32, "#743747", coral), ink);
          path("M-11 0Q-1 -17 10 -6T3 17", null, cream, 5);
        });
        waves(-7, 0);
        break;
      case 30:
        at(-47 * hop, 8 + lift, 1, 0.93 + sway, () => {
          for (let i = -1; i <= 1; i++) leaf(0, -36, 0.76, i * 0.58);
          path(
            "M-24 -27Q-29 -50 2 -49Q37 -47 23 -26L8 60Q2 83 -7 60Z",
            grad(-49, 65, "#ffca51", "#ff8739", "#d74424"),
            ink,
          );
          path("M-23 -17H-5M20 3H4M-11 26H-3", null, "#a44130", 3);
        });
        break;
      case 31:
        oval(0, 25, 73, 24, null, cream, 3);
        for (let i = 0; i < 4; i++)
          paw(
            73 * Math.cos(t * 2 + i * 1.57),
            25 + 24 * wave(2, i * 1.57),
            1,
            i + t * 2,
            gold,
          );
        star(0, -5, 18 + lift, t);
        break;
      case 32:
        pillow();
        at(0, -22, 0.6 + 0.21 * wave(1.18), 0, () => {
          rings(0, 0);
          heart(0, 0);
        });
        break;
      case 33:
        paw(-15, 19, 2.36, sway);
        at(3, -22, 0.68, -0.6, comb);
        star(32, 34, 9 + lift);
        break;
      case 34:
        hill();
        flag(-6, 26 - 18 * hop, 1.18);
        paw(-45, 50, 0.84, 0.5);
        break;
      case 35:
        feather(48 * wave(1.6), 39 + 13 * wave(2), 0.53 * wave(1.9));
        break;
      case 36:
        flower(6, 23, 1.7, sway);
        water(-17 - 52 * hop, -32 + lift, 1.08);
        star(27, -31, 6 - lift);
        break;
      case 37:
        face(-9, 0, 1.1, true);
        heart(38, -41, 0.67);
        break;
      case 38:
        trail();
        at(
          46 - 65 * travel,
          37 - 31 * hop,
          0.76,
          1.05 - 1.66 * travel + sway,
          () => {
            path("M0 34V-43M0 -21L-22 -38M0 -4L21 -27", null, ink, 7);
            leaf(5, -38, 0.66, 0.41, gold);
          },
        );
        break;
      case 39:
        pillow();
        at(9, -17, 0.71, 0.67 * wave(2), night);
        break;
      case 40:
        bird(9, 14 + lift, 1.2);
        notes(-51, -17);
        break;
      case 41:
        trail();
        sun();
        heart(-39, 14, 0.86);
        break;
    }
  }
  function stream() {
    switch (index) {
      case 0:
        pond();
        rock(-7, 33, 0.67);
        flag(9, 17, 1.3);
        for (let i = 0; i < 3; i++) leaf(39, 44, 0.91, i * 0.47 - 0.3 + sway);
        break;
      case 1:
        pond();
        pebbles();
        break;
      case 2:
        hill();
        sand();
        paw(-8, 4 + lift, 2.1, sway * 2);
        break;
      case 3:
        pond();
        mouse(-45 * wave(2), 7 - 29 * Math.abs(wave(5)), 0.87, true);
        notes(-32, -22);
        break;
      case 4:
        home();
        grass();
        for (let i = 0; i < 5; i++)
          flower(
            41 * (i % 2 ? 1 : -1) + i * lift,
            43 - i * 17,
            progress(i) * 0.83,
            t * 0.32 + i,
          );
        break;
      case 5:
        for (let j = 0; j < 3; j++) {
          const a = t * 3 + (j * tau) / 3;
          oval(
            51 * Math.cos(a),
            -17 + 43 * Math.sin(a),
            14,
            14,
            grad(-54, 28, cream, [red, ocean, gold][j]),
            ink,
          );
          star(51 * Math.cos(a) - 4, -21 + 43 * Math.sin(a), 4);
        }
        paw(-7, 46, 1.21, sway, cream);
        break;
      case 6:
        home();
        fruit(-44 * travel, 38 - 23 * hop, 0.88, red);
        leaf(17, 58, 0.94, -1.1 + sway);
        star(29, -33, 9 + lift);
        break;
      case 7:
        pond();
        for (let j = 0; j < 8; j++) {
          const s = j % 2 ? 1 : -1;
          leaf(
            10 * j - 37,
            48,
            1 + 0.3 * Math.cos(j),
            s * (0.55 - travel * 1.1) + sway,
          );
        }
        water(-6, -19 + lift, 0.97);
        break;
      case 8:
        sun();
        cloud(-12 + 22 * wave(0.63), -9, 1.18);
        cloud(34 * wave(0.91), 29, 0.73);
        break;
      case 9:
        for (let i = -2; i <= 2; i++)
          at(0, 51, 0.88, sway, () => {
            c.filter = "hue-rotate(" + i * 52 + "deg)";
            feather(i * 12, 0, i * (0.34 - 0.18 * travel));
          });
        break;
      case 10:
        for (let j = 0; j < 4; j++)
          rock(
            j * lift * 0.5,
            49 - 30 * j - 32 * (1 - progress(j)),
            (1 - j * 0.16) * progress(j),
          );
        star(6, -64, 8 + lift);
        break;
      case 11: {
        oval(0, 29, 81, 35, "#ffc971", ink);
        const angle = tau * (2 * p + 0.17 * wave(2));
        c.beginPath();
        for (let a = 0; a < angle; a += 0.08)
          c.lineTo(a * 4 * Math.cos(a), 29 + a * 2 * Math.sin(a));
        c.strokeStyle = "#b06236";
        c.lineWidth = 4;
        c.stroke();
        at(
          angle * 4 * Math.cos(angle),
          29 + angle * 2 * Math.sin(angle),
          1,
          sway,
          () => path("M0 0L26 -73", null, ink, 6),
        );
        break;
      }
      case 12:
        sun();
        frond();
        rock(-19, 42, 0.61);
        break;
      case 13:
        at(-51 * hop, 6 + lift, 1, sway, () => {
          leaf(15, 28, 1.38, 1.18);
          leaf(-6, 29, 1.49, -1.47);
          oval(
            0,
            0,
            42,
            37,
            grad(-36, 38, "#e09351", "#883c3a", "#321830"),
            ink,
          );
          for (let j = 0; j < 17; j++)
            oval(
              31 * Math.cos(j) * Math.sin(j * 3),
              26 * Math.sin(j),
              4,
              3,
              "#f2b57b97",
              ink,
              1,
            );
          star(-17, -31, 8 + lift);
        });
        break;
      case 14:
        pond();
        for (let j = 0; j < 5; j++) {
          const x = j * 31 - 62;
          star(
            x,
            -21 - 18 * Math.sin(j * 0.73),
            progress(j) * (7 + wave(2, j) * 3),
          );
          star(0.87 * x, 47 + wave(2, j) * 5, progress(j) * (3 + wave(2, j)));
        }
        break;
      case 15:
        pond();
        lookout(0, -5, 1.04);
        at(0, 45, 0.69, 0, () => {
          c.scale(1, -0.38);
          c.globalAlpha = 0.54;
          lookout(lift, 1, 1);
        });
        break;
      case 16:
        home();
        for (let j = 0; j < 6; j++) {
          const a = (j * Math.PI) / 5;
          rock(56 * Math.cos(a), 41 - 74 * Math.sin(a), 0.38 * progress(j));
        }
        flower(-31, -41, 0.67, sway);
        break;
      case 17:
        lookout(36 * wave(2), 5 + 17 * wave(4), 0.96);
        for (let j = 0; j < 9; j++)
          leaf(
            (j - 4) * 12,
            58,
            0.97 + 0.4 * Math.sin(j * 2),
            (j - 4) * 0.21 + sway,
          );
        break;
      case 18:
        grass();
        cup(true);
        break;
      case 19:
        pond();
        rock(0, 33, 0.76);
        paw(lift * 3, -19, 1.9, sway * 2, cream);
        break;
      case 20:
        at(0, 54 - 41 * travel, 1, 0, sun);
        pond();
        for (let j = 0; j < 4; j++)
          oval(
            lift * (j % 2 ? 1 : -1),
            34 + j * 6,
            18 + wave(2, j) * 7,
            2,
            cream,
          );
        break;
      case 21:
        for (let j = 0; j < 3; j++)
          fruit(
            (j - 1) * 49 + 38 * (1 - progress(j)),
            41 - j * 11,
            0.56 + j * 0.42,
            gold,
            true,
          );
        star(32, -36, 8 + lift);
        break;
      case 22:
        for (const s of [-1, 1])
          at(s * 63, 48, 1, 0, () => {
            path(
              "M-26 0L-16 -87 13 -96 25 0Z",
              grad(-96, 0, "#ffcc7b", "#c15941", ink),
              ink,
            );
            path("M-20 -43L21 -52", null, "#f9965c", 6);
          });
        at(-28, 0, 0.81, 0, () => waves(-3, 4));
        break;
      case 23:
        wind();
        home();
        sand();
        heart(0, 17, 0.75);
        break;
      case 24:
        trail();
        pond();
        at(1, -19, 0.87, sway, () => {
          oval(0, 0, 46, 46, skyBlue(), ink, 4);
          oval(0, 0, 39, 39, null, cream);
          at(0, 0, 1, 0.64 + travel * tau, () => {
            path("M0 -36L12 0 0 36 -12 0Z", cream, ink);
            path("M0 -36L12 0H-12Z", red, ink);
          });
        });
        break;
      case 25:
        at(-35 * hop, 1 + lift, 1, sway * 2, () => {
          for (let j = 0; j < 5; j++)
            for (let k = -1; k <= 1; k++) {
              const size = 1 - 0.18 * Math.abs(2 - j);
              oval(
                k * 22 * size,
                -43 + j * 20,
                17 * size,
                19,
                grad(-62 + j * 20, -23 + j * 20, "#ffdc83", "#995032"),
                ink,
              );
            }
          leaf(0, -51, 0.64, 0.78);
        });
        break;
      case 26:
        grass();
        paw(0, 0, 1.84, 0.5 * wave(7));
        for (let i = 0; i < 8; i++) {
          const u = (t * 0.57 + i / 8) % 1;
          water(
            (i % 2 ? 1 : -1) * (29 + 52 * u),
            -14 + 60 * u - 53 * Math.sin(u * Math.PI),
            0.68 * (1 - u),
          );
        }
        break;
      case 27:
        pond();
        pillow();
        notes(-36, -21);
        break;
      case 28:
        hill();
        oval(0, 39, 35, 11, "#7f372e");
        for (let i = -1; i <= 1; i++)
          leaf(
            0,
            36,
            (1.05 - 0.38 * Math.abs(i)) * (1.55 - travel),
            i * 0.98 + sway,
          );
        water(-47, -58 + 69 * ((t * 0.49) % 1), 0.83);
        break;
      case 29:
        oval(0, 44, 75, 18, skyBlue(), ink);
        for (let j = 0; j < 3; j++)
          fruit(
            -43 + 43 * j,
            16 - 21 * hop * Math.sin(j * 1.6),
            0.96,
            [red, plum, gold][j],
          );
        break;
      case 30:
        pond();
        rock(-59, 35, 0.49);
        rock(62, 34, 0.45);
        paw(
          -61 * wave(2),
          -7 - 55 * Math.abs(Math.cos(t * 2)),
          1.18,
          sway,
          cream,
        );
        break;
      case 31:
        at(0, -23, 0.63, 0, night);
        at(0, 24, 1, sway * 0.4, () => {
          path(
            "M0 -19Q-20 -33 -59 -30V28Q-23 23 0 38Q24 22 59 28V-30Q17 -34 0 -19",
            cream,
            ink,
            3,
          );
          path("M0 -19V36", null, ink);
          for (let j = -1; j < 3; j++)
            path(`M-50 ${j * 9}l39 6m22 0l38 -6`, null, "#9f6349", 2);
          path(
            `M0 -18l${49 * wave(2)} -10v52L0 34Z`,
            "#fff9d8bd",
            "#c3905d",
            1.3,
          );
        });
        break;
      case 32:
        pond();
        oval(-43 * hop, 9 + lift, 51, 33, skyBlue(), ink);
        star(-23 - 43 * hop, -6 + lift, 8 + lift);
        break;
      case 33:
        trail();
        at(9, -21, 0.79, 0, medal);
        break;
      case 34:
        pond();
        for (let j = 0; j < 7; j++) {
          const u = (t * 0.19 + j / 7) % 1;
          at(
            (j % 2 ? -1 : 1) * (7 + 78 * u),
            Math.min(43, -71 + 206 * u) + wave(2, j) * 6,
            0.91,
            j + t,
            () => {
              oval(0, 0, 8, 13, grad(-14, 14, cream, coral, plum), ink, 1.4);
            },
          );
        }
        break;
      case 35:
        glow(0, 15, 73);
        rock(0, 37, 1.15);
        steam(1, 1);
        paw(-45, 6 + lift, 1.19, 0.46, cream);
        break;
      case 36:
        for (let j = 0; j < 3; j++)
          shell(
            j * 51 - 51,
            45 - 30 * (j % 2) - 22 * (1 - progress(j)),
            0.68,
            [coral, ocean, gold][j],
          );
        break;
      case 37:
        at(23 - 44 * p, 27 + lift, 0.87, 0, () => {
          at(-34, 4, 1, -t, () => {
            oval(0, 0, 34, 34, grad(-34, 34, "#ffd675", "#82412f"), ink);
            star(0, -15, 6);
          });
          at(34, 8, 1, sway, () => {
            for (let j = -1; j <= 1; j++)
              path(
                `M${j * 15} 0l-9 ${-31 + wave(9, j) * 6}m9 ${31 - wave(9, j) * 6}l-9 ${29 + wave(9, j) * 5}`,
                null,
                ink,
                4,
              );
            oval(-23, 0, 13, 13, ink);
            oval(0, 0, 23, 19, skyBlue(), ink);
            path("M-19 0H22", null, gold, 3);
            oval(-28, -4, 3, 3, cream);
          });
        });
        break;
      case 38:
        for (let j = 0; j < 12; j++) {
          const a = (j * tau) / 12 + sway;
          leaf(47 * Math.cos(a), 44 * Math.sin(a), 0.69, a + 0.17);
          flower(
            47 * Math.cos(a),
            44 * Math.sin(a),
            0.71 * progress(j * 0.46),
            a,
          );
        }
        break;
      case 39:
        night();
        pond();
        break;
      case 40:
        at(0, 7, 1, sway, () => {
          path(
            "M-64 -33L-23 -50 24 -34 65 -52V32L25 49 -20 36 -64 50Z",
            grad(-52, 50, cream, "#f3b266"),
            ink,
          );
          path("M-23 -50L-20 36M24 -34L25 49", null, "#ae7646", 2);
          for (let i = 0; i < 7; i++)
            paw(
              -49 + i * 12,
              24 - 4 * i + 8 * Math.sin(i),
              0.3 * progress(i * 0.78),
              1.25,
              ink,
            );
          water(41, -15 + lift, 0.89);
        });
        break;
      case 41:
        heart(0, 0, 1.94);
        for (const s of [-1, 1])
          paw(s * (36 + 24 * travel), 14 + lift, 1.27, -s * 1.12, cream);
        break;
    }
  }
  at(244, 130, 0.94 - 0.08 * travel, 0, id === "drop" ? drop : stream);
}
