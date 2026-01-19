export class State {
  constructor() {
    this.image = null;

    this.selection = {
      x: 0,
      y: 0,
      w: 64,
      h: 64
    };

    this.captures = [];
    this.animations = [];
    this.snapEnabled = true;
    this.grid = null;

    this.load();
  }

  setImage(img) {
    this.image = img;
  }

  applySnap() {
    if (!this.snapEnabled || !this.grid) return;

    const g = this.grid;
    const s = this.selection;

    // Vérifier que les dimensions de la grille sont valides
    if (g.w <= 0 || g.h <= 0) return;

    s.x = Math.round((s.x - g.x) / g.w) * g.w + g.x;
    s.y = Math.round((s.y - g.y) / g.h) * g.h + g.y;
    
    // Ne pas forcer les dimensions si elles sont déjà définies
    if (s.w !== g.w) {
      s.w = Math.max(g.w, Math.round(s.w / g.w) * g.w);
    }
    if (s.h !== g.h) {
      s.h = Math.max(g.h, Math.round(s.h / g.h) * g.h);
    }
  }

  save() {
    localStorage.setItem("state", JSON.stringify({
      selection: this.selection,
      snapEnabled: this.snapEnabled,
      grid: this.grid,
      captures: this.captures
    }));
  }

  load() {
    const data = JSON.parse(localStorage.getItem("state"));
    if (!data) return;

    this.selection = data.selection || this.selection;
    this.snapEnabled = data.snapEnabled ?? true;
    this.grid = data.grid || null;
    this.captures = data.captures || [];
  }

  addCapture() {
    if (!this.captures) this.captures = [];
    this.captures.push({ ...this.selection });
    this.save();
  }
}