import { Entity } from './Entity.js';

export class Key extends Entity {
    constructor(x, y, tileSize) {
        super(x, y, tileSize);
        this.type = 'key';
        this.color = '#ffd700'; // Gold
        this.floatOffset = Math.random() * Math.PI;
    }

    update(dt) {
        // Floating animation
        this.floatOffset += dt * 2;
        this.y = (this.gridY * this.tileSize) + Math.sin(this.floatOffset) * 5;
    }

    render(ctx) {
        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        // Key Shape
        ctx.beginPath();
        // Head
        ctx.arc(cx, cy - 5, 6, 0, Math.PI * 2); 
        // Shaft
        ctx.rect(cx - 2, cy, 4, 12);
        // Teeth
        ctx.rect(cx + 2, cy + 8, 4, 3);
        ctx.fill();
        
        // Hole in head
        ctx.fillStyle = '#050510';
        ctx.beginPath();
        ctx.arc(cx, cy - 5, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
}

export class Door extends Entity {
    constructor(x, y, tileSize) {
        super(x, y, tileSize);
        this.type = 'door';
        this.color = '#ffd700';
        this.locked = true;
        this.openProgress = 0;
    }

    unlock() {
        this.locked = false;
        // Animation trigger handled in update if needed
    }

    update(dt) {
        if (!this.locked && this.openProgress < 1) {
            this.openProgress += dt * 2;
            if (this.openProgress > 1) this.openProgress = 1;
        }
    }

    render(ctx) {
        // If fully open, maybe don't render or render as floor detail
        if (this.openProgress >= 1) return;

        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;
        
        const scale = 1 - this.openProgress;
        
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        // Door Frame
        ctx.fillStyle = '#b8860b'; // Dark Gold
        ctx.fillRect(-18, -18, 36, 36);
        
        // Inner Door
        ctx.fillStyle = this.color;
        ctx.fillRect(-14, -14, 28, 28);
        
        // Keyhole
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(0, -2, 4, 0, Math.PI * 2); // Top
        ctx.moveTo(0, 0);
        ctx.lineTo(-3, 8);
        ctx.lineTo(3, 8);
        ctx.fill();
        
        ctx.restore();
    }
}
