import { ModalSpriteList } from "./ModalSpriteList.js";
import { Exporter } from "../utils/Exporter.js";

export class UIController {
    constructor(app, canvasView) {
        this.app = app;
        this.state = app.state;
        this.spriteManager = app.spriteManager;
        this.canvasView = canvasView;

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
        // Exemple de correction pour le zoom
        document.getElementById('zoomSlider').addEventListener('input', (e) => {
            const zoomValue = e.target.value;
            this.canvasView.setZoom(zoomValue);
            document.getElementById('zoomValue').textContent = `${Math.round(zoomValue * 100)}%`;
        });

        // Exemple de correction pour les guides
        // document.addEventListener('keydown', (e) => {
        //     if (e.key === 'h') {
                // if (this.canvasView.guides) {
                //     this.canvasView.guides.toggleHorizontal();
                // }
        //     }
        //     if (e.key === 'v') {
        //         if (this.canvasView.guides) {
        //             this.canvasView.guides.toggleVertical();
        //         }
        //     }
        // });

        document.getElementById('zoomSlider').addEventListener('input', (e) => {
            const zoomValue = parseFloat(e.target.value);
            this.canvasView.setZoom(zoomValue); // Appelle la méthode setZoom
            document.getElementById('zoomValue').textContent = `${Math.round(zoomValue * 100)}%`;
        });

        

        const animSelect = document.getElementById('animSelect');
        animSelect.innerHTML = '';

        this.app.state.animations.forEach((animation, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `Animation ${index + 1}`;
            animSelect.appendChild(option);
        });
        animSelect.addEventListener('change', (e) => {
            const selectedAnimIndex = e.target.value;
            this.displayAnimation(selectedAnimIndex);
        });

        /* ===================== KEYBOARD ===================== */
        window.addEventListener("keydown", (e) => {
            e.preventDefault();
            e.stopPropagation();

                if (!this.canvasView) {
                    console.error("CanvasView is not defined in UIController");
                    return;
                }

                const sel = this.state.selection;
                if (!sel) return;

                const step = e.shiftKey ? 10 : 1;

                switch (e.key) {

                case "ArrowUp":
                    sel.y -= step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "ArrowDown":
                    sel.y += step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "ArrowLeft":
                    sel.x -= step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "ArrowRight":
                    sel.x += step;
                    this.state.applySnap();
                    this.app.render();
                    break;

                case "w":
                    sel.h -= step;
                    break;

                case "s":
                    sel.h += step;
                    break;

                case "a":
                    sel.w -= step;
                    break;

                case "d":
                    sel.w += step;
                    break;

                // Guide vertical
                case "v":
                    this.canvasView.guides.setVerticalGuide(sel.x);
                    break;

                // Guide horizontal
                case "h":
                    this.canvasView.guides.setHorizontalGuide(sel.y);
                    break;

                // Grid
                case "g":
                    // this.canvasView.grid.setGrid(sel.x, sel.y, sel.w, sel.h);
                    this.canvasView.grid.drawGrid();
                    break;

                // Clear guides + grid
                case "c":
                    this.canvasView.guides.clearGuides();
                    this.canvasView.grid.clearGrid();
                    break;

                // Capture
                case "Enter":
                    this.app.capture();
                    break;

                default:
                    return;
                }

                // Snap magnétique
                if (this.state.snapEnabled) {
                    this.state.applySnap();
                }

                this.canvasView.draw();
            });
        }


    refreshAnimSelect() {
        const select = document.getElementById("animSelect");
        select.innerHTML = "";
        this.spriteManager.animations.forEach((a,i)=>{
        const o = document.createElement("option");
        o.value = i;
        o.textContent = a.name;
        select.appendChild(o);
        });
    }

    bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (this.app.state.addCapture) {
                    this.app.state.addCapture();
                } else {
                    console.error("addCapture is not a function");
                }
                this.canvasView.draw();
            }

            if (e.ctrlKey && e.key === 'z') {
                if (this.app.undoRedo) {
                    this.app.undoRedo.undo();
                } else {
                    console.error("undoRedo is not defined");
                }
            }
        });
    }

    download(name, content) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([content]));
        a.download = name;
        a.click();
    }

    loadImage() {
        const fileInput = document.getElementById('fileInput');

        fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
            // 1. Mettre à jour l'image dans le state
            this.app.state.setImage(img);
            // 2. Ajuster la vue (zoom/centrage)
            this.app.canvas.centerImage(); 
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
        });
    }
  
    bindScrollbars() {
        const scrollX = document.getElementById("scrollX");
        const scrollY = document.getElementById("scrollY");

        scrollX.oninput = () => {
            this.canvas.cam.x = -scrollX.value;
            this.canvas.draw();
        };

        scrollY.oninput = () => {
            this.canvas.cam.y = -scrollY.value;
            this.canvas.draw();
        };
    }

    displayAnimation(index) {
        const animation = this.app.state.animations[index];
        if (animation) {
            console.log("Animation sélectionnée :", animation);
            // Logique pour afficher ou jouer l'animation
            this.canvasView.playAnimation(animation);
        }
    }
}
