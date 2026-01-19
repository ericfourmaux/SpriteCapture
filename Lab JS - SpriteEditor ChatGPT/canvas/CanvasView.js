import { Camera } from "./Camera.js";
import { Grid } from "./Grid.js";
import { Guides } from "./Guides.js";

export class CanvasView {
    constructor(state, spriteManager) {
      this.state = state;
      this.spriteManager = spriteManager;
      this.canvasView = document.getElementById("sheetCanvas");
      this.ctx = this.canvasView.getContext("2d");

      this.cam = {
        x: 0,
        y: 0,
        zoom: 1
      };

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

    // resize() {
      // Calcul pour éviter les barres de scroll (Header = 60px environ, Sidebar = 260px)
    //   this.canvasView.width = window.innerWidth - 280; 
    //   this.canvasView.height = window.innerHeight - 80;
      
    //   if (this.state.image) this.centerImage();
    // }

    // resize() {
    //   const rightWidth = 260;
    //   this.canvasView.width = window.innerWidth - rightWidth;
    //   this.canvasView.height = window.innerHeight - 80;

    //   this.state.fitImageToCanvas(this.canvasView);
    // }

    initMouse() {
      let dragging = false;
      let last = { x: 0, y: 0 };

      this.canvasView.addEventListener("mousedown", e => {
        // Coordonnées souris relatives au canvas
        const rect = this.canvasView.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Conversion en coordonnées réelles de l'image (1:1)
        const worldPos = this.camera.screenToWorld(mouseX, mouseY);

        // C'est 'worldPos' qu'il faut utiliser pour la sélection du sprite
        console.log("Coordonnée réelle sur l'image :", worldPos.x, worldPos.y);
        dragging = true;
        last = { x: e.clientX, y: e.clientY };
      });

      window.addEventListener("mouseup", () => dragging = false);

      window.addEventListener("mousemove", e => {
        if (!dragging) return;
        this.camera.x += e.clientX - last.x;
        this.camera.y += e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
      });

      this.canvasView.addEventListener("wheel", e => {
        e.preventDefault();
        // this.camera.zoom *= e.deltaY < 0 ? 1.1 : 0.9;
      }, { passive: false });
    }

    setImage(img) {
      this.image = img;
    }

    render() {
      const ctx = this.ctx;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,this.canvasView.width,this.canvasView.height);

      this.camera.apply(ctx);

      if (this.state.image) {
        ctx.drawImage(this.state.image, 0, 0);
      }

      this.grid.drawGrid(ctx);
      this.guides.drawGuide(ctx);
      this.spriteManager.draw(ctx);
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

    centerImage() {
      if (!this.image) return;

      const scaleX = this.canvasView.width / this.image.width;
      const scaleY = this.canvasView.height / this.image.height;

      this.cam.zoom = Math.min(scaleX, scaleY, 1);

      this.cam.x =
        (this.canvasView.width - this.image.width * this.cam.zoom) / 2;

      this.cam.y =
        (this.canvasView.height - this.image.height * this.cam.zoom) / 2;
    }

    updateScrollLimits() {
      const maxX = Math.max(
        0,
        this.image.width * this.cam.zoom - this.canvasView.width
      );

      const maxY = Math.max(
        0,
        this.image.height * this.cam.zoom - this.canvasView.height
      );

      scrollX.max = maxX;
      scrollY.max = maxY;
    }

    updateScrollLimits() {
      const maxX = Math.max(
        0,
        this.image.width * this.cam.zoom - this.canvasView.width
      );

      const maxY = Math.max(
        0,
        this.image.height * this.cam.zoom - this.canvasView.height
      );

      scrollX.max = maxX;
      scrollY.max = maxY;
    }

    

    // draw() {
    //   this.render();
    //   this.drawImage();
    //   this.drawGrid();
    //   this.drawGuides();
    //   this.drawCaptures();
    //   this.drawSelection();
    // }

    draw() {
      const ctx = this.ctx;

      if (!this.image) {
        ctx.clearRect(0, 0, this.canvasView.width, this.canvasView.height);
        return;
      }

      ctx.save();

      // Réinitialiser la transformation
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvasView.width, this.canvasView.height);

      // Appliquer la transformation de la caméra
      ctx.setTransform(
        this.cam.zoom, 0, 0, this.cam.zoom,
        this.cam.x, this.cam.y
      );

      // Dessiner l'image
      ctx.drawImage(this.image, 0, 0);

      // Dessiner la grille et les guides
      if (this.grid) {
        // this.grid.setFromSprite(this.spriteManager.sprites[0]);
        this.grid.clearGrid();
        this.grid.visible = true;
        this.grid.drawGrid(ctx);
      }
      if (this.guides) {
        this.guides.drawGuide(ctx);
      }

      // Dessiner les overlays
      // this.drawGrid?.();
      // this.drawGuides?.();
      this.drawCaptures?.();
      this.drawSelection?.();

      ctx.restore();
    }

    drawImage() {
      if (!this.image) return;

      this.ctx.drawImage(this.image, 0, 0);
    }

    setZoom(zoomValue) {
      this.cam.zoom = zoomValue;
      this.draw(); // Redessine le canvas pour appliquer le zoom
    }

    drawCaptures() {
      if (!this.state.captures || this.state.captures.length === 0) {
        return;
      }

      const ctx = this.ctx;
      ctx.strokeStyle = 'red'; // Couleur pour les captures
      ctx.lineWidth = 1;

      this.state.captures.forEach((capture, index) => {
        ctx.strokeRect(capture.x, capture.y, capture.w, capture.h);
        ctx.font = '12px sans-serif';
        ctx.fillStyle = 'red';
        ctx.fillText(index, capture.x + 5, capture.y + 15);
      });
    }

    drawSelection() {
      const sel = this.state.selection;
      if (!sel) return;

      this.ctx.save();

      this.ctx.strokeStyle = "#00ff00";
      this.ctx.lineWidth = 2 / this.cam.zoom;
      this.ctx.setLineDash([6 / this.cam.zoom]);

      this.ctx.strokeRect(sel.x, sel.y, sel.w, sel.h);

      // Croix centrale
      const cx = sel.x + sel.w / 2;
      const cy = sel.y + sel.h / 2;

      this.ctx.beginPath();
      this.ctx.moveTo(cx - 10, cy);
      this.ctx.lineTo(cx + 10, cy);
      this.ctx.moveTo(cx, cy - 10);
      this.ctx.lineTo(cx, cy + 10);
      this.ctx.stroke();

      this.ctx.restore();
    }

    playAnimation(animation) {
        // Logique pour jouer l'animation
        animation.frames.forEach(frame => {
            this.ctx.strokeStyle = 'red';
            this.ctx.strokeRect(frame.x, frame.y, frame.w, frame.h);
        });
    }
}
