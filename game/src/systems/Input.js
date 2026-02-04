export class Input {
    constructor() {
        this.keys = {};
        this.actions = {
            up: false,
            down: false,
            left: false,
            right: false,
            action: false
        };

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
    }

    onKeyDown(e) {
        this.keys[e.code] = true;
        this.updateActions();
    }

    onKeyUp(e) {
        this.keys[e.code] = false;
        this.updateActions();
    }

    updateActions() {
        this.actions.up = this.keys['ArrowUp'] || this.keys['KeyW'];
        this.actions.down = this.keys['ArrowDown'] || this.keys['KeyS'];
        this.actions.left = this.keys['ArrowLeft'] || this.keys['KeyA'];
        this.actions.right = this.keys['ArrowRight'] || this.keys['KeyD'];
        this.actions.action = this.keys['Space'] || this.keys['Enter'];
    }

    setAction(action, state) {
        if (this.actions.hasOwnProperty(action)) {
            this.actions[action] = state;
        }
    }

    // Helper to get direction vector
    getDirection() {
        if (this.actions.left) return { x: -1, y: 0 };
        if (this.actions.right) return { x: 1, y: 0 };
        if (this.actions.up) return { x: 0, y: -1 };
        if (this.actions.down) return { x: 0, y: 1 };
        return null;
    }
}
