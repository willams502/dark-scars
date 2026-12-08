// ============================================================================
// DARK SCARS — Renderizador Isométrico 2.5D Estilo Hades II (HD + Sprites Suaves)
// ============================================================================

const HADES_RENDER = (() => {
  // Carrega os sprites HD suaves (re-exportados com LANCZOS)
  function loadHd(src) {
    const img = new Image();
    img.src = src + '?v=6';
    return img;
  }

  const HD = {
    player: loadHd('assets/sprites/player.png'),
    zaliel: loadHd('assets/sprites/zaliel.png'),
    maya: loadHd('assets/sprites/maya.png'),
    bibliotecaria: loadHd('assets/sprites/bibliotecaria.png'),
    hank: loadHd('assets/sprites/hank.png'),
    golem: loadHd('assets/sprites/golem.png')
  };

  function getImg(key) {
    const im = HD[key];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }

  // Poeira espectral e brasas flutuando
  const motes = Array.from({ length: 65 }, () => ({
    x: -120 + Math.random() * 1360,
    y: -80 + Math.random() * 860,
    r: 1.2 + Math.random() * 2.5,
    speedY: -10 - Math.random() * 16,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() > 0.45 ? '#7ce8ff' : (Math.random() > 0.5 ? '#ff5ca8' : '#ffbe6b')
  }));

  // Pedras / folhagens decorativas ao redor da arena (elimina vazio preto!)
  const borderProps = Array.from({ length: 28 }, (_, i) => {
    const side = i % 4;
    const t = (Math.floor(i / 4) + 0.5) / 7;
    if (side === 0) return { x: 80 + t * 960, y: 26, r: 24 + (i % 3) * 10 };
    if (side === 1) return { x: 80 + t * 960, y: 678, r: 22 + (i % 3) * 10 };
    if (side === 2) return { x: 24, y: 80 + t * 540, r: 26 + (i % 3) * 9 };
    return { x: 1096, y: 80 + t * 540, r: 26 + (i % 3) * 9 };
  });

  function drawGlow(ctx, x, y, radius, color, alpha = 0.35, isoY = 1) {
    ctx.save();
    ctx.translate(x, y);
    if (isoY !== 1) ctx.scale(1, isoY);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShadow(ctx, x, y, rx, ry) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(4, 6, 12, 0.78)');
    g.addColorStop(1, 'rgba(4, 6, 12, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== CÍRCULO DE MAGIA ISOMÉTRICO (IGUAL AO CAST DE HADES II!) =====
  function drawIsoSpellCircle(ctx, x, y, r, prog, time, innerColor = '#c84bff', rimColor = '#7cf3ff') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.62); // perspectiva isométrica 2.5D!

    // Brilho difuso de fundo
    const bg = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15);
    bg.addColorStop(0, 'rgba(30, 14, 48, 0.45)');
    bg.addColorStop(0.75, 'rgba(180, 48, 120, 0.32)');
    bg.addColorStop(1, 'rgba(100, 230, 255, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Borda externa dupla neon (ciano + magenta/carmesim)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = innerColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    // Runas / geometria arcana girando dentro do círculo
    ctx.rotate(time * 1.8);
    ctx.strokeStyle = 'rgba(255, 220, 245, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI * 2 / 6) * k;
      const px = Math.cos(a) * r * 0.82;
      const py = Math.sin(a) * r * 0.82;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Anel de carga expandindo
    if (prog > 0) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(0, 0, r * prog, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // ===== FUNDO PICTÓRICO COMPLETO + ARENA ISOMÉTRICA (ESTILO IMAGEM 2) =====
  function drawArena(ctx, ARENA, roomIndex, time) {
    const left = ARENA.pad;
    const top = ARENA.pad;
    const w = ARENA.w - ARENA.pad * 2;
    const h = ARENA.h - ARENA.pad * 2;
    const cx = ARENA.w / 2;
    const cy = ARENA.h / 2;

    // 1. Ambiente pictórico além das bordas (nunca vazio preto puro!)
    const envGrad = ctx.createRadialGradient(cx, cy, 120, cx, cy, 880);
    if (roomIndex === 5) {
      envGrad.addColorStop(0, '#2a1618');
      envGrad.addColorStop(0.55, '#191015');
      envGrad.addColorStop(1, '#0c080d');
    } else if (roomIndex === 0) {
      envGrad.addColorStop(0, '#1e2c3b');
      envGrad.addColorStop(0.55, '#131b2b');
      envGrad.addColorStop(1, '#090e18');
    } else {
      envGrad.addColorStop(0, '#1c333d');
      envGrad.addColorStop(0.55, '#12202d');
      envGrad.addColorStop(1, '#09101a');
    }
    ctx.fillStyle = envGrad;
    ctx.fillRect(-400, -300, ARENA.w + 800, ARENA.h + 600);

    // 2. Solo da arena com textura de pedra antiga + névoa azul-esverdeada/carmesim
    const floorGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 560);
    if (roomIndex === 5) {
      floorGrad.addColorStop(0, '#361c1d');
      floorGrad.addColorStop(0.6, '#211319');
      floorGrad.addColorStop(1, '#120b12');
    } else {
      floorGrad.addColorStop(0, '#28404c');
      floorGrad.addColorStop(0.55, '#1a2a38');
      floorGrad.addColorStop(1, '#101824');
    }
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, 26);
    ctx.fill();

    // Ladrilhos isométricos suaves + rachaduras de nanquim
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, 26);
    ctx.clip();
    ctx.strokeStyle = 'rgba(130, 215, 235, 0.085)';
    ctx.lineWidth = 1.4;
    const step = 82;
    for (let x = left - h; x < left + w + h; x += step) {
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + h * 0.72, top + h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + h * 0.72, top); ctx.lineTo(x, top + h); ctx.stroke();
    }

    // Círculo rúnico isométrico sutil no centro do salão
    drawIsoSpellCircle(
      ctx, cx, cy, 175, 0, time * 0.2,
      roomIndex === 5 ? 'rgba(255, 140, 40, 0.35)' : 'rgba(214, 178, 110, 0.25)',
      roomIndex === 5 ? 'rgba(255, 190, 90, 0.32)' : 'rgba(124, 232, 255, 0.25)'
    );

    // Tapete cerimonial da Biblioteca
    const carpetGrad = ctx.createLinearGradient(cx - 72, top, cx + 72, top);
    carpetGrad.addColorStop(0, 'rgba(35, 14, 28, 0.08)');
    carpetGrad.addColorStop(0.5, roomIndex === 5 ? 'rgba(150, 46, 20, 0.32)' : 'rgba(125, 22, 52, 0.32)');
    carpetGrad.addColorStop(1, 'rgba(35, 14, 28, 0.08)');
    ctx.fillStyle = carpetGrad;
    ctx.fillRect(cx - 66, top + 12, 132, h - 24);
    ctx.strokeStyle = 'rgba(214, 178, 110, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 58, top + 18, 116, h - 36);
    ctx.restore();

    // Borda de pedra desenhada com nanquim grosso (estilo comic-book Hades II)
    ctx.strokeStyle = '#090c14';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, 26);
    ctx.stroke();
    ctx.strokeStyle = roomIndex === 5 ? '#d98434' : '#588299';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(left + 4, top + 4, w - 8, h - 8, 22);
    ctx.stroke();

    // Rochas & estantes sombreadas com nanquim nas margens externas
    borderProps.forEach((b) => {
      if (Math.abs(b.x - cx) < 110 && b.y < 100) return;
      ctx.fillStyle = '#182433';
      ctx.strokeStyle = '#080b12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.r * 1.1, b.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Highlight azul-lunar no topo da pedra
      ctx.strokeStyle = 'rgba(130, 215, 240, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y - 3, b.r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });

    // Estantes monumentais na parede norte
    for (let bx = left + 26; bx < left + w - 90; bx += 116) {
      if (Math.abs(bx + 48 - cx) < 115) continue;
      drawBookshelfInked(ctx, bx, top - 34, 96, 42);
    }

    // 4 Braseiros espectrais nos cantos
    const flameCol = roomIndex === 5 ? '#ff8b2b' : '#6be8ff';
    [
      [left + 44, top + 44],
      [left + w - 44, top + 44],
      [left + 44, top + h - 44],
      [left + w - 44, top + h - 44]
    ].forEach(([tx, ty]) => drawSpectralBrazier(ctx, tx, ty, time, flameCol));

    // Poeira mágica & faíscas
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    motes.forEach((m) => {
      const my = ((m.y + time * m.speedY) % (ARENA.h + 120) + (ARENA.h + 120)) % (ARENA.h + 120) - 60;
      const mx = m.x + Math.sin(time * 1.4 + m.phase) * 16;
      ctx.globalAlpha = 0.25 + 0.3 * Math.sin(time * 2.8 + m.phase);
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawBookshelfInked(ctx, x, y, w, h) {
    ctx.fillStyle = '#141926';
    ctx.strokeStyle = '#07090f';
    ctx.lineWidth = 3;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#2d3952';
    ctx.fillRect(x + 2, y + h / 2 - 2, w - 4, 4);
    const colors = ['#8c223b', '#274d8a', '#997430', '#583080', '#246b5c'];
    [y + 4, y + h / 2 + 3].forEach((rowY, r) => {
      let cx = x + 6;
      let i = r * 7;
      while (cx < x + w - 8) {
        const bw = 6 + (i % 3);
        const bh = 12 + (i % 3);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(cx, rowY + (14 - bh), bw, bh);
        ctx.fillStyle = 'rgba(230, 195, 130, 0.65)';
        ctx.fillRect(cx, rowY + (14 - bh) + 2, bw, 1.5);
        cx += bw + 1.5;
        i++;
      }
    });
  }

  function drawSpectralBrazier(ctx, x, y, time, color) {
    drawShadow(ctx, x, y + 12, 24, 10);
    ctx.fillStyle = '#253345';
    ctx.strokeStyle = '#080b12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const flick = Math.sin(time * 11 + x) * 3.5;
    drawGlow(ctx, x, y - 12, 95 + flick * 3, color, 0.32);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y - 10, 2, x, y - 16, 18);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 2);
    ctx.quadraticCurveTo(x - 6, y - 22 - flick, x, y - 30 - flick);
    ctx.quadraticCurveTo(x + 6, y - 22 + flick, x + 10, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===== MONÓLITO COM NANQUIM E CHAMA ESPECTRAL (ESTILO IMAGEM 2!) =====
  function drawPillarHD(ctx, p, time) {
    drawShadow(ctx, p.x + 12, p.y + 20, 38, 18);
    ctx.save();
    ctx.translate(p.x, p.y);
    // Corpo do monólito talhado em pedra azul-ardósia
    const g = ctx.createLinearGradient(-28, -50, 28, 20);
    g.addColorStop(0, '#576f8a');
    g.addColorStop(0.45, '#344459');
    g.addColorStop(1, '#18202e');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#070a10';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-26, 20);
    ctx.lineTo(-28, -32);
    ctx.quadraticCurveTo(-24, -56, 0, -60);
    ctx.quadraticCurveTo(24, -56, 28, -32);
    ctx.lineTo(26, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Nicho escavado + chama espectral azul-ciano (igual os totens da Imagem 2)
    ctx.fillStyle = '#111824';
    ctx.beginPath();
    ctx.ellipse(0, -18, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    const flick = Math.sin(time * 9 + p.x) * 3;
    drawGlow(ctx, 0, -22, 48, '#74eeff', 0.42);
    ctx.fillStyle = '#d9fcff';
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.quadraticCurveTo(-4, -28 - flick, 0, -34 - flick);
    ctx.quadraticCurveTo(4, -28 + flick, 7, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===== PORTAL RÚNICO COM RAÍZES/ARCO DE PEDRA (ESTILO IMAGEM 2!) =====
  function drawPortalHD(ctx, x, y, color, label, time) {
    drawGlow(ctx, x, y, 92, color, 0.42);
    ctx.save();
    ctx.translate(x, y);

    // Arco de pedra retorcido com contorno de nanquim
    ctx.strokeStyle = '#070a10';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 42, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    ctx.strokeStyle = '#607a94';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 42, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    // Espiral rúnica luminosa interna
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(time * 1.1);
    ctx.strokeStyle = 'rgba(255, 225, 250, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.restore();

    ctx.fillStyle = '#fff5e4';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 44);
  }

  // ===== BANCADA DA BIBLIOTECÁRIA (HUB) =====
  function drawLibrarianDeskHD(ctx, cx, y) {
    drawShadow(ctx, cx, y + 20, 112, 22);
    const g = ctx.createLinearGradient(cx - 96, y, cx + 96, y + 32);
    g.addColorStop(0, '#141926');
    g.addColorStop(0.5, '#2b354d');
    g.addColorStop(1, '#10141f');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#07090f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx - 96, y, 192, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d6b26e';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx - 92, y + 4, 184, 24);
    // Livro aberto brilhante
    ctx.fillStyle = '#f5ecd4';
    ctx.fillRect(cx - 22, y + 7, 20, 16);
    ctx.fillRect(cx + 2, y + 7, 20, 16);
    drawGlow(ctx, cx, y + 14, 38, '#6ce6ff', 0.3);
  }

  // ===== DESENHA SPRITE HD SUAVE COM ANIMAÇÃO DE CORPO & SOMBRA =====
  function drawSmoothCharacter(ctx, img, x, y, drawH, flipX, bob, tilt, glowColor) {
    if (glowColor) drawGlow(ctx, x, y - drawH * 0.2, drawH * 0.6, glowColor, 0.22);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(x, y + bob);
    if (tilt) ctx.rotate(tilt);
    if (flipX) ctx.scale(-1, 1);
    const ratio = img.naturalWidth / img.naturalHeight;
    const drawW = drawH * ratio;
    ctx.drawImage(img, -drawW / 2, -drawH * 0.72, drawW, drawH);
    ctx.restore();
  }

  // ===== PROTAGONISTA HD =====
  function drawHeroHD(ctx, player, time, isMoving, afterimages) {
    // Rastros fantasma do Dash
    afterimages.forEach((a) => {
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.5;
      drawGlow(ctx, a.x, a.y - 16, 36, player.sparkDash ? '#9ef5ff' : '#ff4d88', 0.7);
      ctx.restore();
    });

    const bob = isMoving ? Math.abs(Math.sin(time * 14)) * -6 : Math.sin(time * 3.2) * 1.8;
    const tilt = isMoving ? Math.sin(time * 14) * 0.08 : 0;
    const flip = Math.cos(player.angle) < 0;

    drawShadow(ctx, player.x, player.y + 18, 24, 11);

    ctx.save();
    if (player.invuln > 0 && Math.floor(time * 22) % 2 === 0) ctx.globalAlpha = 0.55;

    const img = getImg('player');
    if (img) {
      drawSmoothCharacter(ctx, img, player.x, player.y + 16, 86, flip, bob, tilt, '#ff5c8a');
    } else {
      ctx.fillStyle = '#4a4366';
      ctx.beginPath(); ctx.arc(player.x, player.y, 18, 0, Math.PI * 2); ctx.fill();
    }

    // Aura de escudo quando ativo
    if (player.shieldActive > 0) {
      drawGlow(ctx, player.x + Math.cos(player.angle) * 22, player.y + Math.sin(player.angle) * 22, 48, player.inkShield ? '#6be8ff' : '#ffd166', 0.55);
      ctx.beginPath();
      ctx.arc(player.x, player.y - 8, 36, player.angle - 1.15, player.angle + 1.15);
      ctx.strokeStyle = player.inkShield ? '#7ef0ff' : '#ffe38c';
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ===== NPCs DO HUB HD (ZALIEL, MAYA, BIBLIOTECÁRIA) =====
  function drawNpcHD(ctx, npc, time) {
    const bob = Math.sin(time * 2.6 + npc.x) * 2.2;
    drawShadow(ctx, npc.x, npc.y + 20, 26, 11);

    const img = getImg(npc.id);
    if (img) {
      drawSmoothCharacter(ctx, img, npc.x, npc.y + 18, 92, false, bob, 0, npc.color);
    } else {
      ctx.fillStyle = npc.color;
      ctx.beginPath(); ctx.arc(npc.x, npc.y, 20, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#fff5e4';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(npc.name, npc.x, npc.y - 56);
  }

  // ===== INIMIGOS & BOSS HANK EM HD ESTILO HADES II =====
  function drawEnemyHD(ctx, e, time, playerX) {
    const flip = playerX < e.x;
    drawShadow(ctx, e.x, e.y + e.r * 0.85, e.r * 1.15, e.r * 0.48);

    if (e.bleed > 0) drawGlow(ctx, e.x, e.y, e.r + 24, '#ff2a55', 0.4);
    if (e.slow > 0) drawGlow(ctx, e.x, e.y, e.r + 24, '#6be8ff', 0.4);

    if (e.type === 'hank') {
      const img = getImg('hank');
      const bob = Math.abs(Math.sin(time * 7)) * -5;
      const tilt = e.action === 'spin' ? time * 15 : 0;
      if (img) {
        drawSmoothCharacter(ctx, img, e.x, e.y + 24, 132, flip && e.action !== 'spin', bob, tilt, e.phase === 2 ? '#ff7b1c' : '#d97a2b');
      }
      return;
    }

    if (e.type === 'golem') {
      const img = getImg('golem');
      const bob = Math.sin(time * 4) * 3;
      if (img) {
        drawSmoothCharacter(ctx, img, e.x, e.y + 24, 122, flip, bob, 0, '#d69c4f');
      }
    } else {
      // Inimigos cel-shaded com contornos de nanquim grosso (estilo criaturas da Imagem 2)
      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.type === 'ink') {
        const wobble = Math.sin(time * 8 + e.x) * 3;
        drawGlow(ctx, 0, -4, 38, '#5882ff', 0.3);
        ctx.fillStyle = '#18243d';
        ctx.strokeStyle = '#070a12';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-18, 12);
        ctx.quadraticCurveTo(-24, -14 + wobble, 0, -22 - wobble);
        ctx.quadraticCurveTo(24, -14 - wobble, 18, 12);
        ctx.quadraticCurveTo(0, 18, -18, 12);
        ctx.fill();
        ctx.stroke();
        // Olhos neon carmesim + brilho
        ctx.fillStyle = '#ff3864';
        ctx.beginPath(); ctx.arc(-6, -5, 3.2, 0, Math.PI * 2); ctx.arc(6, -5, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'tome') {
        const bob = Math.sin(time * 5 + e.x) * 6;
        const wing = Math.sin(time * 10 + e.x) * 5;
        ctx.translate(0, bob);
        drawGlow(ctx, 0, 0, 44, '#c85aff', 0.36);
        ctx.fillStyle = '#4c2678';
        ctx.strokeStyle = '#090710';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(-26, -15 + wing); ctx.lineTo(-21, 13 + wing); ctx.lineTo(0, 15);
        ctx.lineTo(21, 13 + wing); ctx.lineTo(26, -15 + wing); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e3bd74'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#ff2e74';
        ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'scribe') {
        if (flip) ctx.scale(-1, 1);
        drawGlow(ctx, 0, -6, 40, '#e3bd74', 0.25);
        const g = ctx.createLinearGradient(-14, -24, 14, 18);
        g.addColorStop(0, '#d4aa6a'); g.addColorStop(1, '#4f3a1c');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#08090e';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-14, -20, 28, 36, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#151a2b';
        ctx.fillRect(-9, -13, 18, 6);
        ctx.fillStyle = '#75ebff';
        ctx.fillRect(-6, -12, 12, 3.5);
        ctx.strokeStyle = '#fff5d6'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(34, -10); ctx.stroke();
      }
      ctx.restore();
    }

    // Barra de vida
    if (!e.isBoss) {
      const bw = e.r * 2.3;
      const barY = e.y - (e.type === 'golem' ? 76 : e.r + 22);
      ctx.fillStyle = 'rgba(8, 6, 14, 0.85)';
      ctx.fillRect(e.x - bw / 2, barY, bw, 5);
      ctx.fillStyle = '#ff3864';
      ctx.fillRect(e.x - bw / 2, barY, bw * Math.max(0, Math.min(1, e.hp / e.maxHp)), 5);
    }
  }

  // ===== PROJÉTIL COMETA COM NANQUIM & CAUDA NEON (IGUAL IMAGEM 2!) =====
  function drawProjectileHD(ctx, p) {
    const angle = Math.atan2(p.vy, p.vx);
    drawGlow(ctx, p.x, p.y, p.r * 3.8, '#ff2e88', 0.55);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    // Cauda flamejante
    const g = ctx.createLinearGradient(-26, 0, 8, 0);
    g.addColorStop(0, 'rgba(255, 46, 136, 0)');
    g.addColorStop(0.5, '#ff2e88');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-24, -7);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-24, 7);
    ctx.closePath();
    ctx.fill();
    // Núcleo com borda escura
    ctx.fillStyle = '#ff5ca8';
    ctx.strokeStyle = '#120814';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2, 0, p.r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== VINHETA CINEMATOGRÁFICA =====
  function drawVignette(ctx, cw, ch, lowHpRatio) {
    const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.36, cw / 2, ch / 2, Math.max(cw, ch) * 0.74);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, lowHpRatio < 0.3 ? 'rgba(130, 12, 32, 0.58)' : 'rgba(6, 10, 18, 0.52)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  }

  return {
    drawGlow,
    drawIsoSpellCircle,
    drawArena,
    drawPillarHD,
    drawPortalHD,
    drawLibrarianDeskHD,
    drawHeroHD,
    drawNpcHD,
    drawEnemyHD,
    drawProjectileHD,
    drawVignette
  };
})();
