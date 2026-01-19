import { Camera } from "./Camera.js";
import { Grid } from "./Grid.js";
import { Guides } from "./Guides.js";

export class CanvasView {
    constructor(state, spriteManager) {
      this.state = state;
      this.spriteManager = spriteManager;
      this.canvasView = document.getElementById("sheetCanvas");
      this.ctx = this.canvasView.getContext("2d");

      this.previewCanvas = document.getElementById("previewCanvas");
      this.previewCtx = this.previewCanvas.getContext("2d");
      
      this.miniMapCanvas = document.getElementById("miniMap");
      this.miniMapCtx = this.miniMapCanvas.getContext("2d");

      this.camera = new Camera();
      this.grid = new Grid(state);
      this.guides = new Guides(state);

      this.draw = this.draw.bind(this);

      this.resize();
      window.addEventListener("resize", () => {
        this.resize();
        this.draw();
      });
      this.initMouse();
    }

    // Nouvelle méthode pour centrer et adapter l'image au chargement
    centerImage() {
      if (!this.state.image) return;
      
      const img = this.state.image;
      // On calcule le ratio pour que l'image tienne dans le canvas (avec une marge de 40px)
      const scaleX = (this.canvasView.width - 40) / img.width;
      const scaleY = (this.canvasView.height - 40) / img.height;
      
      // On prend le plus petit ratio pour que l'image soit entièrement visible
      // On limite à 1 pour ne pas agrandir (flouter) les petites images
      this.camera.zoom = Math.min(scaleX, scaleY, 1);
      
      // Centrage mathématique
      this.camera.x = (this.canvasView.width - img.width * this.camera.zoom) / 2;
      this.camera.y = (this.canvasView.height - img.height * this.camera.zoom) / 2;
    }

    initMouse() {
      let panning = false;
      let selecting = false;
      let last = { x: 0, y: 0 };

      this.canvasView.addEventListener("mousedown", e => {
        const rect = this.canvasView.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        if (e.button === 2) { // Clic droit - Pan
          e.preventDefault();
          panning = true;
          this.canvasView.style.cursor = 'grabbing';
          last = { x: e.clientX, y: e.clientY };
        } else if (e.button === 0) { // Clic gauche - Sélection
          selecting = true;
          // Conversion en coordonnées réelles de l'image (1:1)
          const worldPos = this.camera.screenToWorld(mouseX, mouseY);
          console.log("Coordonnée réelle sur l'image :", worldPos.x, worldPos.y);
          last = { x: e.clientX, y: e.clientY };
        }
      });

      // Désactiver le menu contextuel sur le canvas
      this.canvasView.addEventListener("contextmenu", e => {
        e.preventDefault();
        return false;
      });

      window.addEventListener("mouseup", () => {
        if (panning) {
          panning = false;
          this.canvasView.style.cursor = 'default';
        }
        selecting = false;
      });

      window.addEventListener("mousemove", e => {
        if (panning) {
          this.camera.x += e.clientX - last.x;
          this.camera.y += e.clientY - last.y;
          last = { x: e.clientX, y: e.clientY };
          this.draw();
        } else if (selecting) {
          // Logique de sélection si nécessaire
        }
      });

      // Curseur hover pour indiquer le pan disponible
      this.canvasView.addEventListener("mousemove", e => {
        if (!panning && !selecting) {
          this.canvasView.style.cursor = 'default';
        }
      });

      this.canvasView.addEventListener("wheel", e => {
        e.preventDefault();
        const rect = this.canvasView.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const oldZoom = this.camera.zoom;
        this.camera.zoom *= e.deltaY < 0 ? 1.1 : 0.9;
        
        // Zoom vers la position de la souris
        this.camera.x = mouseX - (mouseX - this.camera.x) * (this.camera.zoom / oldZoom);
        this.camera.y = mouseY - (mouseY - this.camera.y) * (this.camera.zoom / oldZoom);
        
        this.draw();
      }, { passive: false });
    }

    setImage(img) {
      this.state.image = img;
    }

    resize() {
      const headerHeight = 70;
      const sidebarWidth = 260;
      // On récupère la taille du parent (main) pour remplir l'espace
      const parent = this.canvasView.parentElement;
      const rightPanelWidth = 260; 

      this.canvasView.width = window.innerWidth - sidebarWidth;
      this.canvasView.height = window.innerHeight - headerHeight;

      // Si une image est chargée, on ajuste le zoom initial
      if (this.state.image) {
          this.centerImage();
      }
    }

    updateScrollLimits() {
      if (!this.state.image) return;

      const maxX = Math.max(
        0,
        this.state.image.width * this.camera.zoom - this.canvasView.width
      );

      const maxY = Math.max(
        0,
        this.state.image.height * this.camera.zoom - this.canvasView.height
      );

      const scrollX = document.getElementById('scrollX');
      const scrollY = document.getElementById('scrollY');
      
      if (scrollX) scrollX.max = maxX;
      if (scrollY) scrollY.max = maxY;
    }

