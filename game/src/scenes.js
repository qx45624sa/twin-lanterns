// Twin Lanterns — six hand-drawn picture pairs.
// Every scene is drawn twice from the same code; `side` 0 is the original
// and side 1 carries exactly seven quiet changes. Each change is listed
// in `diffs` (scene coordinates, 580x500) so a click on either picture
// can be judged against the same list. All art is canvas shapes: no
// images, no fonts, no network.

function circle(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ellipse(c, x, y, rx, ry, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function sky(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, 500);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, 580, 500);
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 42 * s, 17 * s, fill);
  ellipse(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
  ellipse(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.stroke();
}
function pine(c, x, y, s, dark, light) {
  rect(c, x - 4 * s, y - 26 * s, 8 * s, 28 * s, '#6b4630');
  tri(c, x, y - 118 * s, x - 34 * s, y - 52 * s, x + 34 * s, y - 52 * s, dark);
  tri(c, x, y - 96 * s, x - 28 * s, y - 34 * s, x + 28 * s, y - 34 * s, light);
  tri(c, x, y - 72 * s, x - 22 * s, y - 16 * s, x + 22 * s, y - 16 * s, dark);
}
function roundTree(c, x, y, s, leaf, fruit) {
  rect(c, x - 5 * s, y - 52 * s, 10 * s, 54 * s, '#7a4b2c');
  circle(c, x, y - 86 * s, 40 * s, leaf);
  circle(c, x - 32 * s, y - 62 * s, 27 * s, leaf);
  circle(c, x + 32 * s, y - 62 * s, 27 * s, leaf);
  if (fruit) {
    for (const [fx, fy] of [[-20, -96], [14, -108], [26, -70], [-34, -66], [2, -76]]) {
      circle(c, x + fx * s, y + fy * s, 5.5 * s, fruit);
    }
  }
}
function house(c, x, y, w, h, wall, roof, door, winLit) {
  rect(c, x, y - h, w, h, wall);
  tri(c, x - 10, y - h, x + w / 2, y - h - 44, x + w + 10, y - h, roof);
  rrect(c, x + w / 2 - 13, y - 52, 26, 52, 10, door);
  circle(c, x + w / 2 + 7, y - 27, 3, '#f4d35e');
  for (const wx of [x + 16, x + w - 40]) {
    rect(c, wx, y - h + 26, 24, 24, winLit ? '#ffd97a' : '#9fc6d8');
    line(c, wx + 12, y - h + 26, wx + 12, y - h + 50, wall, 3);
    line(c, wx, y - h + 38, wx + 24, y - h + 38, wall, 3);
  }
}
function lamp(c, x, y, glow) {
  rect(c, x - 3, y - 86, 6, 86, '#33324a');
  if (glow) circle(c, x, y - 98, 26, 'rgba(255,214,120,0.28)');
  rrect(c, x - 11, y - 112, 22, 26, 6, '#33324a');
  circle(c, x, y - 99, 7.5, glow ? '#ffe3a1' : '#8d93a8');
  tri(c, x, y - 124, x - 15, y - 110, x + 15, y - 110, '#33324a');
}
function flower(c, x, y, petal) {
  line(c, x, y, x, y - 16, '#3e7d4e', 2.5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(c, x + Math.cos(a) * 6, y - 20 + Math.sin(a) * 6, 5, petal);
  }
  circle(c, x, y - 20, 4, '#f4d35e');
}
function star(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
function cat(c, x, y, body) {
  ellipse(c, x, y - 14, 24, 15, body);
  circle(c, x + 22, y - 26, 13, body);
  tri(c, x + 13, y - 36, x + 16, y - 48, x + 22, y - 37, body);
  tri(c, x + 24, y - 38, x + 31, y - 48, x + 33, y - 34, body);
  c.strokeStyle = body; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 22, y - 16);
  c.quadraticCurveTo(x - 40, y - 30, x - 34, y - 48); c.stroke();
  circle(c, x + 27, y - 28, 2.2, '#20242e');
}

// ---- Scene 1: Harbor Dawn -------------------------------------------------
function harbor(c, s) {
  sky(c, '#f7c98b', '#fdeeda');
  circle(c, 452, 96, 44, s ? '#f2a65a' : '#f6b352');           // 1 sun colour
  cloud(c, 130, 74, 1, 'rgba(255,255,255,0.9)');
  cloud(c, 330, 52, 0.7, 'rgba(255,255,255,0.75)');
  bird(c, 210, 118, 1, '#5b4a68');
  bird(c, 262, 96, 0.8, '#5b4a68');
  if (!s) bird(c, 306, 132, 0.7, '#5b4a68');                    // 2 bird missing
  rect(c, 0, 318, 580, 182, '#4f86a8');
  for (let i = 0; i < 26; i++) {
    const x = (i * 67) % 560 + 8, y = 336 + ((i * 41) % 140);
    line(c, x, y, x + 26, y, 'rgba(255,255,255,0.35)', 3);
  }
  rect(c, 0, 296, 580, 26, '#8a6a4f');
  for (let x = 14; x < 580; x += 58) rect(c, x, 296, 8, 42, '#75573f');
  house(c, 52, 298, 118, 104, '#f3e3cf', '#b5533c', '#7a4b2c', false);
  house(c, 402, 298, 126, 92, '#dcebf2', '#3e6b8a', s ? '#c0392b' : '#33546b', false); // 3 door
  lamp(c, 222, 298, false);
  lamp(c, 356, 298, s);                                        // 4 lamp lit
  // boat
  const bx = s ? 196 : 168;                                    // 5 boat moved
  tri(c, bx, 408, bx + 118, 408, bx + 92, 442, '#8a4b34');
  tri(c, bx, 408, bx + 26, 442, bx + 92, 442, '#a35a3e');
  rect(c, bx + 56, 330, 6, 80, '#6b4630');
  tri(c, bx + 64, 334, bx + 64, 402, bx + 112, 402, '#fff6e8');
  tri(c, bx + 52, 344, bx + 52, 402, bx + 16, 402, '#f2c14e');
  circle(c, bx + 44, 424, 8, '#f3e3cf'); circle(c, bx + 74, 424, 8, '#f3e3cf');
  // crates and barrel on the dock
  rect(c, 262, 262, 34, 34, '#c08a52'); rect(c, 262, 262, 34, 8, '#a97643');
  if (s) rect(c, 300, 270, 26, 26, '#c08a52');                 // 6 extra crate
  rrect(c, 316, 258, 26, 40, 7, '#7a8b99');
  line(c, 316, 270, 342, 270, '#5d6d7a', 3); line(c, 316, 286, 342, 286, '#5d6d7a', 3);
  cat(c, 184, 298, s ? '#e8e3da' : '#4a4458');                 // 7 cat colour
  flower(c, 540, 312, '#e56b8c'); flower(c, 24, 314, '#e56b8c');
}

// ---- Scene 2: Market Noon -------------------------------------------------
function market(c, s) {
  sky(c, '#a8dcf0', '#eaf7fd');
  circle(c, 84, 72, 36, '#ffd94d');
  cloud(c, 300, 64, 0.9, 'rgba(255,255,255,0.95)');
  if (s) cloud(c, 472, 96, 0.75, 'rgba(255,255,255,0.9)');     // 1 extra cloud
  rect(c, 0, 388, 580, 112, '#d9b98c');
  for (let x = 0; x < 580; x += 72) line(c, x, 388, x - 26, 500, 'rgba(160,120,70,0.4)', 3);
  house(c, 30, 392, 130, 150, '#f7ead2', '#c96f4a', '#7a4b2c', false);
  house(c, 424, 392, 126, 138, '#e8f0e2', '#5d8a5a', '#4a5d3a', false);
  // striped awning stall
  const awn = s ? '#3e7cb1' : '#d64550';                       // 2 awning colour
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? '#fff6e8' : awn;
    c.beginPath();
    c.moveTo(196 + i * 24, 238); c.lineTo(220 + i * 24, 238);
    c.lineTo(228 + i * 24, 276); c.lineTo(188 + i * 24, 276);
    c.closePath(); c.fill();
  }
  rect(c, 204, 276, 8, 116, '#7a4b2c'); rect(c, 376, 276, 8, 116, '#7a4b2c');
  rect(c, 192, 348, 204, 16, '#9a6a42');
  rect(c, 192, 364, 204, 30, '#b07f52');
  // fruit piles
  const pile = (x, col, n) => {
    for (let i = 0; i < n; i++) circle(c, x + (i % 4) * 17, 340 - Math.floor(i / 4) * 14, 9, col);
  };
  pile(212, '#e4572e', s ? 5 : 8);                             // 3 fewer oranges
  pile(292, '#8bc34a', 8);
  pile(356, '#f2c14e', 6);
  // bunting
  c.strokeStyle = '#8a6a4f'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(30, 168); c.quadraticCurveTo(290, 226, 550, 168); c.stroke();
  const flags = ['#d64550', '#f2c14e', '#3e7cb1', '#5d8a5a', '#e56b8c'];
  for (let i = 0; i < 11; i++) {
    const t = i / 10, x = 44 + t * 492;
    const y = 168 + Math.sin(t * Math.PI) * 34;
    if (s && i === 5) continue;                                // 4 flag missing
    tri(c, x - 11, y, x + 11, y, x, y + 26, flags[i % 5]);
  }
  roundTree(c, 118, 404, 0.85, '#5d9a5a', s ? null : '#e4572e'); // 5 fruit gone
  lamp(c, 466, 404, false);
  cat(c, s ? 330 : 292, 470, '#e08a3c');                       // 6 cat moved
  // bicycle-ish cart wheel + sacks
  circle(c, 452, 452, 26, 'rgba(0,0,0,0)');
  c.strokeStyle = '#4a4458'; c.lineWidth = 5;
  c.beginPath(); c.arc(452, 452, 26, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    line(c, 452 - Math.cos(a) * 24, 452 - Math.sin(a) * 24,
            452 + Math.cos(a) * 24, 452 + Math.sin(a) * 24, '#4a4458', 3);
  }
  if (!s) ellipse(c, 512, 462, 30, 24, '#cbb27f');             // 7 sack missing
  ellipse(c, 70, 468, 32, 22, '#cbb27f');
}

