// Spritesheet animada procedural do Protagonista no estilo Castlevania: Belmont's Curse
// 19 quadros (140x150):
//  0-3: idle (respiração + capa ao vento)
//  4-9: run (ciclo completo de 6 quadros de corrida)
// 10: jump | 11: fall
// 12-14: attack1, attack2, attack3
// 15-16: shield
// 17-18: dash

const FW = 140;
const FH = 150;
const TOTAL = 19;

function limb(c, x1, y1, x2, y2, w, fill, stroke = '#09060c') {
  c.lineCap = 'round';
  c.strokeStyle = stroke;
  c.lineWidth = w + 3;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = fill;
  c.lineWidth = w;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

function drawLeg(c, hipX, hipY, kneeX, kneeY, footX, footY, dark = false) {
  const pant = dark ? '#16111c' : '#221a2a';
  const boot = dark ? '#1f1b24' : '#322b38';
  const trim = dark ? '#4a3d4f' : '#6f5f75';
  limb(c, hipX, hipY, kneeX, kneeY, 10, pant);
  limb(c, kneeX, kneeY, footX, footY, 9, boot);
  // joelheira / detalhe metálico
  c.fillStyle = trim;
  c.beginPath(); c.arc(kneeX, kneeY, 4, 0, Math.PI * 2); c.fill();
  // ponta da bota
  c.fillStyle = '#09060c';
  c.fillRect(footX - 4, footY - 3, 15, 7);
  c.fillStyle = boot;
  c.fillRect(footX - 3, footY - 2, 12, 5);
}

function drawCape(c, shX, shY, sway, lift, spread) {
  // Forro carmesim (camada interna visível ao correr/voar)
  c.beginPath();
  c.moveTo(shX - 6, shY - 2);
  c.quadraticCurveTo(shX - 28 - spread * 0.6, shY + 26 - lift * 0.4, shX - 44 - spread, shY + 62 - lift + sway);
  c.lineTo(shX - 30 - spread * 0.7, shY + 72 - lift * 0.7 + sway * 0.6);
  c.lineTo(shX - 18 - spread * 0.4, shY + 64 - lift * 0.5);
  c.lineTo(shX - 4, shY + 74 - lift * 0.3);
  c.lineTo(shX + 10, shY + 54);
  c.closePath();
  c.fillStyle = '#7a1220';
  c.fill();
  c.strokeStyle = '#09060c';
  c.lineWidth = 2.5;
  c.stroke();

  // Capa externa escura (esvoaçante com pontas rasgadas)
  c.beginPath();
  c.moveTo(shX - 8, shY - 4);
  c.quadraticCurveTo(shX - 24 - spread * 0.5, shY + 20 - lift * 0.4, shX - 42 - spread, shY + 56 - lift + sway * 0.8);
  c.lineTo(shX - 28 - spread * 0.6, shY + 66 - lift * 0.6 + sway * 0.5);
  c.lineTo(shX - 20 - spread * 0.3, shY + 56 - lift * 0.4);
  c.lineTo(shX - 8, shY + 66 - lift * 0.2);
  c.lineTo(shX + 4, shY + 46);
  c.closePath();
  c.fillStyle = '#18121f';
  c.fill();
  c.strokeStyle = '#09060c';
  c.lineWidth = 2.5;
  c.stroke();

  // Brilho carmesim na borda inferior
  c.strokeStyle = '#b8222f';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(shX - 40 - spread, shY + 58 - lift + sway * 0.8);
  c.lineTo(shX - 28 - spread * 0.6, shY + 68 - lift * 0.6 + sway * 0.5);
  c.stroke();
}

function drawSword(c, hx, hy, angle, len = 54) {
  c.save();
  c.translate(hx, hy);
  c.rotate(angle);
  // cabo
  c.fillStyle = '#3a221a'; c.fillRect(-10, -2.5, 11, 5);
  // guarda dourada
  c.fillStyle = '#d6b26e'; c.fillRect(0, -8, 4, 16);
  c.strokeStyle = '#09060c'; c.lineWidth = 1.5; c.strokeRect(0, -8, 4, 16);
  // lâmina
  c.beginPath();
  c.moveTo(4, -3.5); c.lineTo(len - 8, -2.5); c.lineTo(len, 0); c.lineTo(len - 8, 2.5); c.lineTo(4, 3.5); c.closePath();
  c.fillStyle = '#dce4f0'; c.fill();
  c.strokeStyle = '#09060c'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(6, -1); c.lineTo(len - 7, -0.5); c.stroke();
  c.restore();
}

function drawShield(c, x, y, raised = false) {
  c.save();
  c.translate(x, y);
  if (raised) c.scale(1.1, 1.15);
  c.beginPath();
  c.ellipse(0, 0, 11, 20, 0, 0, Math.PI * 2);
  c.fillStyle = '#2d303c'; c.fill();
  c.strokeStyle = '#d6b26e'; c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = '#09060c'; c.lineWidth = 1.8; c.stroke();
  // cruz dourada
  c.strokeStyle = '#d6b26e'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 16); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke();
  c.fillStyle = '#e8c97a'; c.beginPath(); c.arc(0, 0, 3.5, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawHead(c, x, y, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);

  // Cabelo de trás (pontas estilo anime gótico)
  c.fillStyle = '#120c10';
  c.beginPath();
  c.moveTo(-14, -4); c.lineTo(-21, 5); c.lineTo(-14, 7); c.lineTo(-17, 13); c.lineTo(-6, 10);
  c.closePath(); c.fill();

  // Rosto
  c.beginPath();
  c.moveTo(-8, -9); c.lineTo(9, -8); c.lineTo(11, 2); c.lineTo(6, 10); c.lineTo(-4, 10); c.lineTo(-9, 3);
  c.closePath();
  c.fillStyle = '#d8b094'; c.fill();
  c.strokeStyle = '#09060c'; c.lineWidth = 2; c.stroke();

  // Olho determinado + sobrancelha
  c.fillStyle = '#0c080e';
  c.fillRect(2, -1, 5, 2.2);
  c.fillStyle = '#2a1014';
  c.fillRect(3, 1, 3.5, 2.5);
  c.fillStyle = '#ffffff';
  c.fillRect(5, 1, 1.2, 1.2);

  // Cabelo bagunçado por cima / franja
  c.fillStyle = '#181014';
  c.beginPath();
  c.moveTo(-13, 0);
  c.quadraticCurveTo(-15, -16, -2, -17);
  c.lineTo(4, -20); c.lineTo(8, -15);
  c.lineTo(15, -13); c.lineTo(11, -7);
  c.lineTo(14, -2); c.lineTo(6, -5);
  c.lineTo(2, -1); c.lineTo(-3, -6);
  c.lineTo(-7, 2); c.lineTo(-11, -2);
  c.closePath();
  c.fill();
  c.strokeStyle = '#09060c'; c.lineWidth = 1.8; c.stroke();

  // Reflexo sutil castanho escuro no topo
  c.strokeStyle = '#3b2422'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(-6, -13); c.quadraticCurveTo(2, -16, 8, -12); c.stroke();

  c.restore();
}

function drawTorso(c, hipX, hipY, lean = 0) {
  const shX = hipX + lean * 14;
  const shY = hipY - 38;

  // Túnica gótica escura com fenda inferior
  c.beginPath();
  c.moveTo(shX - 13, shY);
  c.lineTo(shX + 13, shY);
  c.lineTo(hipX + 11, hipY + 12);
  c.lineTo(hipX + 3, hipY + 4);
  c.lineTo(hipX - 12, hipY + 14);
  c.closePath();
  c.fillStyle = '#1f1924'; c.fill();
  c.strokeStyle = '#09060c'; c.lineWidth = 2.4; c.stroke();

  // Faixa carmesim interna na cintura
  c.fillStyle = '#8e1825';
  c.fillRect(hipX - 9, hipY - 6, 18, 6);

  // Correias de couro + fivela dourada
  c.strokeStyle = '#3e271e'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(shX - 9, shY + 4); c.lineTo(hipX + 8, hipY - 4); c.stroke();
  c.fillStyle = '#3e271e'; c.fillRect(hipX - 11, hipY - 9, 22, 6);
  c.fillStyle = '#d6b26e'; c.fillRect(hipX + 1, hipY - 9, 6, 6);

  // Gola alta gótica com fecho dourado
  c.fillStyle = '#16111c';
  c.beginPath();
  c.moveTo(shX - 14, shY + 4); c.lineTo(shX - 11, shY - 8); c.lineTo(shX + 10, shY - 6); c.lineTo(shX + 13, shY + 4);
  c.closePath(); c.fill();
  c.strokeStyle = '#09060c'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#d6b26e';
  c.beginPath(); c.arc(shX + 4, shY - 1, 2.8, 0, Math.PI * 2); c.fill();

  return { shX, shY };
}

function drawPose(c, ox, p) {
  c.save();
  c.translate(ox, 0);

  const groundY = 142;
  const cx = 64;
  const hipX = cx + (p.hx || 0);
  const hipY = groundY - 48 + (p.hy || 0);
  const lean = p.lean || 0;
  const shX = hipX + lean * 14;
  const shY = hipY - 38;

  // 1. Capa atrás
  drawCape(c, shX, shY, p.capeSway || 0, p.capeLift || 0, p.capeSpread || 6);

  // 2. Perna de trás
  drawLeg(c, hipX - 3, hipY, hipX + p.bkX, hipY + p.bkY, hipX + p.bfX, hipY + p.bfY, true);

  // 3. Braço de trás (espada)
  const bElbX = shX + (p.baEX ?? -10), bElbY = shY + (p.baEY ?? 16);
  const bHndX = shX + (p.baHX ?? -6), bHndY = shY + (p.baHY ?? 30);
  if (p.swordBack) drawSword(c, bHndX, bHndY, p.swordAngle ?? 0.5, p.swordLen || 54);
  limb(c, shX - 4, shY + 5, bElbX, bElbY, 7, '#1b1522');
  limb(c, bElbX, bElbY, bHndX, bHndY, 6, '#3a2d36');

  // 4. Perna da frente
  drawLeg(c, hipX + 3, hipY, hipX + p.fkX, hipY + p.fkY, hipX + p.ffX, hipY + p.ffY, false);

  // 5. Torso
  drawTorso(c, hipX, hipY, lean);

  // 6. Cabeça
  drawHead(c, shX + 2 + lean * 4, shY - 14, lean * 0.12);

  // 7. Braço da frente (escudo ou espada em ataque)
  const fElbX = shX + (p.faEX ?? 10), fElbY = shY + (p.faEY ?? 16);
  const fHndX = shX + (p.faHX ?? 18), fHndY = shY + (p.faHY ?? 22);
  limb(c, shX + 5, shY + 6, fElbX, fElbY, 7.5, '#251d2e');
  limb(c, fElbX, fElbY, fHndX, fHndY, 6.5, '#4c3b42');

  if (!p.swordBack) drawSword(c, fHndX, fHndY, p.swordAngle ?? 0.1, p.swordLen || 58);
  if (p.shield !== false) drawShield(c, p.shieldX ? shX + p.shieldX : fHndX + 3, p.shieldY ? shY + p.shieldY : fHndY, !!p.shieldRaised);

  c.restore();
}

export function generatePlayerSpritesheet(scene) {
  if (scene.textures.exists('player_anim')) return;
  const tex = scene.textures.createCanvas('player_anim', FW * TOTAL, FH);
  const c = tex.getContext();

  const poses = [
    // 0-3: IDLE (respiração + capa ao vento)
    { hy: 0, bkX: -8, bkY: 22, bfX: -12, bfY: 46, fkX: 9, fkY: 22, ffX: 11, ffY: 46, capeSway: 0, capeSpread: 6, swordBack: true, swordAngle: 0.45 },
    { hy: 1.5, bkX: -8, bkY: 22, bfX: -12, bfY: 44.5, fkX: 9, fkY: 22, ffX: 11, ffY: 44.5, capeSway: 5, capeSpread: 11, swordBack: true, swordAngle: 0.48 },
    { hy: 2, bkX: -8, bkY: 22, bfX: -12, bfY: 44, fkX: 9, fkY: 22, ffX: 11, ffY: 44, capeSway: 2, capeSpread: 14, swordBack: true, swordAngle: 0.5 },
    { hy: 0.5, bkX: -8, bkY: 22, bfX: -12, bfY: 45.5, fkX: 9, fkY: 22, ffX: 11, ffY: 45.5, capeSway: -4, capeSpread: 9, swordBack: true, swordAngle: 0.46 },

    // 4-9: RUN (ciclo completo de 6 quadros estilo Castlevania)
    { hy: 3, lean: 0.35, bkX: -14, bkY: 20, bfX: -28, bfY: 42, fkX: 18, fkY: 16, ffX: 26, ffY: 43, baEX: -16, baEY: 14, baHX: -24, baHY: 22, faEX: 12, faEY: 14, faHX: 22, faHY: 16, capeSway: -6, capeLift: 16, capeSpread: 26, swordBack: true, swordAngle: 2.5 },
    { hy: -2, lean: 0.38, bkX: -6, bkY: 24, bfX: -14, bfY: 48, fkX: 14, fkY: 14, ffX: 6, ffY: 36, baEX: -10, baEY: 16, baHX: -14, baHY: 28, faEX: 10, faEY: 16, faHX: 18, faHY: 22, capeSway: 2, capeLift: 20, capeSpread: 30, swordBack: true, swordAngle: 2.6 },
    { hy: -5, lean: 0.4, bkX: 8, bkY: 18, bfX: -4, bfY: 40, fkX: -4, fkY: 24, ffX: -18, ffY: 42, baEX: 6, baEY: 15, baHX: 14, baHY: 20, faEX: -4, faEY: 18, faHX: 4, faHY: 26, capeSway: 8, capeLift: 24, capeSpread: 32, swordBack: true, swordAngle: 2.4 },
    { hy: 3, lean: 0.35, bkX: 18, bkY: 16, bfX: 26, bfY: 43, fkX: -14, fkY: 20, ffX: -28, ffY: 42, baEX: 14, baEY: 14, baHX: 22, baHY: 18, faEX: -8, faEY: 16, faHX: 4, faHY: 22, capeSway: 3, capeLift: 16, capeSpread: 28, swordBack: true, swordAngle: 2.55 },
    { hy: -2, lean: 0.38, bkX: 12, bkY: 16, bfX: 6, bfY: 36, fkX: -6, fkY: 24, ffX: -14, ffY: 48, baEX: 8, baEY: 16, baHX: 14, baHY: 24, faEX: 4, faEY: 16, faHX: 14, faHY: 20, capeSway: -4, capeLift: 20, capeSpread: 30, swordBack: true, swordAngle: 2.65 },
    { hy: -5, lean: 0.4, bkX: -4, bkY: 24, bfX: -18, bfY: 42, fkX: 10, fkY: 18, ffX: -2, ffY: 40, baEX: -8, baEY: 15, baHX: -16, baHY: 22, faEX: 12, faEY: 14, faHX: 20, faHY: 16, capeSway: -8, capeLift: 24, capeSpread: 32, swordBack: true, swordAngle: 2.45 },

    // 10: JUMP (subindo — joelho dobrado, capa arrastando para baixo)
    { hy: -6, lean: 0.2, bkX: -10, bkY: 22, bfX: -18, bfY: 42, fkX: 18, fkY: 10, ffX: 10, ffY: 32, faEX: 12, faEY: 10, faHX: 20, faHY: 12, capeSway: 4, capeLift: -10, capeSpread: 18, swordBack: true, swordAngle: 2.1 },
    // 11: FALL (caindo — pernas estendidas, capa levantada pelo ar)
    { hy: -4, lean: -0.1, bkX: -12, bkY: 20, bfX: -16, bfY: 44, fkX: 12, fkY: 18, ffX: 18, ffY: 40, faEX: 14, faEY: 8, faHX: 22, faHY: 6, capeSway: -6, capeLift: 34, capeSpread: 28, swordBack: true, swordAngle: 2.8 },

    // 12: ATTACK 1 (corte horizontal para frente)
    { hy: 4, lean: 0.45, bkX: -16, bkY: 22, bfX: -26, bfY: 42, fkX: 18, fkY: 18, ffX: 24, ffY: 42, faEX: 16, faEY: 8, faHX: 30, faHY: 6, capeSway: -6, capeLift: 18, capeSpread: 28, swordBack: false, swordAngle: 0.05, swordLen: 60, shield: false },
    // 13: ATTACK 2 (corte diagonal ascendente)
    { hy: 2, lean: 0.25, bkX: -14, bkY: 22, bfX: -22, bfY: 44, fkX: 16, fkY: 20, ffX: 20, ffY: 44, faEX: 14, faEY: -2, faHX: 26, faHY: -12, capeSway: 4, capeLift: 20, capeSpread: 24, swordBack: false, swordAngle: -0.65, swordLen: 62, shield: false },
    // 14: ATTACK 3 (golpe pesado avançando)
    { hy: 6, hx: 8, lean: 0.58, bkX: -20, bkY: 22, bfX: -34, bfY: 40, fkX: 22, fkY: 18, ffX: 30, ffY: 40, faEX: 18, faEY: 10, faHX: 34, faHY: 10, capeSway: -10, capeLift: 26, capeSpread: 36, swordBack: false, swordAngle: 0.14, swordLen: 68, shield: false },

    // 15-16: SHIELD (postura firme com escudo erguido)
    { hy: 5, lean: -0.15, bkX: -14, bkY: 22, bfX: -22, bfY: 41, fkX: 12, fkY: 20, ffX: 16, ffY: 41, faEX: 12, faEY: 12, faHX: 22, faHY: 12, shieldRaised: true, shieldX: 24, shieldY: 14, capeSway: -2, capeLift: 6, capeSpread: 14, swordBack: true, swordAngle: 1.9 },
    { hy: 6, lean: -0.18, bkX: -14, bkY: 22, bfX: -22, bfY: 40, fkX: 12, fkY: 20, ffX: 16, ffY: 40, faEX: 12, faEY: 12, faHX: 23, faHY: 12, shieldRaised: true, shieldX: 25, shieldY: 14, capeSway: 4, capeLift: 10, capeSpread: 18, swordBack: true, swordAngle: 1.95 },

    // 17-18: DASH (avanço rasante com capa totalmente esticada)
    { hy: 8, lean: 0.72, bkX: -18, bkY: 18, bfX: -36, bfY: 36, fkX: 16, fkY: 16, ffX: 8, ffY: 38, faEX: 14, faEY: 14, faHX: 22, faHY: 16, capeSway: -4, capeLift: 34, capeSpread: 44, swordBack: true, swordAngle: 2.95 },
    { hy: 8, lean: 0.75, bkX: -22, bkY: 16, bfX: -40, bfY: 34, fkX: 18, fkY: 14, ffX: 12, ffY: 36, faEX: 14, faEY: 14, faHX: 24, faHY: 16, capeSway: 4, capeLift: 38, capeSpread: 48, swordBack: true, swordAngle: 3.0 },
  ];

  poses.forEach((p, i) => {
    drawPose(c, i * FW, p);
    tex.add(i, 0, i * FW, 0, FW, FH);
  });
  tex.refresh();

  const mk = (key, start, end, frameRate, repeat = -1) => {
    if (scene.anims.exists(key)) return;
    const frames = [];
    for (let i = start; i <= end; i++) frames.push({ key: 'player_anim', frame: i });
    scene.anims.create({ key, frames, frameRate, repeat });
  };

  mk('p_idle', 0, 3, 5, -1);
  mk('p_run', 4, 9, 12, -1);
  mk('p_jump', 10, 10, 1, 0);
  mk('p_fall', 11, 11, 1, 0);
  mk('p_attack1', 12, 12, 1, 0);
  mk('p_attack2', 13, 13, 1, 0);
  mk('p_attack3', 14, 14, 1, 0);
  mk('p_shield', 15, 16, 6, -1);
  mk('p_dash', 17, 18, 16, -1);
}
