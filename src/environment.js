/**
 * 2D Vacuum Tube Laboratory background environment.
 * Renders glass vacuum chambers, metal platforms, hanging cables,
 * and scientific equipment with subtle ambient animations.
 */
export class LabEnvironment {
  /**
   * @param {number} width Logical canvas width
   * @param {number} height Logical canvas height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Background vacuum chambers with tungsten-glow filaments
    this.chambers = [
      { x: 110, y: 85, w: 84, h: 250, glow: "#ff7b00", core: "#ffd166", phase: 0.0 },
      { x: 240, y: 110, w: 68, h: 225, glow: "#ff8c1a", core: "#ffe08a", phase: 1.4 },
      { x: 650, y: 95, w: 92, h: 240, glow: "#ff6a00", core: "#ffd166", phase: 2.6 },
      { x: 785, y: 120, w: 64, h: 215, glow: "#ff9e2c", core: "#ffe8a3", phase: 4.1 },
    ];

    // Metal platforms (catwalks and floor deck)
    this.platforms = [
      { x: 0, y: 470, w: width, h: 70, hazard: true },
      { x: 40, y: 335, w: 320, h: 18, hazard: false },
      { x: 590, y: 335, w: 330, h: 18, hazard: false },
      { x: 370, y: 235, w: 210, h: 16, hazard: false },
    ];

    // Hanging catenary cables: { x1, y1, x2, y2, sag, color, width }
    this.cables = [
      { x1: 0, y1: 60, x2: 152, y2: 85, sag: 42, color: "#1f2937", width: 5 },
      { x1: 152, y1: 85, x2: 274, y2: 110, sag: 34, color: "#0f172a", width: 4 },
      { x1: 274, y1: 110, x2: 475, y2: 235, sag: 55, color: "#1e293b", width: 5 },
      { x1: 475, y1: 235, x2: 696, y2: 95, sag: 65, color: "#0f172a", width: 5 },
      { x1: 696, y1: 95, x2: 817, y2: 120, sag: 30, color: "#1f2937", width: 4 },
      { x1: 817, y1: 120, x2: width, y2: 75, sag: 38, color: "#1e293b", width: 5 },
      { x1: 85, y1: 353, x2: 210, y2: 470, sag: 28, color: "#334155", width: 3 },
      { x1: 720, y1: 353, x2: 860, y2: 470, sag: 32, color: "#334155", width: 3 },
    ];
  }

  /**
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    this.time += dt;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    this._renderBackdrop(ctx);
    this._renderWallConduits(ctx);
    this._renderCables(ctx);
    this._renderChambers(ctx);
    this._renderPlatforms(ctx);
    this._renderEquipment(ctx);
  }

  _renderBackdrop(ctx) {
    const { width, height } = this;

    // Dark industrial wall gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, "#07080b");
    bgGrad.addColorStop(0.65, "#0d1016");
    bgGrad.addColorStop(1, "#060709");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle vertical wall panel seams
    ctx.strokeStyle = "#161922";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 80; x < width; x += 80) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 470);
    }
    ctx.stroke();

    // Horizontal structural beam
    ctx.fillStyle = "#12151c";
    ctx.fillRect(0, 42, width, 14);
    ctx.fillStyle = "#2b221b";
    ctx.fillRect(0, 42, width, 2);
  }

  _renderWallConduits(ctx) {
    // Rigid background pipes
    const pipes = [
      { x: 35, y: 0, w: 10, h: 470 },
      { x: 52, y: 0, w: 6, h: 470 },
      { x: 910, y: 0, w: 12, h: 470 },
    ];

    for (const p of pipes) {
      ctx.fillStyle = "#1e2633";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#2d3748";
      ctx.fillRect(p.x + 1, p.y, 2, p.h);
    }
  }

  _renderCables(ctx) {
    for (const c of this.cables) {
      const midX = (c.x1 + c.x2) / 2;
      const midY = Math.max(c.y1, c.y2) + c.sag;

      ctx.strokeStyle = c.color;
      ctx.lineWidth = c.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(c.x1, c.y1);
      ctx.quadraticCurveTo(midX, midY, c.x2, c.y2);
      ctx.stroke();
    }
  }

  _renderChambers(ctx) {
    for (const ch of this.chambers) {
      const flicker =
        0.78 +
        0.16 * Math.sin(this.time * 2.6 + ch.phase) +
        0.06 * Math.sin(this.time * 17.0 + ch.phase);

      // Warm tungsten ambient bloom behind tube
      const glowGrad = ctx.createRadialGradient(
        ch.x + ch.w / 2,
        ch.y + ch.h / 2,
        8,
        ch.x + ch.w / 2,
        ch.y + ch.h / 2,
        ch.w * 1.65
      );
      glowGrad.addColorStop(0, `${ch.glow}44`);
      glowGrad.addColorStop(0.5, `${ch.glow}18`);
      glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glowGrad;
      ctx.fillRect(ch.x - 55, ch.y - 30, ch.w + 110, ch.h + 60);

      // Glass body
      ctx.fillStyle = "rgba(18, 16, 15, 0.65)";
      ctx.fillRect(ch.x, ch.y, ch.w, ch.h);

      // Coiled glowing tungsten filament
      const coreX = ch.x + ch.w / 2;
      const topY = ch.y + 26;
      const botY = ch.y + ch.h - 26;

      ctx.save();
      ctx.shadowColor = ch.glow;
      ctx.shadowBlur = 18 * flicker;
      ctx.strokeStyle = ch.glow;
      ctx.globalAlpha = 0.75 * flicker;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let y = topY; y <= botY; y += 6) {
        const offset = Math.sin((y - topY) * 0.45) * 7;
        if (y === topY) ctx.moveTo(coreX + offset, y);
        else ctx.lineTo(coreX + offset, y);
      }
      ctx.stroke();

      // Hot inner tungsten core
      ctx.strokeStyle = ch.core;
      ctx.globalAlpha = 0.95 * flicker;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Rising warm ember particles
      ctx.fillStyle = ch.core;
      for (let i = 0; i < 4; i++) {
        const progress = (this.time * 0.25 + ch.phase + i * 0.25) % 1;
        const by = botY - progress * (botY - topY);
        const bx = coreX + Math.sin(this.time * 2 + i * 1.7) * (ch.w * 0.22);
        ctx.globalAlpha = 0.55 * (1 - Math.abs(progress - 0.5) * 1.6);
        ctx.beginPath();
        ctx.arc(bx, by, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glass specular highlight
      ctx.fillStyle = "rgba(255, 220, 180, 0.08)";
      ctx.fillRect(ch.x + 8, ch.y + 18, 8, ch.h - 36);

      // Glass border with subtle warm rim
      ctx.strokeStyle = "#6e533c";
      ctx.lineWidth = 2;
      ctx.strokeRect(ch.x, ch.y, ch.w, ch.h);

      // Top & bottom dark industrial metal caps
      ctx.fillStyle = "#1f232b";
      ctx.fillRect(ch.x - 6, ch.y - 10, ch.w + 12, 18);
      ctx.fillRect(ch.x - 6, ch.y + ch.h - 8, ch.w + 12, 18);

      ctx.strokeStyle = "#4b3e34";
      ctx.lineWidth = 1;
      ctx.strokeRect(ch.x - 6, ch.y - 10, ch.w + 12, 18);
      ctx.strokeRect(ch.x - 6, ch.y + ch.h - 8, ch.w + 12, 18);
    }
  }

  _renderPlatforms(ctx) {
    for (const p of this.platforms) {
      // Main metal deck
      ctx.fillStyle = "#252e3d";
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top highlight edge
      ctx.fillStyle = "#475569";
      ctx.fillRect(p.x, p.y, p.w, 3);

      // Bottom shadow edge
      ctx.fillStyle = "#11161f";
      ctx.fillRect(p.x, p.y + p.h - 3, p.w, 3);

      // Grate / rib details
      ctx.strokeStyle = "#1a212e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = p.x + 16; x < p.x + p.w - 8; x += 24) {
        ctx.moveTo(x, p.y + 4);
        ctx.lineTo(x, p.y + p.h - 4);
      }
      ctx.stroke();

      // Hazard stripe along floor deck
      if (p.hazard) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(p.x, p.y + 3, p.w, 8);
        ctx.clip();
        ctx.fillStyle = "#d97706";
        for (let x = -20; x < p.w + 20; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x, p.y + 11);
          ctx.lineTo(x + 10, p.y + 11);
          ctx.lineTo(x + 16, p.y + 3);
          ctx.lineTo(x + 6, p.y + 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  _renderEquipment(ctx) {
    // Left oscilloscope / vacuum console on floor
    this._renderConsole(ctx, 110, 398);

    // Right pressure gauge rack
    this._renderGaugeRack(ctx, 740, 408);

    // Upper platform control box
    this._renderControlBox(ctx, 445, 193);
  }

  _renderConsole(ctx, x, y) {
    // Cabinet
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x, y, 110, 72);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 110, 72);

    // Oscilloscope screen
    const sx = x + 10;
    const sy = y + 10;
    const sw = 62;
    const sh = 40;
    ctx.fillStyle = "#061a14";
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy, sw, sh);

    // Animated sine waveform
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= sw; i += 2) {
      const waveY =
        sy + sh / 2 + Math.sin(i * 0.22 + this.time * 6) * 10;
      if (i === 0) ctx.moveTo(sx + i, waveY);
      else ctx.lineTo(sx + i, waveY);
    }
    ctx.stroke();

    // Status LEDs
    const blink = Math.sin(this.time * 4) > 0;
    ctx.fillStyle = blink ? "#22c55e" : "#14532d";
    ctx.beginPath();
    ctx.arc(x + 90, y + 18, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(x + 90, y + 32, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderGaugeRack(ctx, x, y) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x, y, 96, 62);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 96, 62);

    // Two analog pressure gauges
    for (let i = 0; i < 2; i++) {
      const gx = x + 26 + i * 44;
      const gy = y + 26;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(gx, gy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Animated needle
      const angle = -Math.PI * 0.75 + Math.sin(this.time * 1.8 + i * 2) * 0.6;
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(angle) * 11, gy + Math.sin(angle) * 11);
      ctx.stroke();
    }
  }

  _renderControlBox(ctx, x, y) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x, y, 56, 42);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 56, 42);

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x + 8, y + 10, 40, 8);
  }
}