// ---- Scene 3: Forest Camp -------------------------------------------------
function camp(c, s) {
  sky(c, '#bfe3d8', '#f2f7e8');
  circle(c, 508, 70, 32, '#ffd94d');
  cloud(c, 150, 66, 0.85, 'rgba(255,255,255,0.9)');
  rect(c, 0, 360, 580, 140, '#6fae6a');
  ellipse(c, 290, 430, 300, 62, '#7fbc74');
  pine(c, 66, 392, 1.25, '#2e6b4f', '#3d8a66');
  pine(c, 140, 378, 0.95, '#2e6b4f', '#3d8a66');
  pine(c, 512, 388, 1.2, '#2e6b4f', '#3d8a66');
  pine(c, 446, 372, 0.9, '#2e6b4f', '#3d8a66');
  if (s) pine(c, 382, 382, 0.8, '#2e6b4f', '#3d8a66');         // 1 extra pine
  // tent
  tri(c, 196, 430, 290, 300, 384, 430, s ? '#3e7cb1' : '#e08a3c'); // 2 tent colour
  tri(c, 252, 430, 290, 348, 328, 430, '#5b3a2a');
  tri(c, 290, 348, 328, 430, 306, 430, '#7a4b2c');
  line(c, 290, 300, 290, 272, '#7a4b2c', 4);
  tri(c, 290, 272, 290, 292, 318, 282, s ? '#f2c14e' : '#d64550'); // 3 flag colour
  // campfire
  const fx = 452, fy = 452;
  for (const [lx, ly] of [[-26, 8], [0, 14], [26, 8]]) {
    line(c, fx + lx - 16, fy + ly, fx + lx + 16, fy + ly - 8, '#7a4b2c', 8);
  }
  if (!s) {                                                    // 4 fire out
    tri(c, fx, fy - 58, fx - 22, fy + 4, fx + 22, fy + 4, '#e4572e');
    tri(c, fx, fy - 40, fx - 13, fy + 2, fx + 13, fy + 2, '#f2a03d');
    tri(c, fx, fy - 22, fx - 7, fy, fx + 7, fy, '#ffd94d');
  } else {
    ellipse(c, fx, fy - 2, 20, 8, '#9aa0a8');
  }
  // log bench + mug
  rrect(c, 96, 448, 110, 20, 9, '#9a6a42');
  circle(c, 106, 458, 9, '#c9a06a'); circle(c, 196, 458, 9, '#c9a06a');
  if (s) rrect(c, 138, 428, 16, 20, 4, '#d64550');             // 5 mug appears
  // mushrooms + flowers
  const shroom = (x, y, col) => {
    rect(c, x - 4, y - 14, 8, 14, '#f3e3cf');
    c.fillStyle = col;
    c.beginPath(); c.arc(x, y - 14, 15, Math.PI, 0); c.fill();
    circle(c, x - 6, y - 20, 3, '#fff6e8'); circle(c, x + 5, y - 24, 2.6, '#fff6e8');
  };
  shroom(84, 436, s ? '#8a5aa8' : '#d64550');                  // 6 mushroom colour
  shroom(112, 444, '#d64550');
  flower(c, 240, 472, '#e56b8c'); flower(c, 356, 478, '#f2c14e');
  flower(c, 520, 470, '#e56b8c');
  bird(c, 250, 110, 1, '#3d5a4a');
  if (!s) bird(c, 316, 88, 0.8, '#3d5a4a');                    // 7 bird missing
  // backpack
  rrect(c, 398, 404, 34, 44, 12, '#5d8a5a');
  rrect(c, 406, 424, 18, 18, 6, '#f2c14e');
}

