export const PX_PER_MM = 4;

const PART_CATALOG = [
  { type: "core", name: "Tungsten Core", category: "PRECISION", widthMm: 12.0, toleranceMm: 0.3, height: 36, color: "#64748b", accent: "#ff8c1a" },
  { type: "insulator", name: "Ceramic Insulator", category: "STANDARD", widthMm: 18.5, toleranceMm: 0.5, height: 30, color: "#cbd5e1", accent: "#38bdf8" },
  { type: "bushing", name: "Brass Bushing", category: "PRECISION", widthMm: 9.5, toleranceMm: 0.3, height: 32, color: "#d97706", accent: "#ffd166" },
  { type: "flange", name: "Vacuum Flange", category: "HEAVY", widthMm: 24.0, toleranceMm: 0.8, height: 38, color: "#475569", accent: "#ff7b00" },
  { type: "spool", name: "Filament Spool", category: "STANDARD", widthMm: 15.0, toleranceMm: 0.5, height: 34, color: "#334155", accent: "#ffb347" },
  { type: "quartz", name: "Quartz Tube", category: "HEAVY", widthMm: 21.5, toleranceMm: 0.6, height: 32, color: "#1e293b", accent: "#7dd3fc" },
];

/**
 * Manages incoming laboratory parts with varied widths and distinct visual appearances.
 */
export class PartManager {
  /**
   * @param {number} width Logical canvas width
   * @param {number} height Logical canvas height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.parts = [];
    this.spawnTimer = 0;
    this.spawnInterval = 3.2;

    this._spawnPart();
  }

  /**
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval && this.parts.length < 4) {
      this.spawnTimer = 0;
      this._spawnPart();
    }

    for (const part of this.parts) {
      if (!part.carried) {
        part.x += part.vx * dt;
      }
    }

    this.parts = this.parts.filter((p) => p.x - p.widthPx / 2 < this.width + 60);
  }

  _spawnPart() {
    const spec = PART_CATALOG[Math.floor(Math.random() * PART_CATALOG.length)];
    const widthPx = spec.widthMm * PX_PER_MM;
    const laneY = 295 + Math.floor(Math.random() * 3) * 45;

    this.parts.push({
      type: spec.type,
      name: spec.name,
      category: spec.category,
      widthMm: spec.widthMm,
      toleranceMm: spec.toleranceMm,
      widthPx,
      height: spec.height,
      color: spec.color,
      accent: spec.accent,
      x: -widthPx,
      y: laneY,
      vx: 42 + Math.random() * 18,
      measured: false,
      carried: false,
    });
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const p of this.parts) {
      const left = p.x - p.widthPx / 2;
      const top = p.y - p.height / 2;
      const w = p.widthPx;
      const h = p.height;

      ctx.save();
      this._renderPartShape(ctx, p, left, top, w, h);

      if (p.measured) {
        ctx.fillStyle = "#34d399";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(`${p.widthMm.toFixed(1)} mm`, p.x, top - 4);
      }
      ctx.restore();
    }
  }

  _renderPartShape(ctx, p, left, top, w, h) {
    const fill = p.measured ? "#1e3a2f" : p.color;
    const stroke = p.measured ? "#34d399" : p.accent;

    switch (p.type) {
      case "core": {
        // Cylindrical tungsten rod with glowing filament rings
        ctx.fillStyle = fill;
        ctx.fillRect(left, top, w, h);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(left, top, w, h);
        for (let ry = top + 8; ry < top + h - 4; ry += 8) {
          ctx.fillStyle = stroke;
          ctx.fillRect(left + 2, ry, w - 4, 2);
        }
        break;
      }
      case "insulator": {
        // Ribbed ceramic insulator
        const ribs = 4;
        const ribH = h / ribs;
        for (let i = 0; i < ribs; i++) {
          const inset = i % 2 === 0 ? 0 : 3;
          ctx.fillStyle = fill;
          ctx.fillRect(left + inset, top + i * ribH, w - inset * 2, ribH - 1);
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;
          ctx.strokeRect(left + inset, top + i * ribH, w - inset * 2, ribH - 1);
        }
        break;
      }
      case "bushing": {
        // Stepped brass bushing with center bore
        ctx.fillStyle = fill;
        ctx.fillRect(left, top + 6, w, h - 12);
        ctx.fillRect(left + 4, top, w - 8, h);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(left, top + 6, w, h - 12);
        ctx.fillStyle = "#0b0d12";
        ctx.fillRect(p.x - 4, top + 4, 8, h - 8);
        break;
      }
      case "flange": {
        // Wide vacuum flange with bolt heads
        ctx.fillStyle = fill;
        ctx.fillRect(left, top + 4, w, h - 8);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(left, top + 4, w, h - 8);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(left + 4, top, 8, 4);
        ctx.fillRect(left + w - 12, top, 8, 4);
        ctx.fillRect(left + 4, top + h - 4, 8, 4);
        ctx.fillRect(left + w - 12, top + h - 4, 8, 4);
        break;
      }
      case "spool": {
        // Filament spool with end-plates and wound wire
        ctx.fillStyle = "#92400e";
        ctx.fillRect(left + 4, top + 5, w - 8, h - 10);
        ctx.fillStyle = fill;
        ctx.fillRect(left, top, w, 5);
        ctx.fillRect(left, top + h - 5, w, 5);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(left, top, w, h);
        break;
      }
      case "quartz":
      default: {
        // Translucent quartz tube with inner glow
        ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
        ctx.fillRect(left, top, w, h);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(left, top, w, h);
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
        ctx.fillRect(left + 5, top + 4, 4, h - 8);
        break;
      }
    }
  }
}
