// ============================================================================
// DARK SCARS — Renderizador HD Estilo Hades II (2.5D, Iluminação Dinâmica & VFX)
// ============================================================================

const HADES_RENDER = (() => {
  // Poeira arcana flutuante (ambiente)
  const motes = Array.from({ length: 48 }, () => ({
    x: 80 + Math.random() * 960,
    y: 80 + Math.random() * 540,
    r: 1 + Math.random() * 2.2,
    speedY: -8 - Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() > 0.4 ? '#ffbe6b' : '#85a8ff'
  }));

  function drawGlow(ctx, x, y, radius, color, alpha = 0.35) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShadow(ctx, x, y, rx, ry) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(0,0,0,0.68)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== ARENA 2.5D ESTILO HADES II =====
  function drawArena(ctx, ARENA, roomIndex, time) {
    const left = ARENA.pad;
    const top = ARENA.pad;
    const w = ARENA.w - ARENA.pad * 2;
    const h = ARENA.h - ARENA.pad * 2;
    const cx = ARENA.w / 2;
    const cy = ARENA.h / 2;

    // Piso de mármore sombrio com gradiente radial
    const floorGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 620);
    if (roomIndex === 5) {
      floorGrad.addColorStop(0, '#2a181c');
      floorGrad.addColorStop(0.65, '#191015');
      floorGrad.addColorStop(1, '#0d080c');
    } else if (roomIndex === 0) {
      floorGrad.addColorStop(0, '#211c33');
      floorGrad.addColorStop(0.65, '#141121');
      floorGrad.addColorStop(1, '#0b0912');
    } else {
      floorGrad.addColorStop(0, '#1c182c');
      floorGrad.addColorStop(0.65, '#120f1d');
      floorGrad.addColorStop(1, '#090810');
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(left, top, w, h);

    // Padrão isométrico de losangos de mármore (estilo chão do Tártaro / Encruzilhada)
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, w, h);
    ctx.clip();
    ctx.strokeStyle = roomIndex === 5 ? 'rgba(240, 138, 36, 0.08)' : 'rgba(214, 178, 110, 0.075)';
    ctx.lineWidth = 1.2;
    const step = 74;
    for (let x = left - h; x < left + w + h; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + h * 0.65, top + h);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + h * 0.65, top);
      ctx.lineTo(x, top + h);
      ctx.stroke();
    }

    // Mandala Arcana Dourada no centro da câmara
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = roomIndex === 5 ? 'rgba(245, 155, 35, 0.2)' : 'rgba(214, 178, 110, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 / 8) * i;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.lineTo(Math.cos(a) * 145, Math.sin(a) * 145);
      ctx.stroke();
    }
    ctx.restore();

    // Tapete real central com borda dourada
    const carpetGrad = ctx.createLinearGradient(cx - 70, top, cx + 70, top);
    const cMain = roomIndex === 5 ? 'rgba(130, 35, 16, 0.35)' : 'rgba(120, 18, 36, 0.36)';
    const cEdge = roomIndex === 5 ? 'rgba(80, 20, 10, 0.15)' : 'rgba(65, 10, 22, 0.15)';
    carpetGrad.addColorStop(0, cEdge);
    carpetGrad.addColorStop(0.5, cMain);
    carpetGrad.addColorStop(1, cEdge);
    ctx.fillStyle = carpetGrad;
    ctx.fillRect(cx - 68, top + 14, 136, h - 28);
    ctx.strokeStyle = 'rgba(214, 178, 110, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 60, top + 20, 120, h - 40);
    ctx.restore();

    // Parede superior com profundidade 2.5D + Estantes Monumentais
    const wallGrad = ctx.createLinearGradient(0, top - 44, 0, top + 12);
    wallGrad.addColorStop(0, '#120e1c');
    wallGrad.addColorStop(0.7, '#271e38');
    wallGrad.addColorStop(1, '#14101f');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(left - 12, top - 42, w + 24, 52);

    // Estantes ornamentadas nas paredes superiores
    for (let bx = left + 18; bx < left + w - 80; bx += 110) {
      if (Math.abs(bx + 45 - cx) < 105) continue;
      drawBookshelfHD(ctx, bx, top - 36, 92, 42);
    }

    // Moldura de obsidiana e ouro ao redor da sala
    ctx.strokeStyle = '#332847';
    ctx.lineWidth = 10;
    ctx.strokeRect(left, top, w, h);
    ctx.strokeStyle = '#c49d56';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 5, top + 5, w - 10, h - 10);

    // Braseiros / Tochas com iluminação dinâmica nos 4 cantos
    const torches = [
      [left + 44, top + 44],
      [left + w - 44, top + 44],
      [left + 44, top + h - 44],
      [left + w - 44, top + h - 44]
    ];
    torches.forEach(([tx, ty]) => drawBrazier(ctx, tx, ty, time, roomIndex === 5 ? '#ff7b24' : '#ff9d3b'));

    // Poeira arcana flutuando
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    motes.forEach((m) => {
      const my = ((m.y + time * m.speedY) % h + h) % h + top;
      const mx = m.x + Math.sin(time * 1.4 + m.phase) * 14;
      const a = 0.25 + 0.25 * Math.sin(time * 2.5 + m.phase);
      ctx.globalAlpha = a;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawBookshelfHD(ctx, x, y, w, h) {
    ctx.fillStyle = '#1c1221';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#8c6b35';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    // Prateleira do meio
    ctx.fillStyle = '#3b2838';
    ctx.fillRect(x + 2, y + h / 2 - 2, w - 4, 4);
    const colors = ['#7a1b2d', '#243c7a', '#7a5c24', '#4a256b', '#1e5745', '#5e2a1e'];
    [y + 4, y + h / 2 + 3].forEach((rowY, r) => {
      let cx = x + 5;
      let i = r * 7;
      while (cx < x + w - 8) {
        const bw = 5 + (i % 4);
        const bh = 12 + (i % 3);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(cx, rowY + (14 - bh), bw, bh);
        ctx.fillStyle = 'rgba(214,178,110,0.6)';
        ctx.fillRect(cx, rowY + (14 - bh) + 2, bw, 1.5);
        cx += bw + 1.5;
        i++;
      }
    });
  }

  function drawBrazier(ctx, x, y, time, color) {
    drawShadow(ctx, x, y + 10, 22, 9);
    // Pedestal metálico
    const pGrad = ctx.createLinearGradient(x - 14, y - 10, x + 14, y + 10);
    pGrad.addColorStop(0, '#5e4b30');
    pGrad.addColorStop(0.5, '#d6b26e');
    pGrad.addColorStop(1, '#3d2f1d');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(x, y, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1218';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chama animada suave
    const flick = Math.sin(time * 12 + x) * 3;
    drawGlow(ctx, x, y - 10, 88 + flick * 3, color, 0.28);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fGrad = ctx.createRadialGradient(x, y - 8, 2, x, y - 14, 16);
    fGrad.addColorStop(0, '#fff7d6');
    fGrad.addColorStop(0.45, color);
    fGrad.addColorStop(1, 'rgba(255,60,10,0)');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 2);
    ctx.quadraticCurveTo(x - 6, y - 20 - flick, x, y - 26 - flick);
    ctx.quadraticCurveTo(x + 6, y - 20 + flick, x + 10, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===== PILAR 2.5D DE MÁRMORE =====
  function drawPillarHD(ctx, p) {
    drawShadow(ctx, p.x + 8, p.y + 18, 34, 16);
    // Corpo do pilar com sombreamento cilíndrico
    const g = ctx.createLinearGradient(p.x - 26, p.y, p.x + 26, p.y);
    g.addColorStop(0, '#1b1626');
    g.addColorStop(0.35, '#463b5e');
    g.addColorStop(0.75, '#2b233b');
    g.addColorStop(1, '#130f1c');
    ctx.fillStyle = g;
    ctx.fillRect(p.x - 24, p.y - 36, 48, 54);
    // Base e capitel dourado
    ctx.fillStyle = '#382f4d';
    ctx.fillRect(p.x - 29, p.y - 42, 58, 12);
    ctx.strokeStyle = '#c49d56';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x - 29, p.y - 42, 58, 12);
    ctx.fillRect(p.x - 27, p.y + 12, 54, 8);
  }

  // ===== PORTAL ARCANO ESTILO HADES II =====
  function drawPortalHD(ctx, x, y, color, label, time) {
    drawGlow(ctx, x, y, 76, color, 0.35);
    ctx.save();
    ctx.translate(x, y);
    // Arco de pedra
    ctx.strokeStyle = '#d6b26e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 38, Math.PI, 0);
    ctx.lineTo(38, 18);
    ctx.lineTo(-38, 18);
    ctx.closePath();
    ctx.fillStyle = '#120e1c';
    ctx.fill();
    ctx.stroke();

    // Vórtice brilhante
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 30 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
    ctx.fill();

    // Anel rúnico girando
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#fff5e4';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 38);
  }

  // ===== BANCADA DA BIBLIOTECÁRIA (HUB) =====
  function drawLibrarianDeskHD(ctx, cx, y) {
    drawShadow(ctx, cx, y + 18, 108, 20);
    const g = ctx.createLinearGradient(cx - 95, y, cx + 95, y + 32);
    g.addColorStop(0, '#13101c');
    g.addColorStop(0.5, '#252038');
    g.addColorStop(1, '#100d17');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 95, y, 190, 30);
    ctx.strokeStyle = '#d6b26e';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 95, y, 190, 30);
    // Livro aberto brilhando no centro da mesa
    ctx.fillStyle = '#f2e8cf';
    ctx.fillRect(cx - 22, y + 6, 20, 16);
    ctx.fillRect(cx + 2, y + 6, 20, 16);
    ctx.strokeStyle = '#8c1d2e';
    ctx.strokeRect(cx - 23, y + 5, 46, 18);
    drawGlow(ctx, cx, y + 12, 32, '#4f7cff', 0.25);
  }

  // ===== PERSONAGENS ESTILIZADOS EM HD (COM MANTOS, BRILHO E ANIMAÇÃO) =====
  function drawHeroHD(ctx, player, time, isMoving, afterimages) {
    // Rastros fantasma do Dash (estilo Hades II!)
    afterimages.forEach((a) => {
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.45;
      ctx.translate(a.x, a.y);
      const g = ctx.createRadialGradient(0, -10, 2, 0, -10, 28);
      g.addColorStop(0, player.sparkDash ? '#c7ecff' : '#ff4d6d');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -10, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const bob = isMoving ? Math.abs(Math.sin(time * 13)) * -5 : Math.sin(time * 3.5) * 1.8;
    const facingLeft = Math.cos(player.angle) < 0;

    drawShadow(ctx, player.x, player.y + 18, 22, 9);
    drawGlow(ctx, player.x, player.y - 6, 46, '#d92638', 0.16);

    ctx.save();
    ctx.translate(player.x, player.y + bob);
    if (player.invuln > 0 && Math.floor(time * 22) % 2 === 0) ctx.globalAlpha = 0.55;

    // Capa esvoaçante atrás do herói
    const capeWave = Math.sin(time * (isMoving ? 14 : 4)) * (isMoving ? 7 : 3);
    ctx.save();
    if (facingLeft) ctx.scale(-1, 1);
    const capeGrad = ctx.createLinearGradient(-22, -16, 4, 20);
    capeGrad.addColorStop(0, '#7d1527');
    capeGrad.addColorStop(1, '#260812');
    ctx.fillStyle = capeGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.quadraticCurveTo(-24 - capeWave, 2, -18 - capeWave, 20);
    ctx.lineTo(6, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d6b26e';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Corpo / Túnica sombria com ombreiras
    const bodyGrad = ctx.createLinearGradient(-12, -14, 12, 16);
    bodyGrad.addColorStop(0, '#4a4366');
    bodyGrad.addColorStop(1, '#201c2e');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-12, -12, 24, 28, 8);
    ctx.fill();
    ctx.strokeStyle = '#9e92b8';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cabeça e cabelo
    ctx.fillStyle = '#e0b494';
    ctx.beginPath();
    ctx.arc(0, -21, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291c18';
    ctx.beginPath();
    ctx.arc(0, -23, 11, Math.PI * 0.9, Math.PI * 2.15);
    ctx.fill();
    // Olhos determinados
    ctx.fillStyle = '#fff';
    ctx.fillRect(2, -22, 3, 2);
    ctx.fillRect(6, -22, 3, 2);
    ctx.restore();

    // Armas rotacionadas para a mira (Espada Leve + Escudo)
    ctx.save();
    ctx.rotate(player.angle);
    // Escudo ornamentado
    const shGrad = ctx.createLinearGradient(8, -22, 20, -4);
    shGrad.addColorStop(0, '#f0d28c');
    shGrad.addColorStop(0.5, '#6d778a');
    shGrad.addColorStop(1, '#2d3240');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(15, -13, 6, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = player.shieldActive > 0 ? '#fff5c0' : '#d6b26e';
    ctx.lineWidth = player.shieldActive > 0 ? 3 : 1.8;
    ctx.stroke();

    // Espada Leve com brilho metálico
    const swGrad = ctx.createLinearGradient(10, 8, 42, 8);
    swGrad.addColorStop(0, '#a6b4cc');
    swGrad.addColorStop(0.7, '#ffffff');
    swGrad.addColorStop(1, player.bleed ? '#ff4757' : '#d6e6ff');
    ctx.fillStyle = swGrad;
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(38, 8);
    ctx.lineTo(10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d6b26e';
    ctx.fillRect(8, 3, 4, 12);
    ctx.restore();

    // Aura de bloqueio ativo
    if (player.shieldActive > 0) {
      drawGlow(ctx, Math.cos(player.angle) * 20, Math.sin(player.angle) * 20, 42, player.inkShield ? '#5f87ff' : '#ffd166', 0.45);
      ctx.beginPath();
      ctx.arc(0, 0, 32, player.angle - 1.15, player.angle + 1.15);
      ctx.strokeStyle = player.inkShield ? '#7da3ff' : '#ffe38c';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawNpcHD(ctx, npc, time) {
    const bob = Math.sin(time * 2.8 + npc.x) * 2.5;
    drawShadow(ctx, npc.x, npc.y + 22, 22, 9);
    drawGlow(ctx, npc.x, npc.y - 6, 52, npc.color, 0.24);

    ctx.save();
    ctx.translate(npc.x, npc.y + bob);

    if (npc.id === 'zaliel') {
      // Manto sombrio com gola alta carmesim
      const g = ctx.createLinearGradient(0, -18, 0, 22);
      g.addColorStop(0, '#2a1829');
      g.addColorStop(1, '#0e0812');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-16, 20); ctx.lineTo(-12, -16); ctx.lineTo(12, -16); ctx.lineTo(16, 20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d92638'; ctx.lineWidth = 1.8; ctx.stroke();
      // Pele cinzenta + cabelo vermelho + 1 chifre preto/ponta vermelha
      ctx.fillStyle = '#a4aab5';
      ctx.beginPath(); ctx.arc(0, -24, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c41e2e';
      ctx.beginPath(); ctx.arc(0, -26, 11.5, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
      // Chifre único
      ctx.strokeStyle = '#141218'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-7, -32); ctx.quadraticCurveTo(-15, -44, -10, -48); ctx.stroke();
      ctx.fillStyle = '#ff2a3c';
      ctx.beginPath(); ctx.arc(-10, -48, 3, 0, Math.PI * 2); ctx.fill();
      // Olhos negros com ponto lunar
      ctx.fillStyle = '#08070c';
      ctx.fillRect(-6, -25, 4, 3); ctx.fillRect(2, -25, 4, 3);
      ctx.fillStyle = '#dff0ff';
      ctx.fillRect(-5, -24, 1.5, 1.5); ctx.fillRect(3, -24, 1.5, 1.5);
    } else if (npc.id === 'maya') {
      // Quimono preto com faixa + adagas gêmeas
      const g = ctx.createLinearGradient(0, -16, 0, 22);
      g.addColorStop(0, '#272336'); g.addColorStop(1, '#100e17');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-15, 20); ctx.lineTo(-10, -14); ctx.lineTo(10, -14); ctx.lineTo(15, 20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#9ad0ff'; ctx.lineWidth = 1.4; ctx.stroke();
      // Cabelo negro com pontas vermelhas
      ctx.fillStyle = '#15121c';
      ctx.beginPath(); ctx.arc(0, -24, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c92034';
      ctx.fillRect(-13, -15, 5, 10); ctx.fillRect(8, -15, 5, 10);
      ctx.fillStyle = '#b07d5b';
      ctx.beginPath(); ctx.arc(0, -23, 9.5, 0, Math.PI * 2); ctx.fill();
      // Adagas prateadas
      ctx.strokeStyle = '#e3f2ff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-24, 14); ctx.moveTo(14, 2); ctx.lineTo(24, 14); ctx.stroke();
    } else if (npc.id === 'bibliotecaria') {
      // Manto azul-escuro com broches dourados
      const g = ctx.createLinearGradient(0, -18, 0, 22);
      g.addColorStop(0, '#1b2e66'); g.addColorStop(1, '#0b122b');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-16, 20); ctx.lineTo(-11, -15); ctx.lineTo(11, -15); ctx.lineTo(16, 20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d6b26e'; ctx.lineWidth = 1.6; ctx.stroke();
      // Coque branco + ossos de corvo
      ctx.fillStyle = '#f2f5fa';
      ctx.beginPath(); ctx.arc(0, -37, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8dec8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-14, -39); ctx.lineTo(14, -35); ctx.stroke();
      // Pele ônix + olhos rubi + óculos dourados
      ctx.fillStyle = '#2d2836';
      ctx.beginPath(); ctx.arc(0, -23, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff2240';
      ctx.beginPath(); ctx.arc(-4, -23, 2, 0, Math.PI * 2); ctx.arc(4, -23, 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d6b26e'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(-4, -23, 3.8, 0, Math.PI * 2); ctx.arc(4, -23, 3.8, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();

    ctx.fillStyle = '#f5ede0';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(npc.name, npc.x, npc.y - 48);
  }

  // ===== INIMIGOS & BOSS HANK EM HD =====
  function drawEnemyHD(ctx, e, time, playerX) {
    const flip = playerX < e.x;
    drawShadow(ctx, e.x, e.y + e.r * 0.85, e.r * 1.05, e.r * 0.42);

    ctx.save();
    ctx.translate(e.x, e.y);

    // Aura de status
    if (e.bleed > 0) drawGlow(ctx, 0, 0, e.r + 22, '#ff2a3c', 0.35);
    if (e.slow > 0) drawGlow(ctx, 0, 0, e.r + 22, '#5f87ff', 0.35);

    if (e.type === 'ink') {
      const wobble = Math.sin(time * 9 + e.x) * 2.5;
      drawGlow(ctx, 0, 0, 34, '#3662d9', 0.26);
      const g = ctx.createRadialGradient(-4, -6, 2, 0, 0, e.r + 4);
      g.addColorStop(0, '#3d63b8');
      g.addColorStop(0.6, '#152245');
      g.addColorStop(1, '#070b18');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, wobble * 0.4, e.r + wobble * 0.5, e.r - wobble * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6c96ff'; ctx.lineWidth = 1.4; ctx.stroke();
      // Olhos carmesim brilhantes
      ctx.fillStyle = '#ff3b4d';
      ctx.beginPath(); ctx.arc(-5, -3, 2.8, 0, Math.PI * 2); ctx.arc(5, -3, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'tome') {
      const bob = Math.sin(time * 5 + e.x) * 6;
      ctx.translate(0, bob);
      drawGlow(ctx, 0, 0, 42, '#9e62ff', 0.3);
      // Asas de páginas abertas
      const wing = Math.sin(time * 10 + e.x) * 4;
      ctx.fillStyle = '#4e2a7d';
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(-24, -14 + wing); ctx.lineTo(-20, 12 + wing); ctx.lineTo(0, 14);
      ctx.lineTo(20, 12 + wing); ctx.lineTo(24, -14 + wing); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d6b26e'; ctx.lineWidth = 2; ctx.stroke();
      // Olho arcano no centro
      ctx.fillStyle = '#ff2e55';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'scribe') {
      if (flip) ctx.scale(-1, 1);
      drawGlow(ctx, 0, 0, 38, '#d6b26e', 0.2);
      const g = ctx.createLinearGradient(-14, -20, 14, 20);
      g.addColorStop(0, '#c79e5e'); g.addColorStop(1, '#4f3a1c');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-13, -16, 26, 32, 8); ctx.fill();
      ctx.strokeStyle = '#f2d99d'; ctx.lineWidth = 1.5; ctx.stroke();
      // Elmo + visor azul brilhante
      ctx.fillStyle = '#241c2e';
      ctx.fillRect(-8, -10, 16, 5);
      ctx.fillStyle = '#6c9eff';
      ctx.fillRect(-5, -9, 10, 3);
      // Pena-lança
      ctx.strokeStyle = '#fff5d6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(30, -8); ctx.stroke();
    } else if (e.type === 'golem') {
      const bob = Math.sin(time * 4) * 3;
      ctx.translate(0, bob);
      drawGlow(ctx, 0, 0, 66, '#d69c4f', 0.28);
      const g = ctx.createLinearGradient(-30, -34, 30, 34);
      g.addColorStop(0, '#8c6943'); g.addColorStop(0.5, '#4d3924'); g.addColorStop(1, '#261b10');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-30, -34, 60, 64, 14); ctx.fill();
      ctx.strokeStyle = '#d6b26e'; ctx.lineWidth = 2.5; ctx.stroke();
      // Pergaminhos cruzados + olhos vermelhos
      ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(26, 14); ctx.moveTo(26, -12); ctx.lineTo(-26, 14); ctx.stroke();
      ctx.fillStyle = '#ff2a3c';
      ctx.beginPath(); ctx.arc(-9, -18, 4, 0, Math.PI * 2); ctx.arc(9, -18, 4, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'hank') {
      const bob = Math.abs(Math.sin(time * 7)) * -4;
      ctx.translate(0, bob);
      drawGlow(ctx, 0, 0, e.phase === 2 ? 95 : 68, '#ff7b1c', e.phase === 2 ? 0.45 : 0.28);
      if (e.action === 'spin') ctx.rotate(time * 16);
      else if (flip) ctx.scale(-1, 1);

      // Armadura pesada rúnica do Anão Boss
      const g = ctx.createLinearGradient(-28, -28, 28, 30);
      g.addColorStop(0, '#6a7285'); g.addColorStop(0.5, '#3b404d'); g.addColorStop(1, '#1d2029');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-26, -24, 52, 50, 12); ctx.fill();
      ctx.strokeStyle = e.phase === 2 ? '#ffae3b' : '#d97a2b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Barba trançada com anéis metálicos
      ctx.fillStyle = '#73381c';
      ctx.beginPath();
      ctx.moveTo(-18, -8); ctx.quadraticCurveTo(0, 26, 18, -8); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c4cdd9';
      ctx.fillRect(-10, 4, 6, 4); ctx.fillRect(4, 4, 6, 4);

      // Elmo + olhos ferozes
      ctx.fillStyle = '#c98e6b';
      ctx.beginPath(); ctx.arc(0, -18, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4e5463';
      ctx.beginPath(); ctx.arc(0, -21, 14, Math.PI, 0); ctx.fill();
      ctx.fillStyle = e.phase === 2 ? '#ffaa2b' : '#fff';
      ctx.fillRect(-6, -19, 4, 2.5); ctx.fillRect(2, -19, 4, 2.5);

      // Martelo-machado incandescente
      ctx.fillStyle = '#6e4226';
      ctx.fillRect(16, -28, 6, 52);
      const hGrad = ctx.createLinearGradient(12, -34, 42, -12);
      hGrad.addColorStop(0, '#4a4f5e'); hGrad.addColorStop(0.6, '#ff881c'); hGrad.addColorStop(1, '#fff3b0');
      ctx.fillStyle = hGrad;
      ctx.beginPath(); ctx.roundRect(10, -34, 30, 18, 4); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    }

    ctx.restore();

    // Barra de vida limpa sobre inimigos não-boss
    if (!e.isBoss) {
      const bw = e.r * 2.2;
      ctx.fillStyle = 'rgba(8, 6, 14, 0.82)';
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 18, bw, 5);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 18, bw * Math.max(0, Math.min(1, e.hp / e.maxHp)), 5);
    }
  }

  // ===== VINHETA CINEMATOGRÁFICA (PÓS-PROCESSAMENTO) =====
  function drawVignette(ctx, cw, ch, lowHpRatio) {
    const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, lowHpRatio < 0.3 ? 'rgba(120, 10, 20, 0.58)' : 'rgba(5, 4, 10, 0.58)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  }

  return {
    drawGlow,
    drawArena,
    drawPillarHD,
    drawPortalHD,
    drawLibrarianDeskHD,
    drawHeroHD,
    drawNpcHD,
    drawEnemyHD,
    drawVignette
  };
})();