// ---- Scene 4: Observatory Night -------------------------------------------
function observatory(c, s) {
  sky(c, '#1c2340', '#3a4470');
  const stars = [[60, 60], [140, 120], [220, 48], [310, 96], [398, 54],
                 [470, 130], [536, 66], [96, 186], [262, 160], [430, 196], [180, 84]];
  stars.forEach(([x, y], i) => {
    if (s && i === 4) return;                                  // 1 star missing
    star(c, x, y, i % 3 ? 6 : 9, '#ffe9a8');
  });
  // moon
  circle(c, 492, 92, 38, '#f4ecd8');
  if (!s) circle(c, 512, 80, 32, '#232a4a');                   // 2 crescent -> full
  rect(c, 0, 398, 580, 102, '#2c3358');
  ellipse(c, 290, 452, 310, 54, '#343d68');
  pine(c, 58, 428, 1.1, '#1e3a34', '#265046');
  pine(c, 528, 424, 1.05, '#1e3a34', '#265046');
  // dome building
  rect(c, 196, 316, 188, 96, '#c9cede');
  c.fillStyle = s ? '#8a5aa8' : '#5a6b9a';                     // 3 dome colour
  c.beginPath(); c.arc(290, 316, 96, Math.PI, 0); c.fill();
  rect(c, 282, 212, 16, 30, '#46538a');
  // telescope slit + tube
  const ta = s ? -0.5 : -0.95;                                 // 4 telescope angle
  c.save(); c.translate(330, 268); c.rotate(ta);
  rrect(c, 0, -13, 104, 26, 10, '#e8ecf4');
  rrect(c, 92, -16, 18, 32, 6, '#f2c14e');
  c.restore();
  circle(c, 330, 268, 15, '#46538a');
  rrect(c, 268, 356, 44, 56, 16, '#46538a');
  circle(c, 300, 386, 3.5, '#ffd94d');
  for (const wx of [222, 332]) {
    rect(c, wx, 338, 26, 26, s && wx === 332 ? '#3a4470' : '#ffd97a'); // 5 window dark
  }
  lamp(c, 150, 430, true);
  lamp(c, 436, 430, !s);                                       // 6 lamp out
  cat(c, 110, 466, '#2a2a3a');
  if (s) star(c, 350, 150, 11, '#ffe9a8');                     // 7 extra star
  flower(c, 486, 478, '#8a5aa8'); flower(c, 84, 484, '#e56b8c');
}

