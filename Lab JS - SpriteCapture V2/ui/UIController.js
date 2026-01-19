import { ModalSpriteList } from "./ModalSpriteList.js";
import { Exporter } from "../utils/Exporter.js";

export class UIController {
    constructor(app, canvasView) {
        this.app = app;
        this.state = app.state;
        this.spriteManager = app.spriteManager;
        this.canvasView = canvasView;

        // Animation playback
        this.animationPlaying = false;
        this.currentFrame = 0;
        this.animationTimer = null;

        this.initFileLoader();
        this.bindUI();
        this.bindKeyboard();
    }

    initFileLoader() {
    const input = document.getElementById("fileInput");

    input.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;

        const img = new Image();
        img.onload = () => {
            this.app.canvasView.setImage(img);
            this.app.canvasView.centerImage();
            this.app.render();
        };

        img.src = URL.createObjectURL(file);
    };
    }


    bindUI() {
        // Boutons d'export
        document.getElementById('exportJSON').addEventListener('click', () => {
            const json = Exporter.json(this.spriteManager.animations);
            this.download('animations.json', json);
        });

        document.getElementById('exportCSV').addEventListener('click', () => {
            const csv = Exporter.csv(this.spriteManager.animations);
            this.download('animations.csv', csv);
        });

        document.getElementById('exportXML').addEventListener('click', () => {
            const xml = Exporter.xml(this.spriteManager.animations);
            this.download('animations.xml', xml);
        });


        // Bouton liste des sprites
        document.getElementById('spriteListBtn').addEventListener('click', () => {
            ModalSpriteList.show(this.spriteManager.animations);
        });

        // Zoom slider
        document.getElementById('zoomSlider').addEventListener('input', (e) => {
            const zoomValue = parseFloat(e.target.value);
            this.canvasView.setZoom(zoomValue);
            document.getElementById('zoomValue').textContent = `${Math.round(zoomValue * 100)}%`;
        });

        // Toggle snap
        document.getElementById('snapToggle')?.addEventListener('change', (e) => {
            this.state.snapEnabled = e.target.checked;
        });

        const animSelect = document.getElementById('animSelect');
        this.refreshAnimSelect();

        animSelect.addEventListener('change', (e) => {
            this.spriteManager.current = parseInt(e.target.value);
            this.app.render();
        });

        // Bouton nouvelle animation
        document.getElementById('newAnim').addEventListener('click', () => {
        const name = prompt('Nom de la nouvelle animation:', `Anim ${this.spriteManager.animations.length + 1}`);
        if (name) {
            this.spriteManager.animations.push({ name, frames: [] });
            this.spriteManager.current = this.spriteManager.animations.length - 1;
            this.refreshAnimSelect();
        }
        });

        // Bouton play animation
        document.getElementById('playAnim').addEventListener('click', () => {
            this.playAnimation();
        });

        // Bouton pause animation
        document.getElementById('pauseAnim').addEventListener('click', () => {
            this.pauseAnimation();
        });

        // Timeline slider
        const timeline = document.getElementById('timeline');
        timeline.addEventListener('input', (e) => {
            this.currentFrame = parseInt(e.target.value);
            this.updatePreviewFrame();
        });

        // FPS input
        document.getElementById('fps')?.addEventListener('change', () => {
            if (this.animationPlaying) {
                this.pauseAnimation();
                this.playAnimation();
            }
        });

        // Animation selector dans timeline
        const animSelectTimeline = document.getElementById('animSelectTimeline');
        if (animSelectTimeline) {
            animSelectTimeline.addEventListener('change', (e) => {
                this.pauseAnimation();
                this.spriteManager.current = parseInt(e.target.value);
                this.currentFrame = 0;
                const timeline = document.getElementById('timeline');
                const anim = this.spriteManager.animations[this.spriteManager.current];
                if (timeline && anim) {
                    timeline.max = Math.max(0, anim.frames.length - 1);
                    timeline.value = 0;
                }
                this.updatePreviewFrame();
                this.app.render();
            });
        }

        document.getElementById('helpBtn')?.addEventListener('click', () => {
            alert(`Raccourcis clavier:
            - Flèches : Déplacer la sélection
            - w/a/s/d : Redimensionner
            - g : Créer une grille
            - h : Guide horizontal
            - v : Guide vertical
            - c : Effacer guides et grille
            - Enter : Capturer le sprite`);
        });
    }


    refreshAnimSelect() {
        const select = document.getElementById("animSelect");
        const selectTimeline = document.getElementById("animSelectTimeline");
        
        const currentValue = this.spriteManager.current;
        
        // Mettre à jour le select principal
        select.innerHTML = "";
        this.spriteManager.animations.forEach((a,i)=>{
            const o = document.createElement("option");
            o.value = i;
            o.textContent = a.name;
            if (i === currentValue) o.selected = true;
            select.appendChild(o);
        });
        
        // Mettre à jour le select de la timeline
        if (selectTimeline) {
            selectTimeline.innerHTML = "";
            this.spriteManager.animations.forEach((a,i)=>{
                const o = document.createElement("option");
                o.value = i;
                o.textContent = a.name;
                if (i === currentValue) o.selected = true;
                selectTimeline.appendChild(o);
            });
        }
    }

    bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            
            // Ctrl+Z pour undo
            if (e.ctrlKey && e.key === 'z') {
                e.preventDefault();
                if (this.app.undoRedo) {
                    this.app.undoRedo.undo();
                } else {
                    console.error("undoRedo is not defined");
                }
                return;
            }

            // Vérifier si on a une sélection pour les autres touches
            const sel = this.state.selection;
            if (!sel) return;

            if (!this.canvasView) {
                console.error("CanvasView is not defined in UIController");
                return;
            }

            // Calculer le pas de déplacement
            let step = e.shiftKey ? 10 : 1;
            
            // Traiter d'abord les touches qui ne dépendent pas du mode grille
            switch (e.key) {
                // Guide vertical
                case "v":
                    e.preventDefault();
                    this.canvasView.guides.setVerticalGuide(sel.x);
                    this.app.render();
                    return;

                // Guide horizontal
                case "h":
                    e.preventDefault();
                    this.canvasView.guides.setHorizontalGuide(sel.y);
                    this.app.render();
                    return;

                // Grid
                case "g":
                    e.preventDefault();
                    this.canvasView.grid.setFromSprite(sel);
                    // Activer automatiquement le snap quand une grille est créée
                    this.state.snapEnabled = true;
                    const snapToggle = document.getElementById('snapToggle');
                    if (snapToggle) snapToggle.checked = true;
                    // Aligner immédiatement la sélection sur la grille créée
                    this.state.applySnap();
                    this.app.render();
                    return;

                // Clear guides + grid
                case "c":
                    e.preventDefault();
                    this.canvasView.guides.clearGuides();
                    this.canvasView.grid.clearGrid();
                    this.app.render();
                    return;

                // Capture
                case "Enter":
                    e.preventDefault();
                    this.app.capture();
                    return;
            }
            
            // Si le snap est activé et qu'une grille existe ET est visible, utiliser les incréments de la grille
            if (this.state.snapEnabled && this.state.grid && this.canvasView.grid.visible) {
                const gridStepX = this.state.grid.w;
                const gridStepY = this.state.grid.h;
                
                switch (e.key) {
                    case "ArrowUp":
                        e.preventDefault();
                        sel.y -= gridStepY;
                        this.app.render();
                        break;

                    case "ArrowDown":
                        e.preventDefault();
                        sel.y += gridStepY;
                        this.app.render();
                        break;

                    case "ArrowLeft":
                        e.preventDefault();
                        sel.x -= gridStepX;
                        this.app.render();
                        break;

                    case "ArrowRight":
                        e.preventDefault();
                        sel.x += gridStepX;
                        this.app.render();
                        break;

                    case "w":
                        e.preventDefault();
                        sel.h -= gridStepY;
                        this.app.render();
                        break;

                    case "s":
                        e.preventDefault();
                        sel.h += gridStepY;
                        this.app.render();
                        break;

                    case "a":
                        e.preventDefault();
                        sel.w -= gridStepX;
                        this.app.render();
                        break;

                    case "d":
                        e.preventDefault();
                        sel.w += gridStepX;
                        this.app.render();
                        break;
                }
                return;
            }

            // Mode normal (sans grille ou sans snap)
            switch (e.key) {
                case "ArrowUp":
                    e.preventDefault();
                    sel.y -= step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "ArrowDown":
                    e.preventDefault();
                    sel.y += step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "ArrowLeft":
                    e.preventDefault();
                    sel.x -= step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "ArrowRight":
                    e.preventDefault();
                    sel.x += step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "w":
                    e.preventDefault();
                    sel.h -= step;
                    this.app.render();
                    break;

                case "s":
                    e.preventDefault();
                    sel.h += step;
                    this.app.render();
                    break;

                case "a":
                    e.preventDefault();
                    sel.w -= step;
                    this.app.render();
                    break;

                case "d":
                    e.preventDefault();
                    sel.w += step;
                    this.app.render();
                    break;

                default:
                    return;
            }
        });
    }

    download(name, content) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([content]));
        a.download = name;
        a.click();
    }

    displayAnimation(index) {
        const animation = this.app.state.animations[index];
        if (animation) {
            console.log("Animation sélectionnée :", animation);
            // Logique pour afficher ou jouer l'animation
            this.canvasView.playAnimation(animation);
        }
    }

    playAnimation() {
        const anim = this.spriteManager.animations[this.spriteManager.current];
        if (!anim || !anim.frames || anim.frames.length === 0) {
            console.warn('Pas de frames à jouer');
            return;
        }

        this.animationPlaying = true;
        const fps = parseInt(document.getElementById('fps').value) || 6;
        const interval = 1000 / fps;

        // Mettre à jour le timeline max
        const timeline = document.getElementById('timeline');
        timeline.max = anim.frames.length - 1;

        this.animationTimer = setInterval(() => {
            this.currentFrame = (this.currentFrame + 1) % anim.frames.length;
            timeline.value = this.currentFrame;
            this.updatePreviewFrame();
        }, interval);
    }

    pauseAnimation() {
        this.animationPlaying = false;
        if (this.animationTimer) {
            clearInterval(this.animationTimer);
            this.animationTimer = null;
        }
    }

    updatePreviewFrame() {
        const anim = this.spriteManager.animations[this.spriteManager.current];
        if (!anim || !anim.frames || anim.frames.length === 0 || !this.state.image) return;

        const frame = anim.frames[this.currentFrame];
        if (!frame) return;

        // Dessiner le frame actuel dans le preview canvas
        const ctx = this.canvasView.previewCtx;
        const canvas = this.canvasView.previewCanvas;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculer l'échelle pour centrer le frame
        const scale = Math.min(
            canvas.width / frame.w,
            canvas.height / frame.h,
            1
        );
        const w = frame.w * scale;
        const h = frame.h * scale;
        const x = (canvas.width - w) / 2;
        const y = (canvas.height - h) / 2;

        ctx.drawImage(
            this.state.image,
            frame.x, frame.y, frame.w, frame.h,
            x, y, w, h
        );

        // Bordure et numéro
        ctx.strokeStyle = `hsl(${this.currentFrame * 40}, 100%, 50%)`;
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = `hsl(${this.currentFrame * 40}, 100%, 50%)`;
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(`Frame ${this.currentFrame + 1}/${anim.frames.length}`, 10, 30);
    }
}
