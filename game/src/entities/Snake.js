import { Entity } from './Entity.js';

export class Snake extends Entity {
    constructor(x, y, tileSize, map, pattern = 'horizontal') {
        super(x, y, tileSize);
        this.map = map;
        this.type = 'enemy'; // 'enemy' acts as hazard in Player collision
        this.color = '#00ff00';
        this.moveSpeed = 1.0; // Seconds between moves (slow patrol)
        this.pattern = pattern;
        this.direction = 1; // 1 or -1
        this.timer = 0;
        this.active = true; // Lethal
    }

    update(dt) {
        super.update(dt);
        if (this.isMoving) return;

        this.timer += dt;
        if (this.timer > 0.5) { // Move every 0.5s
            this.timer = 0;
            this.move();
        }
    }

    move() {
        let dx = 0; 
        let dy = 0;

        if (this.pattern === 'horizontal') {
            dx = this.direction;
        } else {
            dy = this.direction;
        }

        const nextX = this.gridX + dx;
        const nextY = this.gridY + dy;
        
        if (!this.map.isWall(nextX, nextY)) {
            this.moveTo(nextX, nextY);
        } else {
            // Hit wall, turn around
            this.direction *= -1;
        }
    }
    
    render(ctx) {
        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;
        
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00ff00';
        
        // Sinuous shape
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 4, 2, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy - 4, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Tongue
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 5);
        ctx.lineTo(cx, cy + 12);
        ctx.lineTo(cx - 3, cy + 15);
        ctx.moveTo(cx, cy + 12);
        ctx.lineTo(cx + 3, cy + 15);
        ctx.stroke();
        
        ctx.shadowBlur = 0;
    }
}