// ---- Scene 5: Desert Oasis ------------------------------------------------
function oasis(c, s) {
  sky(c, '#f9d976', '#fdf3d8');
  circle(c, s ? 120 : 92, 84, 40, '#f6b352');                  // 1 sun moved
  cloud(c, 360, 70, 0.8, 'rgba(255,255,255,0.85)');
  bird(c, 452, 116, 1, '#8a5a3a');
  if (s) bird(c, 508, 92, 0.8, '#8a5a3a');                     // 2 extra bird
  ellipse(c, 120, 470, 280, 110, '#eec27f');
  ellipse(c, 500, 486, 300, 104, '#e5b96e');
  rect(c, 0, 430, 580, 70, '#eec27f');
  // pond
  ellipse(c, 290, 442, 150, 40, '#4fa8c9');
  ellipse(c, 290, 436, 128, 30, '#6fc0dc');
  line(c, 210, 440, 262, 440, 'rgba(255,255,255,0.6)', 4);
  line(c, 318, 452, 378, 452, 'rgba(255,255,255,0.6)', 4);
  if (!s) {                                                    // 3 duck missing
    ellipse(c, 338, 430, 20, 12, '#fff6e8');
    circle(c, 354, 420, 9, '#fff6e8');
    tri(c, 362, 420, 374, 424, 362, 428, '#f2a03d');
    circle(c, 356, 418, 2, '#20242e');
  }
  // palms
  const palm = (x, y, lean, nuts) => {
    c.strokeStyle = '#8a6a4f'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * 0.4, y - 80, x + lean, y - 150); c.stroke();
    const tx = x + lean, ty = y - 152;
    c.strokeStyle = '#3d8a5a'; c.lineWidth = 8;
    for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3]) {
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 52, ty + Math.sin(a) * 40 - 14,
                         tx + Math.cos(a) * 82, ty + Math.sin(a) * 52 + 22);
      c.stroke();
    }
    if (nuts) { circle(c, tx - 10, ty + 12, 9, '#7a4b2c'); circle(c, tx + 10, ty + 14, 9, '#7a4b2c'); }
  };
  palm(128, 448, 44, !s);                                      // 4 coconuts gone
  palm(452, 444, -40, true);
  // tent + rug
  tri(c, 452, 408, 512, 322, 572, 408, '#c96f4a');
  tri(c, 492, 408, 512, 356, 532, 408, '#5b3a2a');
  rect(c, 462, 414, 92, 12, s ? '#3e7cb1' : '#d64550');        // 5 rug colour
  // cactus
  const cactus = (x, y, hgt) => {
    rrect(c, x - 13, y - hgt, 26, hgt, 13, '#3d8a5a');
    rrect(c, x - 38, y - hgt * 0.72, 16, 44, 8, '#3d8a5a');
    rect(c, x - 38, y - hgt * 0.72 + 34, 28, 14, '#3d8a5a');
    rrect(c, x + 22, y - hgt * 0.6, 16, 38, 8, '#3d8a5a');
    rect(c, x + 10, y - hgt * 0.6 + 28, 28, 14, '#3d8a5a');
  };
  cactus(66, 446, s ? 92 : 124);                               // 6 cactus shorter
  if (s) flower(c, 66, 348, '#e56b8c');
  // pots by the pond
  rrect(c, 168, 452, 24, 30, 8, '#b5533c');
  if (!s) rrect(c, 198, 460, 18, 22, 6, '#c96f4a');            // 7 pot missing
  flower(c, 416, 470, '#e56b8c');
}

