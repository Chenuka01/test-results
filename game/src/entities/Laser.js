import { Entity } from './Entity.js';

export class Laser extends Entity {
    constructor(x, y, tileSize, delay = 0) {
        super(x, y, tileSize);
        this.type = 'hazard';
        this.color = '#ff0055'; 
        
        this.active = true;
        this.timer = delay;
        this.interval = 2.0; // Toggle every 2 seconds
    }

    update(dt) {
        this.timer += dt;
        if (this.timer > this.interval) {
            this.timer = 0;
            this.active = !this.active;
        }
    }

    render(ctx) {
        // Base
        ctx.fillStyle = '#330011';
        ctx.fillRect(this.x, this.y, this.tileSize, this.tileSize);
        
        if (this.active) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = this.color;
            ctx.fillStyle = this.color;
            
            // Beam
            const beamWidth = 6;
            ctx.fillRect(this.x + this.tileSize/2 - beamWidth/2, this.y, beamWidth, this.tileSize);
            
            // Pulsing core
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 100) * 0.5;
            ctx.fillRect(this.x + this.tileSize/2 - 2, this.y, 4, this.tileSize);
            ctx.globalAlpha = 1.0;
            
            ctx.shadowBlur = 0;
        } else {
             // Deactivated indicator
             ctx.fillStyle = '#550022';
             ctx.fillRect(this.x + this.tileSize/2 - 2, this.y + this.tileSize/2 - 2, 4, 4);
        }
    }
}
