export class Grid {
  constructor(state) {
    this.state = state;
    this.visible = false;
  }

  /**
   * Initialise la grille à partir d'un sprite (souvent le premier)
   */
  setFromSprite(sprite) {
    this.state.grid = {
      x: sprite.x,
      y: sprite.y,
      w: sprite.w,
      h: sprite.h
    };
    this.visible = true;
    this.state.save();
  }

  clearGrid() {
    this.state.grid = null;
    this.visible = false;
    this.state.save();
  }

  drawGrid(ctx) {
    const grid = this.state.grid;
    if (!this.visible || !grid || !this.state.image) return;

    const img = this.state.image;

    ctx.save();
    ctx.strokeStyle = "rgba(0, 200, 255, 0.35)";
    ctx.lineWidth = 1 / ctx.getTransform().a;

    // Verticales
    for (let x = grid.x; x <= img.width; x += grid.w) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, img.height);
      ctx.stroke();
    }

    // Horizontales
    for (let y = grid.y; y <= img.height; y += grid.h) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(img.width, y);
      ctx.stroke();
    }

    ctx.restore();
  }
}