// ---- Scene 6: Snow Village ------------------------------------------------
function snow(c, s) {
  sky(c, '#a8c8e8', '#eef6fd');
  circle(c, 92, 76, 34, '#fff3c9');
  cloud(c, 330, 66, 0.9, 'rgba(255,255,255,0.95)');
  rect(c, 0, 384, 580, 116, '#f4f9fd');
  ellipse(c, 140, 452, 240, 52, '#e8f2fa');
  ellipse(c, 470, 466, 240, 48, '#eef6fd');
  house(c, 44, 396, 132, 118, '#b5533c', '#7a3b2c', '#5b3a2a', true);
  house(c, 404, 396, 132, 106, '#3e6b8a', '#2c4a63', '#33546b', true);
  // snow caps on roofs
  tri(c, 100, 232, 110, 222, 122, 234, '#ffffff');
  tri(c, 460, 244, 470, 234, 482, 246, '#ffffff');
  // chimney smoke
  rect(c, 138, 238, 20, 34, '#8a6a5a');
  if (!s) {                                                    // 1 smoke missing
    circle(c, 150, 222, 11, 'rgba(255,255,255,0.9)');
    circle(c, 164, 202, 15, 'rgba(255,255,255,0.8)');
    circle(c, 184, 178, 19, 'rgba(255,255,255,0.65)');
  }
  pine(c, 232, 410, 1.15, '#2e6b4f', '#3d8a66');
  pine(c, 356, 404, 0.95, '#2e6b4f', '#3d8a66');
  // decorated pine ornaments
  const orns = [[232, 330], [214, 362], [250, 360], [224, 388], [244, 392]];
  orns.forEach(([x, y], i) => {
    if (s && i === 2) return;                                  // 2 ornament missing
    circle(c, x, y, 6, ['#d64550', '#f2c14e', '#3e7cb1', '#e56b8c', '#f2c14e'][i]);
  });
  star(c, 232, 288, s ? 15 : 10, '#ffd94d');                   // 3 star bigger
  // snowman
  const mx = s ? 322 : 296;                                    // 4 snowman moved
  circle(c, mx, 452, 30, '#ffffff');
  circle(c, mx, 404, 21, '#ffffff');
  circle(c, mx - 7, 400, 3, '#20242e'); circle(c, mx + 7, 400, 3, '#20242e');
  tri(c, mx, 406, mx + 24, 410, mx, 414, '#f2a03d');
  rect(c, mx - 22, 420, 44, 10, s ? '#3e7cb1' : '#d64550');    // 5 scarf colour
  line(c, mx - 26, 446, mx - 52, 424, '#7a4b2c', 5);
  line(c, mx + 26, 446, mx + 52, 424, '#7a4b2c', 5);
  circle(c, mx, 446, 4, '#20242e'); circle(c, mx, 462, 4, '#20242e');
  lamp(c, 176, 420, true);
  lamp(c, 392, 420, true);
  // sled
  line(c, 452, 472, 540, 472, '#8a4b34', 6);
  line(c, 540, 472, 552, 458, '#8a4b34', 6);
  rect(c, 462, 448, 66, 10, s ? '#5d8a5a' : '#b5533c');        // 6 sled colour
  line(c, 472, 458, 472, 472, '#8a4b34', 5); line(c, 518, 458, 518, 472, '#8a4b34', 5);
  if (s) {                                                     // 7 extra snowball pile
    circle(c, 96, 472, 14, '#ffffff'); circle(c, 118, 478, 11, '#ffffff');
    circle(c, 106, 458, 10, '#ffffff');
  }
  // falling snow dots (same both sides)
  for (let i = 0; i < 40; i++) {
    circle(c, (i * 83) % 570 + 5, (i * 57) % 360 + 12, 2.6, 'rgba(255,255,255,0.85)');
  }
}

