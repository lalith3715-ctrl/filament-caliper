export const PX_PER_MM = 4;

const PART_CATALOG = [
  { name: "Tungsten Core", widthMm: 12.0, height: 34, color: "#94a3b8", accent: "#ff8c1a" },
  { name: "Ceramic Insulator", widthMm: 18.5, height: 28, color: "#cbd5e1", accent: "#38bdf8" },
  { name: "Brass Bushing", widthMm: 9.5, height: 30, color: "#d97706", accent: "#ffd166" },
  { name: "Vacuum Flange", widthMm: 24.0, height: 36, color: "#64748b", accent: "#ff7b00" },
  { name: "Filament Spool", widthMm: 15.0, height: 32, color: "#475569", accent: "#ffb347" },
];

/**
 * Manages incoming laboratory parts to be measured by the vernier caliper.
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

    // Spawn initial part immediately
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
      part.x += part.vx * dt;
    }

    // Remove parts that have exited the right side
    this.parts = this.parts.filter((p) => p.x - p.widthPx / 2 < this.width + 60);
  }

  _spawnPart() {
    const spec = PART_CATALOG[Math.floor(Math.random() * PART_CATALOG.length)];
    const widthPx = spec.widthMm * PX_PER_MM;
    const laneY = 295 + Math.floor(Math.random() * 3) * 45;

    this.parts.push({
      name: spec.name,
      widthMm: spec.widthMm,
      widthPx,
      height: spec.height,
      color: spec.color,
      accent: spec.accent,
      x: -widthPx,
      y: laneY,
      vx: 42 + Math.random() * 18,
      measured: false,
    });
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const p of this.parts) {
      const left = p.x - p.widthPx / 2;
      const top = p.y - p.height / 2;

      ctx.save();
      ctx.fillStyle = p.measured ? "#1e3a2f" : p.color;
      ctx.fillRect(left, top, p.widthPx, p.height);

      ctx.strokeStyle = p.measured ? "#34d399" : p.accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(left, top, p.widthPx, p.height);

      // Centerline / end-cap detail
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fillRect(left + 3, top + 4, p.widthPx - 6, 4);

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
}
