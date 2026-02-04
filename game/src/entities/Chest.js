import { Entity } from './Entity.js';

export class Chest extends Entity {
    constructor(x, y, tileSize) {
        super(x, y, tileSize);
        this.type = 'chest';
        this.color = '#8B4513';
        this.isOpen = false;
    }

    open() {
        if (this.isOpen) return null;
        this.isOpen = true;
        
        // Random reward
        const rand = Math.random();
        if (rand < 0.5) return 'diamond'; // 50%
        if (rand < 0.8) return 'key';     // 30%
        return 'point';                   // 20%
    }

    render(ctx) {
        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;
        
        ctx.fillStyle = this.color;
        
        if (this.isOpen) {
             // Open Chest
             ctx.fillRect(this.x + 5, this.y + 15, 30, 20); // Body
             ctx.fillStyle = '#654321'; // Darker inside
             ctx.fillRect(this.x + 7, this.y + 17, 26, 16);
             // Lid open
             ctx.fillStyle = '#A0522D';
             ctx.fillRect(this.x + 5, this.y + 5, 30, 10);
        } else {
             // Closed Chest
             ctx.fillRect(this.x + 5, this.y + 10, 30, 25);
             // Band
             ctx.fillStyle = '#ffd700'; // Gold band
             ctx.fillRect(this.x + 18, this.y + 10, 4, 25); 
        }
    }
}