    draw() {
      const ctx = this.ctx;

      // Réinitialiser la transformation
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvasView.width, this.canvasView.height);

      if (!this.state.image) return;

      // Appliquer la transformation de la caméra
      this.camera.apply(ctx);

      // Dessiner l'image
      ctx.drawImage(this.state.image, 0, 0);

      // Dessiner la grille et les guides
      this.grid.drawGrid(ctx);
      this.guides.drawGuide(ctx);

      // Dessiner les sprites capturés
      this.spriteManager.draw(ctx);

      // Dessiner la sélection active
      this.drawSelection();
      
      // Mettre à jour le preview et la minimap
      this.updatePreview();
      this.updateMiniMap();
    }

    setZoom(zoomValue) {
      this.camera.zoom = zoomValue;
      this.draw();
    }

    drawSelection() {
      const sel = this.state.selection;
      if (!sel) return;

      const ctx = this.ctx;
      const lineWidth = 2 / this.camera.zoom;
      const dashSize = 6 / this.camera.zoom;

      ctx.strokeStyle = "#00ff00";
      ctx.lineWidth = lineWidth;
      ctx.setLineDash([dashSize]);
      ctx.strokeRect(sel.x, sel.y, sel.w, sel.h);

      // Croix centrale
      const cx = sel.x + sel.w / 2;
      const cy = sel.y + sel.h / 2;
      const crossSize = 10 / this.camera.zoom;

      ctx.beginPath();
      ctx.moveTo(cx - crossSize, cy);
      ctx.lineTo(cx + crossSize, cy);
      ctx.moveTo(cx, cy - crossSize);
      ctx.lineTo(cx, cy + crossSize);
      ctx.stroke();
      
      ctx.setLineDash([]);
    }

    updatePreview() {
      const ctx = this.previewCtx;
      ctx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
      
      const anim = this.spriteManager.animations[this.spriteManager.current];
      if (!anim || !anim.frames || anim.frames.length === 0 || !this.state.image) return;

      // Dessiner tous les frames de l'animation en cours
      const frameCount = anim.frames.length;
      const cols = Math.ceil(Math.sqrt(frameCount));
      const rows = Math.ceil(frameCount / cols);
      const cellW = this.previewCanvas.width / cols;
      const cellH = this.previewCanvas.height / rows;

      anim.frames.forEach((frame, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const destX = col * cellW;
        const destY = row * cellH;

        // Calculer l'échelle pour que le frame tienne dans la cellule
        const scale = Math.min(cellW / frame.w, cellH / frame.h, 1);
        const w = frame.w * scale;
        const h = frame.h * scale;
        const x = destX + (cellW - w) / 2;
        const y = destY + (cellH - h) / 2;

        ctx.drawImage(
          this.state.image,
          frame.x, frame.y, frame.w, frame.h,
          x, y, w, h
        );

        // Bordure
        ctx.strokeStyle = `hsl(${index * 40}, 100%, 50%)`;
        ctx.lineWidth = 2;
        ctx.strokeRect(destX, destY, cellW, cellH);
        
        // Numéro du frame
        ctx.fillStyle = `hsl(${index * 40}, 100%, 50%)`;
        ctx.font = '12px sans-serif';
        ctx.fillText(index + 1, destX + 5, destY + 15);
      });
    }

    updateMiniMap() {
      const ctx = this.miniMapCtx;
      ctx.clearRect(0, 0, this.miniMapCanvas.width, this.miniMapCanvas.height);
      
      if (!this.state.image) return;

      const img = this.state.image;
      const scale = Math.min(
        this.miniMapCanvas.width / img.width,
        this.miniMapCanvas.height / img.height
      );

      const w = img.width * scale;
      const h = img.height * scale;
      const x = (this.miniMapCanvas.width - w) / 2;
      const y = (this.miniMapCanvas.height - h) / 2;

      // Dessiner l'image miniature
      ctx.drawImage(img, x, y, w, h);

      // Dessiner le rectangle de la vue actuelle
      const viewW = this.canvasView.width / this.camera.zoom * scale;
      const viewH = this.canvasView.height / this.camera.zoom * scale;
      const viewX = x - (this.camera.x / this.camera.zoom) * scale;
      const viewY = y - (this.camera.y / this.camera.zoom) * scale;

      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 2;
      ctx.strokeRect(viewX, viewY, viewW, viewH);
    }

    playAnimation(animation) {
        // Logique pour jouer l'animation
        animation.frames.forEach(frame => {
            this.ctx.strokeStyle = 'red';
            this.ctx.strokeRect(frame.x, frame.y, frame.w, frame.h);
        });
    }
}