export const SCENES = [
  { name: 'Harbor Dawn', par: 90, draw: harbor, diffs: [
    { x: 452, y: 96, r: 52, label: 'the sun changed colour' },
    { x: 306, y: 132, r: 30, label: 'a bird flew away' },
    { x: 465, y: 272, r: 36, label: 'the blue house door turned red' },
    { x: 356, y: 200, r: 38, label: 'a dock lamp was lit' },
    { x: 232, y: 392, r: 66, label: 'the boat drifted along the dock' },
    { x: 313, y: 283, r: 34, label: 'an extra crate appeared' },
    { x: 184, y: 276, r: 44, label: 'the dock cat changed colour' },
  ] },
  { name: 'Market Noon', par: 100, draw: market, diffs: [
    { x: 472, y: 96, r: 52, label: 'an extra cloud drifted in' },
    { x: 292, y: 256, r: 58, label: 'the awning changed colour' },
    { x: 232, y: 330, r: 40, label: 'some oranges were sold' },
    { x: 290, y: 214, r: 36, label: 'a bunting flag is missing' },
    { x: 118, y: 322, r: 52, label: 'the tree lost its fruit' },
    { x: 312, y: 448, r: 48, label: 'the market cat moved' },
    { x: 512, y: 462, r: 42, label: 'a grain sack is missing' },
  ] },
  { name: 'Forest Camp', par: 100, draw: camp, diffs: [
    { x: 382, y: 330, r: 48, label: 'an extra pine grew' },
    { x: 290, y: 386, r: 62, label: 'the tent changed colour' },
    { x: 304, y: 282, r: 32, label: 'the tent flag changed colour' },
    { x: 452, y: 430, r: 46, label: 'the campfire went out' },
    { x: 146, y: 438, r: 34, label: 'a mug appeared on the log' },
    { x: 84, y: 420, r: 34, label: 'a mushroom changed colour' },
    { x: 316, y: 88, r: 30, label: 'a bird flew away' },
  ] },
  { name: 'Observatory Night', par: 110, draw: observatory, diffs: [
    { x: 398, y: 54, r: 32, label: 'a star went out' },
    { x: 492, y: 92, r: 50, label: 'the crescent became a full moon' },
    { x: 250, y: 262, r: 56, label: 'the dome changed colour' },
    { x: 386, y: 226, r: 56, label: 'the telescope swung to a new star' },
    { x: 345, y: 351, r: 36, label: 'a window went dark' },
    { x: 436, y: 332, r: 40, label: 'a lamp went out' },
    { x: 350, y: 150, r: 34, label: 'a bright star appeared' },
  ] },
  { name: 'Desert Oasis', par: 110, draw: oasis, diffs: [
    { x: 106, y: 84, r: 56, label: 'the sun moved across the sky' },
    { x: 508, y: 92, r: 32, label: 'an extra bird arrived' },
    { x: 346, y: 426, r: 42, label: 'the duck swam away' },
    { x: 172, y: 306, r: 44, label: 'the palm lost its coconuts' },
    { x: 508, y: 420, r: 48, label: 'the rug changed colour' },
    { x: 66, y: 388, r: 52, label: 'the cactus shrank' },
    { x: 207, y: 471, r: 34, label: 'a clay pot is missing' },
  ] },
  { name: 'Snow Village', par: 120, draw: snow, diffs: [
    { x: 166, y: 202, r: 46, label: 'the chimney smoke stopped' },
    { x: 250, y: 360, r: 34, label: 'a tree ornament is missing' },
    { x: 232, y: 288, r: 34, label: 'the tree-top star grew' },
    { x: 310, y: 434, r: 58, label: 'the snowman shuffled over' },
    { x: 310, y: 425, r: 40, label: 'the scarf changed colour' },
    { x: 495, y: 453, r: 48, label: 'the sled changed colour' },
    { x: 106, y: 468, r: 40, label: 'a snowball pile appeared' },
  ] },
];
