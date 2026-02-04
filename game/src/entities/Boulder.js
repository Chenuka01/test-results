import { Entity } from './Entity.js';

export class Boulder extends Entity {
    constructor(x, y, tileSize, map) {
        super(x, y, tileSize);
        this.map = map;
        this.color = '#aa9988'; // Stone color
        this.isFalling = false;
        this.fallDelay = 0;
        this.type = 'boulder';
    }

    update(dt, entityList) {
        super.update(dt);
        
        if (this.isMoving) return;

        // Gravity Logic
        // Check tile below
        const belowY = this.gridY + 1;
        
        // Simple gravity: if falling, keep falling. If not, check if should fall.
        // We need to check if the spot below is empty (no wall, no other entity)
        
        if (!this.map.isWall(this.gridX, belowY)) {
            // Check for entities below
            const entityBelow = entityList.find(e => e.gridX === this.gridX && e.gridY === belowY && e !== this);
            
            if (!entityBelow) {
                // Free to fall
                this.fallDelay += dt;
                if (this.fallDelay > 0.15) { // Delay before falling starts
                    this.moveTo(this.gridX, belowY);
                    this.checkCollisionWithItems(entityList);
                    this.isFalling = true;
                    this.fallDelay = 0;
                    // Speed up fall
                    this.moveSpeed = 0.1; 
                }
            } else {
                // Landed on something
                if (this.isFalling) {
                    // Impact logic here (kill player, sound effect)
                    this.isFalling = false;
                    this.moveSpeed = 0.15; // Reset speed
                }
            }
        } else {
            // Landed on wall
             if (this.isFalling) {
                this.isFalling = false;
                this.moveSpeed = 0.15;
            }
        }
    }

    push(dx, dy, entityList) {
        if (this.isMoving || this.isFalling) return false;
        
        // Determine target cell
        const nextX = this.gridX + dx;
        const nextY = this.gridY + dy;
        
        // Can only push into empty space
        if (!this.map.isWall(nextX, nextY)) {
            const entityAtTarget = entityList.find(e => e.gridX === nextX && e.gridY === nextY);
            if (!entityAtTarget) {
                this.moveTo(nextX, nextY);
                this.checkCollisionWithItems(entityList);
                return true;
            } else if (entityAtTarget.type === 'diamond') {
                // Allow pushing into diamond (crush/collect it)
                this.moveTo(nextX, nextY);
                this.checkCollisionWithItems(entityList);
                return true;
            }
        }
        return false;
    }
    
    checkCollisionWithItems(entityList) {
        if (!entityList) return;
        const items = entityList.filter(e => e.gridX === this.gridX && e.gridY === this.gridY && e !== this);
        items.forEach(e => {
             if (e.type === 'diamond' || e.type === 'key') {
                 // Collect it via Player
                 if (window.game && window.game.player && window.game.player.onCollect) {
                     window.game.player.onCollect(e);
                 }
             }
        });
    }

    render(ctx) {
        // Draw Boulder
        ctx.fillStyle = this.color;
        
        // Round boulder shape
        const centerX = this.x + this.tileSize / 2;
        const centerY = this.y + this.tileSize / 2;
        const radius = this.tileSize / 2 - 2;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Shading for 3D look
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.arc(centerX + 3, centerY + 3, radius * 0.8, 0, Math.PI * 2);
        ctx.fill();
        
        // Highlight
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.arc(centerX - 5, centerY - 5, radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
    }
}
