/**
 * AABB Collision Detection & Resolution System between
 * components, caliper jaws, sorting zones, and laboratory objects.
 */
export class CollisionSystem {
  constructor() {
    this.activeContacts = [];
  }

  /**
   * @param {{ x: number, y: number, w: number, h: number }} a
   * @param {{ x: number, y: number, w: number, h: number }} b
   * @returns {boolean}
   */
  static intersects(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  /**
   * @param {import('./caliper.js').Caliper} caliper
   * @param {import('./parts.js').PartManager} partManager
   * @param {import('./sorting.js').SortingSystem} sorting
   * @param {import('./environment.js').LabEnvironment} environment
   */
  update(caliper, partManager, sorting, environment) {
    this.activeContacts = [];

    const jawBoxes = this._getCaliperJawBoxes(caliper);

    // 1. Caliper vs. Laboratory floor & platforms
    for (const plat of environment.platforms) {
      if (plat.hazard) {
        // Prevent caliper jaws from clipping below the floor deck
        const jawBottom = caliper.y + 58;
        if (jawBottom > plat.y) {
          const overflow = jawBottom - plat.y;
          caliper.y -= overflow;
          caliper.targetY = Math.min(caliper.targetY, caliper.y);
          this.activeContacts.push({ type: "floor", box: plat });
        }
      }
    }

    // 2. Caliper Jaws vs. Components
    for (const part of partManager.parts) {
      const partBox = {
        x: part.x - part.widthPx / 2,
        y: part.y - part.height / 2,
        w: part.widthPx,
        h: part.height,
      };

      for (const jaw of jawBoxes) {
        if (CollisionSystem.intersects(jaw, partBox)) {
          this.activeContacts.push({ type: "jaw-part", box: partBox });
          break;
        }
      }

      // 3. Components vs. Sorting Zones
      for (const bin of sorting.bins) {
        if (CollisionSystem.intersects(partBox, bin)) {
          this.activeContacts.push({ type: "part-bin", box: bin });
        }
      }
    }
  }

  /**
   * @param {import('./caliper.js').Caliper} caliper
   */
  _getCaliperJawBoxes(caliper) {
    const halfGap = caliper.aperture / 2;
    const topY = caliper.y + 6;
    const jawH = 52;
    return [
      { x: caliper.x - halfGap - 16, y: topY, w: 16, h: jawH },
      { x: caliper.x + halfGap, y: topY, w: 16, h: jawH },
    ];
  }

  /**
   * Render subtle contact highlights for active collisions.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (this.activeContacts.length === 0) return;

    ctx.save();
    for (const c of this.activeContacts) {
      if (c.type === "jaw-part") {
        ctx.strokeStyle = "rgba(255, 209, 102, 0.75)";
        ctx.lineWidth = 2;
        ctx.strokeRect(c.box.x - 2, c.box.y - 2, c.box.w + 4, c.box.h + 4);
      }
    }
    ctx.restore();
  }
}
