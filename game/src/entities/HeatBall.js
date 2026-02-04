import { Entity } from './Entity.js';

export class HeatBall extends Entity {
    constructor(x, y, tileSize, map) {
        super(x, y, tileSize);
        this.map = map;
        this.type = 'hazard'; // Kills player
        this.color = '#ffaa00';
        
        // Diagonal movement
        this.dx = 1;
        this.dy = 1;
        
        this.moveTimer = 0;
        this.moveSpeed = 0.4; // Fast-ish
        
        // Random start direction
        if (Math.random() < 0.5) this.dx = -1;
        if (Math.random() < 0.5) this.dy = -1;
    }

    update(dt) {
        super.update(dt);
        if (this.isMoving) return;

        this.moveTimer += dt;
        if (this.moveTimer >= this.moveSpeed) {
            this.moveTimer = 0;
            this.move();
        }
    }

    move() {
        const nextX = this.gridX + this.dx;
        const nextY = this.gridY + this.dy;
        
        // Check bounce X
        if (this.map.isWall(nextX, this.gridY)) {
            this.dx *= -1;
        }
        // Check bounce Y
        if (this.map.isWall(this.gridX, nextY)) {
            this.dy *= -1;
        }
        
        // Now try move with current/new direction
        const targetX = this.gridX + this.dx;
        const targetY = this.gridY + this.dy;
        
        if (!this.map.isWall(targetX, targetY)) {
            this.moveTo(targetX, targetY);
        } else {
            // Stuck in corner? Reverse both
            this.dx *= -1;
            this.dy *= -1;
        }
    }

    render(ctx) {
        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;
        
        // Burning Glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff4500';
        
        // Core
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Outer Flame
        ctx.fillStyle = 'rgba(255, 69, 0, 0.6)';
        ctx.beginPath();
        const flicker = Math.random() * 2;
        ctx.arc(cx, cy, 12 + flicker, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
}
