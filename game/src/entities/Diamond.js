import { Entity } from './Entity.js';

export class Diamond extends Entity {
    constructor(x, y, tileSize) {
        super(x, y, tileSize);
        this.type = 'diamond';
        this.color = '#aa00ff'; // Purple
        this.floatOffset = 0;
    }

    update(dt) {
        // Simple float animation
        this.floatOffset += dt * 3;
        this.y = (this.gridY * this.tileSize) + Math.sin(this.floatOffset) * 3;
    }

    render(ctx) {
        // Draw Diamond
        ctx.fillStyle = this.color;
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        const centerX = this.x + this.tileSize / 2;
        const centerY = this.y + this.tileSize / 2;
        const size = this.tileSize / 3;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY - size); // Top
        ctx.lineTo(centerX + size, centerY); // Right
        ctx.lineTo(centerX, centerY + size); // Bottom
        ctx.lineTo(centerX - size, centerY); // Left
        ctx.closePath();
        ctx.fill();
        
        // Shine
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - size);
        ctx.lineTo(centerX + size * 0.5, centerY - size * 0.5);
        ctx.lineTo(centerX, centerY);
        ctx.lineTo(centerX - size * 0.5, centerY - size * 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
    }
}
