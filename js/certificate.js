import { LOGO_PATH } from './challenge-config.js';

/** Layout de referência 1080x1920; EXPORT_SCALE define pixels do PNG baixado */
const W = 1080;
const H = 1920;
export const EXPORT_SCALE = 1.5; // 1620x2880
export const ART_WIDTH = Math.round(W * EXPORT_SCALE);
export const ART_HEIGHT = Math.round(H * EXPORT_SCALE);

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Falha ao carregar: ${src}`));
    img.src = src;
  });
}

function coverDraw(ctx, img, dx, dy, dw, dh) {
  const ir = img.width / img.height;
  const dr = dw / dh;
  let sw;
  let sh;
  let sx;
  let sy;
  if (ir > dr) {
    sh = img.height;
    sw = sh * dr;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    sw = img.width;
    sh = sw / dr;
    sx = 0;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function fitImageInBox(img, boxW, boxH) {
  const scale = Math.min(boxW / img.width, boxH / img.height);
  return { w: img.width * scale, h: img.height * scale };
}

function drawPhoto(ctx, img, x, y, size, accent) {
  ctx.save();
  roundRect(ctx, x, y, size, size, size * 0.14);
  ctx.clip();
  coverDraw(ctx, img, x, y, size, size);
  ctx.restore();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  roundRect(ctx, x, y, size, size, size * 0.14);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 4, y + 4, size - 8, size - 8, size * 0.12);
  ctx.stroke();
}

/** Faixas verticais fixas */
const ZONES = {
  titleTop: 32,
  medalTop: 92,
  photoBandTop: 1010,
  photoSize: 188,
  photoMarginX: 48,
  logoBandFill: 0.94,
  panelTop: 1300,
  panelSide: 44,
  panelBottom: 56,
};

function drawBackground(ctx, accent, challenge) {
  const mid = challenge?.theme?.bg || '#0a0a0a';
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#161616');
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, '#060606');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(56, ZONES.titleTop - 8);
  ctx.lineTo(W - 56, ZONES.titleTop - 8);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(56, ZONES.photoBandTop - 16);
  ctx.lineTo(W - 56, ZONES.photoBandTop - 16);
  ctx.stroke();
}

function drawInfoPanel(ctx, { challenge, name, stats, accent, y, h }) {
  const x = ZONES.panelSide;
  const w = W - ZONES.panelSide * 2;

  roundRect(ctx, x, y, w, h, 32);
  ctx.fillStyle = 'rgba(12,12,12,0.95)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 32);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const px = x + 40;
  const innerW = w - 80;
  let ty = y + 52;
  const line = 54;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px Montserrat, sans-serif';
  ctx.fillText(name || 'Participante', px, ty, innerW);

  ty += line + 4;
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px Montserrat, sans-serif';
  ctx.fillText(`${challenge.name} - 150K`, px, ty, innerW);

  ty += line;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 35px Montserrat, sans-serif';

  const kmToday = Number(stats.kmToday) || 0;
  let plusLabel = '';
  let plusWidth = 0;
  if (kmToday > 0) {
    const plus = Number.isInteger(kmToday)
      ? String(kmToday)
      : kmToday.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    plusLabel = `+${plus}km`;
    ctx.font = 'bold 40px Montserrat, sans-serif';
    plusWidth = ctx.measureText(plusLabel).width;
    ctx.font = '600 35px Montserrat, sans-serif';
  }

  const kmLine = `${stats.kmDone.toFixed(1)} km de ${stats.totalKm} km`;
  const kmMax = plusLabel ? Math.max(120, innerW - plusWidth - 24) : innerW;
  ctx.fillText(kmLine, px, ty, kmMax);
  if (plusLabel) {
    ctx.fillStyle = accent;
    ctx.font = 'bold 40px Montserrat, sans-serif';
    ctx.fillText(plusLabel, px + innerW - plusWidth, ty);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 35px Montserrat, sans-serif';
  }

  const rows = [
    `${stats.percent.toFixed(1)}% concluído`,
    `${stats.kmRemaining.toFixed(1)} km restantes`,
    stats.daysRemaining > 0 ? `${stats.daysRemaining} dias restantes` : 'Prazo encerrado',
  ];
  for (const row of rows) {
    ty += line - 6;
    ctx.fillText(row, px, ty, innerW);
  }

  ty += line;
  const classColors = {
    'ABAIXO DA MÉDIA': '#ff6b6b',
    'NA MÉDIA': '#ffd43b',
    'ACIMA DA MÉDIA': '#51cf66',
  };
  ctx.font = 'bold 40px Montserrat, sans-serif';
  ctx.fillStyle = classColors[stats.classification] || '#ffd43b';
  ctx.fillText(stats.classification, px, ty, innerW);

  ty += line + 12;
  const barH = 36;
  const barW = innerW;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, px, ty, barW, barH, 18);
  ctx.fill();
  ctx.fillStyle = accent;
  const fillW = Math.max(0, Math.min(barW, (stats.percent / 100) * barW));
  if (fillW > 0) {
    roundRect(ctx, px, ty, fillW, barH, 18);
    ctx.fill();
  }

  ty += barH + 36;
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '500 28px Montserrat, sans-serif';
  ctx.fillText('NUCORRE BH - Corrida - Saúde - Amizade', px, ty, innerW);
}

function formatDateBr(iso) {
  if (!iso || typeof iso !== 'string' || !iso.includes('-')) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return '—';
  return `${d}/${m}/${y}`;
}

function calcDaysToComplete(startIso, completedIso) {
  if (!startIso || !completedIso) return 0;
  const s = startIso.split('-').map(Number);
  const e = completedIso.split('-').map(Number);
  if (s.length < 3 || e.length < 3) return 0;
  const a = new Date(s[0], s[1] - 1, s[2]);
  const b = new Date(e[0], e[1] - 1, e[2]);
  const diff = Math.floor((b - a) / 86400000) + 1;
  return Math.max(1, diff);
}

function drawGoldFrame(ctx, margin, radius) {
  const x = margin;
  const y = margin;
  const w = W - margin * 2;
  const h = H - margin * 2;
  // outer glow
  ctx.save();
  ctx.shadowColor = 'rgba(232, 197, 106, 0.35)';
  ctx.shadowBlur = 24;
  ctx.strokeStyle = '#e8c56a';
  ctx.lineWidth = 8;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();

  // inner line
  ctx.strokeStyle = 'rgba(232, 197, 106, 0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 20, y + 20, w - 40, h - 40, Math.max(8, radius - 10));
  ctx.stroke();

  // corner accents
  const corners = [
    [x + 10, y + 10, 1, 1],
    [x + w - 10, y + 10, -1, 1],
    [x + 10, y + h - 10, 1, -1],
    [x + w - 10, y + h - 10, -1, -1],
  ];
  ctx.strokeStyle = '#f6e3a1';
  ctx.lineWidth = 3;
  corners.forEach(([cx, cy, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * 44);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * 44, cy);
    ctx.stroke();
  });
}

function drawGoldenLetter(ctx, { challenge, name, stats, medalha, logo, photoImg }) {
  const gold = '#e8c56a';
  const goldSoft = '#f6e3a1';
  const goldDeep = '#a67c2d';
  const ink = '#2a1c08';
  const cream = '#fbf6e8';

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#3a2a10');
  bg.addColorStop(0.35, '#1a1208');
  bg.addColorStop(0.7, '#140e06');
  bg.addColorStop(1, '#0b0804');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // subtle radial glow
  const glow = ctx.createRadialGradient(W / 2, 520, 80, W / 2, 520, 620);
  glow.addColorStop(0, 'rgba(232,197,106,0.18)');
  glow.addColorStop(1, 'rgba(232,197,106,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  drawGoldFrame(ctx, 28, 36);

  ctx.textAlign = 'center';
  ctx.fillStyle = goldSoft;
  ctx.font = 'bold 46px Montserrat, sans-serif';
  ctx.fillText('DESAFIO VIRTUAL CONCLUÍDO', W / 2, 104);

  // Logo
  const logoBox = fitImageInBox(logo, 420, 170);
  const logoY = 140;
  ctx.drawImage(logo, (W - logoBox.w) / 2, logoY, logoBox.w, logoBox.h);

  // Medal
  const medalBox = fitImageInBox(medalha, 580, 600);
  const medalY = logoY + logoBox.h + 24;
  ctx.drawImage(medalha, (W - medalBox.w) / 2, medalY, medalBox.w, medalBox.h);

  // "100% CONCLUÍDO" seal
  const sealY = medalY + medalBox.h - 10;
  ctx.fillStyle = gold;
  ctx.font = 'bold 54px "Bebas Neue", Montserrat, sans-serif';
  ctx.fillText('100% CONCLUÍDO', W / 2, sealY + 54);
  ctx.fillStyle = 'rgba(251,246,232,0.9)';
  ctx.font = '600 26px Montserrat, sans-serif';
  ctx.fillText(`${stats.totalKm} KM COMPLETADOS`, W / 2, sealY + 92);

  // Info card
  const cardY = sealY + 130;
  const cardX = 72;
  const cardW = W - 144;
  const cardH = H - cardY - 72;

  // card shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = cream;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = goldDeep;
  ctx.lineWidth = 3;
  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(166,124,45,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, cardX + 12, cardY + 12, cardW - 24, cardH - 24, 20);
  ctx.stroke();

  // photo overlaps top-right of card
  if (photoImg) {
    const pSize = 176;
    drawPhoto(ctx, photoImg, cardX + cardW - pSize - 28, cardY - 60, pSize, gold);
  }

  // Name and challenge
  ctx.textAlign = 'left';
  ctx.fillStyle = goldDeep;
  ctx.font = '700 22px Montserrat, sans-serif';
  ctx.fillText('PARTICIPANTE', cardX + 48, cardY + 58);

  ctx.fillStyle = ink;
  ctx.font = 'bold 44px Montserrat, sans-serif';
  const displayName = name || 'Participante';
  const nameMaxW = photoImg ? cardW - 280 : cardW - 96;
  ctx.fillText(displayName, cardX + 48, cardY + 108, nameMaxW);

  ctx.fillStyle = goldDeep;
  ctx.font = 'bold 30px Montserrat, sans-serif';
  ctx.fillText(challenge.name, cardX + 48, cardY + 156, nameMaxW);

  // divider
  ctx.strokeStyle = 'rgba(166,124,45,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 48, cardY + 186);
  ctx.lineTo(cardX + cardW - 48, cardY + 186);
  ctx.stroke();

  // Info rows
  const completedOn = stats.completedOn || stats.endDate || '';
  const startDate = stats.startDate || '';
  const days = stats.daysToComplete || calcDaysToComplete(startDate, completedOn);
  const daysLabel = days === 1 ? '1 dia' : `${days} dias`;

  const rows = [
    ['Desafio', `${challenge.name} - ${stats.totalKm} km`],
    ['Data de início', formatDateBr(startDate)],
    ['Data de conclusão', formatDateBr(completedOn)],
    ['Concluiu em', daysLabel],
  ];

  let rowY = cardY + 244;
  const labelX = cardX + 48;
  const valueX = cardX + cardW - 48;
  rows.forEach(([label, value], idx) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7a5a24';
    ctx.font = '700 22px Montserrat, sans-serif';
    ctx.fillText(label.toUpperCase(), labelX, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    ctx.font = 'bold 34px Montserrat, sans-serif';
    ctx.fillText(String(value), valueX, rowY, cardW - 260);

    rowY += 78;
    if (idx < rows.length - 1) {
      ctx.strokeStyle = 'rgba(166,124,45,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 48, rowY - 46);
      ctx.lineTo(cardX + cardW - 48, rowY - 46);
      ctx.stroke();
    }
  });

  // footer message
  ctx.textAlign = 'center';
  ctx.fillStyle = goldDeep;
  ctx.font = 'bold 24px Montserrat, sans-serif';
  ctx.fillText('PARABÉNS PELA CONQUISTA!', W / 2, cardY + cardH - 72);
  ctx.fillStyle = '#6b5a3a';
  ctx.font = '500 22px Montserrat, sans-serif';
  ctx.fillText('NUCORRE BH - Corrida - Saúde - Amizade', W / 2, cardY + cardH - 38);
}

/**
 * Gera PNG em alta resolução (ART_WIDTH x ART_HEIGHT).
 */
export async function generateCertificate({ challenge, name, stats, photoBlob }) {
  const canvas = document.createElement('canvas');
  canvas.width = ART_WIDTH;
  canvas.height = ART_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.scale(EXPORT_SCALE, EXPORT_SCALE);
  const accent = challenge.accent || '#ff6600';

  const [medalha, logo] = await Promise.all([
    loadImage(challenge.medalha),
    loadImage(LOGO_PATH),
  ]);

  let photoImg = null;
  if (photoBlob) {
    const url = URL.createObjectURL(photoBlob);
    try {
      photoImg = await loadImage(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  drawBackground(ctx, accent, challenge);

  const isCompleted = Number(stats.kmDone) >= Number(stats.totalKm);
  if (isCompleted) {
    drawGoldenLetter(ctx, { challenge, name, stats, medalha, logo, photoImg });
    return canvas;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px Montserrat, sans-serif';
  ctx.fillText('DESAFIO VIRTUAL', W / 2, ZONES.titleTop + 38);
  ctx.textAlign = 'left';

  const medalZoneH = ZONES.photoBandTop - ZONES.medalTop - 20;
  const medalBox = fitImageInBox(medalha, W - 32, medalZoneH);
  const medalX = (W - medalBox.w) / 2;
  const medalY = ZONES.medalTop + (medalZoneH - medalBox.h) / 2;
  ctx.drawImage(medalha, medalX, medalY, medalBox.w, medalBox.h);

  const bandH = ZONES.panelTop - ZONES.photoBandTop;
  const photoSize = ZONES.photoSize;
  const photoX = W - ZONES.photoMarginX - photoSize;
  const photoY = ZONES.photoBandTop + (bandH - photoSize) / 2;

  const logoBandMaxW = photoX - ZONES.photoMarginX - 24;
  const logoTargetH = (bandH - 10) * ZONES.logoBandFill;
  let logoBox = fitImageInBox(logo, logoBandMaxW, logoTargetH);
  if (logoBox.h < logoTargetH * 0.85) {
    const boost = logoTargetH / logoBox.h;
    let w = logoBox.w * boost;
    let h = logoBox.h * boost;
    if (w > logoBandMaxW) {
      const fit = logoBandMaxW / w;
      w *= fit;
      h *= fit;
    }
    logoBox = { w, h };
  }
  const logoX = ZONES.photoMarginX;
  const logoY = ZONES.photoBandTop + (bandH - logoBox.h) / 2;
  ctx.drawImage(logo, logoX, logoY, logoBox.w, logoBox.h);

  if (photoImg) {
    drawPhoto(ctx, photoImg, photoX, photoY, photoSize, accent);
  }

  const panelY = ZONES.panelTop;
  const panelH = H - panelY - ZONES.panelBottom;
  drawInfoPanel(ctx, {
    challenge,
    name,
    stats,
    accent,
    y: panelY,
    h: panelH,
  });

  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Falha ao exportar PNG'))),
      'image/png',
      1
    );
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
