export class State {
  constructor() {
    this.image = null;

    this.selection = {
      x: 0,
      y: 0,
      w: 64,
      h: 64
    };

    this.animations = [];
    this.captures = [];

    this.snapEnabled = true;
    this.grid = null;

    this.load();
  }

  setImage(img) {
    this.image = img;
  }

  fitImageToCanvas(canvas) {
    if (!this.image) return;

    const scaleX = canvas.width / this.image.width;
    const scaleY = canvas.height / this.image.height;
    this.initialScale = Math.min(scaleX, scaleY, 1);
  }

  applySnap() {
    if (!this.snapEnabled || !this.grid) return;

    const g = this.grid;
    const s = this.selection;

    s.x = Math.round((s.x - g.x) / g.w) * g.w + g.x;
    s.y = Math.round((s.y - g.y) / g.h) * g.h + g.y;
    s.w = Math.round(s.w / g.w) * g.w;
    s.h = Math.round(s.h / g.h) * g.h;
  }

  save() {
    localStorage.setItem("state", JSON.stringify({
      selection: this.selection,
      snapEnabled: this.snapEnabled,
      grid: this.grid
    }));
  }

  load() {
    const data = JSON.parse(localStorage.getItem("state"));
    if (!data) return;

    this.selection = data.selection;
    this.snapEnabled = data.snapEnabled;
    this.grid = data.grid;
  }

  addCapture() {
    if (!this.captures) this.captures = [];
    this.captures.push({ ...this.selection });
    this.updateAnimations(); // Doit être appelé
  }

  updateAnimations() {
    this.animations = this.captures.map(capture => ({ frames: [capture] }));
  }
}
