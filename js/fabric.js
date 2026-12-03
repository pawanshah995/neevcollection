/* ============================================================
   Procedural Indian textile prints, painted on <canvas>.
   Used for 3D garments, ribbons and swatch placeholders.
   neevPaintFabric(canvas, print, base, ink, {hem, yoke, scale})
   ============================================================ */
(function () {
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return `rgb(${r},${g},${b})`;
  }
  function flower(ctx, x, y, r, petals, col, center) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col;
    for (let i = 0; i < petals; i++) {
      ctx.rotate((Math.PI * 2) / petals);
      ctx.beginPath(); ctx.ellipse(0, -r * .55, r * .28, r * .55, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function paisley(ctx, x, y, s, rot, col, line) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(16, -18, 20, 6, 4, 16);
    ctx.bezierCurveTo(-10, 24, -20, 8, -12, -2);
    ctx.bezierCurveTo(-6, -10, -4, -16, 0, -20);
    ctx.fillStyle = col; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = line; ctx.stroke();
    ctx.beginPath(); ctx.arc(1, 4, 5, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(1 + Math.cos(i) * 9, 4 + Math.sin(i) * 9, 1.3, 0, 7); ctx.fillStyle = line; ctx.fill(); }
    ctx.restore();
  }

  const painters = {
    buti(ctx, w, h, ink, base, R, k) {
      const step = 46 * k;
      for (let y = 0, row = 0; y < h + step; y += step * .8, row++)
        for (let x = (row % 2) * step / 2; x < w + step; x += step)
          flower(ctx, x, y, 9 * k, 4, ink, shade(base, -30));
    },
    bandhani(ctx, w, h, ink, base, R, k) {
      const step = 34 * k;
      for (let y = 0, row = 0; y < h + step; y += step * .5, row++)
        for (let x = (row % 2) * step / 2; x < w + step; x += step) {
          for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * 6 * k, y + Math.sin(a) * 6 * k, 2.2 * k, 0, 7);
            ctx.fillStyle = ink; ctx.fill();
          }
          ctx.beginPath(); ctx.arc(x, y, 2.4 * k, 0, 7); ctx.fillStyle = "#f6c945"; ctx.fill();
        }
    },
    block(ctx, w, h, ink, base, R, k) {
      const step = 64 * k;
      ctx.strokeStyle = ink; ctx.lineWidth = 2 * k;
      for (let y = 0; y < h + step; y += step)
        for (let x = 0; x < w + step; x += step) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-14 * k, -14 * k, 28 * k, 28 * k);
          ctx.restore();
          flower(ctx, x, y, 11 * k, 8, ink, "#fff3c4");
          flower(ctx, x + step / 2, y + step / 2, 6 * k, 6, shade(ink, 40), ink);
        }
    },
    chikan(ctx, w, h, ink, base, R, k) {
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.4 * k; ctx.globalAlpha = .9;
      for (let x = 20 * k; x < w; x += 58 * k) {
        ctx.beginPath();
        for (let y = 0; y <= h; y += 6) ctx.lineTo(x + Math.sin(y / (22 * k)) * 10 * k, y);
        ctx.stroke();
        for (let y = 10; y < h; y += 30 * k) {
          const xx = x + Math.sin(y / (22 * k)) * 10 * k;
          ctx.beginPath(); ctx.ellipse(xx + 9 * k, y, 6 * k, 2.6 * k, -.6, 0, 7); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(xx - 9 * k, y + 14 * k, 6 * k, 2.6 * k, .6, 0, 7); ctx.stroke();
          ctx.beginPath(); ctx.arc(xx, y + 7 * k, 1.6 * k, 0, 7); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
    zari(ctx, w, h, ink, base, R, k) {
      const step = 40 * k;
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6 * k;
      for (let i = -h; i < w + h; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
      }
      ctx.fillStyle = ink;
      for (let y = 0; y < h + step; y += step / 2)
        for (let x = ((y / (step / 2)) % 2) * step / 2; x < w + step; x += step) {
          ctx.beginPath(); ctx.arc(x, y, 3.2 * k, 0, 7); ctx.fill();
        }
    },
    ikat(ctx, w, h, ink, base, R, k) {
      const step = 70 * k;
      ctx.fillStyle = ink;
      for (let y = 0; y < h + step; y += step * .7)
        for (let x = 0; x < w + step; x += step) {
          ctx.beginPath();
          const pts = 14;
          for (let i = 0; i <= pts; i++) {
            const a = i / pts * Math.PI * 2;
            const r = (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)) > 1.2 ? 22 : 18) * k + R() * 5 * k;
            ctx.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * .8);
          }
          ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1;
          ctx.fillStyle = base; ctx.fillRect(x - 8 * k, y - 3 * k, 16 * k, 6 * k); ctx.fillStyle = ink;
        }
    },
    floral(ctx, w, h, ink, base, R, k) {
      for (let i = 0; i < (w * h) / (4200 * k * k); i++) {
        const x = R() * w, y = R() * h, r = (10 + R() * 12) * k;
        ctx.fillStyle = shade(ink, -10);
        ctx.beginPath(); ctx.ellipse(x + r, y + r * .4, r * .5, r * .2, .5, 0, 7); ctx.fill();
        flower(ctx, x, y, r, 5, ink, "#f2c14e");
      }
    },
    leheriya(ctx, w, h, ink, base, R, k) {
      const cols = [ink, shade(base, 35), "#f7d26a", shade(base, -25)];
      for (let i = -h, c = 0; i < w + h; i += 12 * k, c++) {
        ctx.strokeStyle = cols[c % cols.length]; ctx.lineWidth = 4 * k;
        ctx.beginPath();
        for (let t = 0; t <= h; t += 8) ctx.lineTo(i + t + Math.sin(t / (14 * k)) * 3 * k, t);
        ctx.stroke();
      }
    },
    paisley(ctx, w, h, ink, base, R, k) {
      const step = 66 * k;
      for (let y = 0, row = 0; y < h + step; y += step * .75, row++)
        for (let x = (row % 2) * step / 2; x < w + step; x += step)
          paisley(ctx, x, y, 1.05 * k, (row % 2 ? .5 : -.5), shade(base, 25), ink);
    },
    stripe(ctx, w, h, ink, base, R, k) {
      for (let x = 0; x < w; x += 28 * k) {
        ctx.fillStyle = ink; ctx.globalAlpha = .85; ctx.fillRect(x, 0, 6 * k, h);
        ctx.globalAlpha = .5; ctx.fillRect(x + 12 * k, 0, 1.5 * k, h);
      }
      ctx.globalAlpha = 1;
    }
  };

  function border(ctx, w, y0, hh, ink, base) {
    ctx.fillStyle = shade(base, -45); ctx.fillRect(0, y0, w, hh);
    ctx.fillStyle = "#d9b45a"; ctx.fillRect(0, y0, w, hh * .12); ctx.fillRect(0, y0 + hh * .88, w, hh * .12);
    const s = hh * .5;
    for (let x = s / 2; x < w; x += s) {
      ctx.save(); ctx.translate(x, y0 + hh / 2); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#e8c873"; ctx.fillRect(-s * .22, -s * .22, s * .44, s * .44); ctx.restore();
      ctx.beginPath(); ctx.arc(x + s / 2, y0 + hh / 2, s * .08, 0, 7); ctx.fillStyle = "#fff3c4"; ctx.fill();
    }
  }

  window.neevPaintFabric = function (canvas, print, base, ink, opts = {}) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const k = opts.scale || w / 360;
    const R = rng((print.length * 9301 + base.charCodeAt(2) * 49297) | 0);
    // base + soft sheen
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.10)");
    (painters[print] || painters.buti)(ctx, w, h, ink, base, R, k);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (opts.yoke) {
      // embroidered yoke around the neckline
      const cx = w / 2, cy = h * .03;
      ctx.strokeStyle = "#e3bf62"; ctx.lineWidth = 3 * k;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath(); ctx.ellipse(cx, cy, w * .14 + r * 10 * k, h * .1 + r * 9 * k, 0, 0, Math.PI); ctx.stroke();
      }
      for (let a = 0.15; a < Math.PI; a += .22) {
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (w * .14 + 40 * k), cy + Math.sin(a) * (h * .1 + 36 * k), 3.4 * k, 0, 7);
        ctx.fillStyle = "#fff0c2"; ctx.fill();
      }
    }
    if (opts.hem) border(ctx, w, h * (1 - opts.hem), h * opts.hem, ink, base);
    // fine weave grain
    ctx.globalAlpha = .05; ctx.fillStyle = "#000";
    for (let y = 0; y < h; y += 2) ctx.fillRect(0, y, w, 1);
    ctx.globalAlpha = 1;
    return canvas;
  };
})();
