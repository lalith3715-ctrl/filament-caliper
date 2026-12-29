/**
 * Handles mouse and keyboard input in logical canvas coordinates.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {number} logicalWidth
   * @param {number} logicalHeight
   */
  constructor(canvas, logicalWidth, logicalHeight) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.keys = new Set();
    this.mouse = {
      x: logicalWidth / 2,
      y: logicalHeight / 2,
      isDown: false,
      hasMoved: false,
    };
    this.wheelDelta = 0;

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener("mousemove", (e) => {
      const pos = this._toLogicalCoords(e);
      this.mouse.x = pos.x;
      this.mouse.y = pos.y;
      this.mouse.hasMoved = true;
    });

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) {
        const pos = this._toLogicalCoords(e);
        this.mouse.x = pos.x;
        this.mouse.y = pos.y;
        this.mouse.isDown = true;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        this.mouse.isDown = false;
      }
    });

    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.wheelDelta += Math.sign(e.deltaY);
      },
      { passive: false }
    );
  }

  /**
   * @param {MouseEvent} e
   * @returns {{ x: number, y: number }}
   */
  _toLogicalCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.logicalWidth / rect.width;
    const scaleY = this.logicalHeight / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  /**
   * @param {string} code KeyboardEvent.code
   * @returns {boolean}
   */
  isKeyDown(code) {
    return this.keys.has(code);
  }

  /**
   * Consume accumulated mouse wheel delta for this frame.
   * @returns {number}
   */
  consumeWheelDelta() {
    const delta = this.wheelDelta;
    this.wheelDelta = 0;
    return delta;
  }
}
