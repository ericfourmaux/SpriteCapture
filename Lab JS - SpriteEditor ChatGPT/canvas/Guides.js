export class Guides {
  constructor(state) {
    this.state = state;
    this.visible = true;

    this.v = null; // guide vertical
    this.h = null; // guide horizontal
  }

  setVerticalGuide(x) {
    this.v = x;
  }

  setHorizontalGuide(y) {
    this.h = y;
  }

  clearGuides() {
    this.v = null;
    this.h = null;
  }

  drawGuide(ctx) {
    console.log("Guides.draw");
    if (!this.visible || !this.state.image) return;

    const img = this.state.image;

    // ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 0, 0.7)";
    ctx.lineWidth = 1 / ctx.getTransform().a;

    if (this.v !== null) {
      ctx.beginPath();
      ctx.moveTo(this.v, 0);
      ctx.lineTo(this.v, img.height);
      ctx.stroke();
    }

    if (this.h !== null) {
      ctx.beginPath();
      ctx.moveTo(0, this.h);
      ctx.lineTo(img.width, this.h);
      ctx.stroke();
    }

    // ctx.restore();
  }
}
