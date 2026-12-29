/**
 * Sorting mechanism: players carry measured components with the caliper jaws
 * and drop them into their matching destination bin.
 */
export class SortingSystem {
  /**
   * @param {number} width Logical canvas width
   * @param {number} height Logical canvas height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;

    this.bins = [
      { id: "PRECISION", label: "PRECISION (≤0.3mm)", x: 160, y: 425, w: 170, h: 42, color: "#ffd166" },
      { id: "STANDARD", label: "STANDARD (0.5mm)", x: 395, y: 425, w: 170, h: 42, color: "#38bdf8" },
      { id: "HEAVY", label: "HEAVY (≥0.6mm)", x: 630, y: 425, w: 170, h: 42, color: "#ff7b00" },
    ];

    this.carriedPart = null;
    this.sortedCount = 0;
    this.wrongSortCount = 0;
    this.feedback = null;
    this.feedbackTimer = 0;
  }

  /**
   * @param {number} dt
   * @param {import('./caliper.js').Caliper} caliper
   * @param {import('./parts.js').PartManager} partManager
   * @param {import('./budget.js').MoveBudgetSystem} [budget]
   */
  update(dt, caliper, partManager, budget) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }

    const jawCenterY = caliper.y + 32;

    if (caliper.isClamping) {
      if (!this.carriedPart) {
        // Pick up a measured part under the caliper jaws
        for (const part of partManager.parts) {
          if (!part.measured || part.carried) continue;
          const dx = Math.abs(caliper.x - part.x);
          const dy = Math.abs(jawCenterY - part.y);
          if (dx <= 22 && dy <= part.height / 2 + 16) {
            part.carried = true;
            this.carriedPart = part;
            break;
          }
        }
      }

      // Move carried part with the caliper jaws
      if (this.carriedPart) {
        this.carriedPart.x = caliper.x;
        this.carriedPart.y = jawCenterY;
      }
    } else if (this.carriedPart) {
      // Released clamp: check if dropped into a sorting bin
      const part = this.carriedPart;
      part.carried = false;
      this.carriedPart = null;

      const bin = this._findBinAt(part.x, part.y);
      if (bin) {
        if (bin.id === part.category) {
          this.sortedCount += 1;
          if (part.exactMatch && budget) {
            budget.refundMoves(2);
            this.feedback = {
              ok: true,
              text: `EXACT SORT: ${part.name} → ${bin.id} (+2 Moves)`,
            };
          } else {
            this.feedback = { ok: true, text: `SORTED: ${part.name} → ${bin.id}` };
          }
          partManager.parts = partManager.parts.filter((p) => p !== part);
        } else {
          this.wrongSortCount += 1;
          this.feedback = {
            ok: false,
            text: `WRONG BIN: ${part.name} belongs in ${part.category}`,
          };
        }
        this.feedbackTimer = 2.2;
      }
    }
  }

  _findBinAt(x, y) {
    for (const b of this.bins) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y - 24 && y <= b.y + b.h) {
        return b;
      }
    }
    return null;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.save();

    for (const b of this.bins) {
      const isHover =
        this.carriedPart &&
        this.carriedPart.x >= b.x &&
        this.carriedPart.x <= b.x + b.w &&
        this.carriedPart.y >= b.y - 24 &&
        this.carriedPart.y <= b.y + b.h;

      ctx.fillStyle = isHover ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(b.x, b.y, b.w, b.h);

      ctx.strokeStyle = b.color;
      ctx.lineWidth = isHover ? 2.5 : 1.5;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      ctx.fillStyle = b.color;
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
    }

    // Sorting score & feedback
    ctx.font = "13px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(
      `Sorted: ${this.sortedCount} | Wrong Bin: ${this.wrongSortCount}`,
      14,
      34
    );

    if (this.feedback && this.feedbackTimer > 0) {
      ctx.fillStyle = this.feedback.ok ? "#34d399" : "#f87171";
      ctx.fillText(this.feedback.text, 14, 54);
    }

    ctx.restore();
  }
}
