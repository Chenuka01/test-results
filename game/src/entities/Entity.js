export class Entity {
    constructor(x, y, tileSize) {
        this.gridX = x; // Logical position
        this.gridY = y;
        this.tileSize = tileSize;
        
        // Visual position (pixels)
        this.x = x * tileSize;
        this.y = y * tileSize;
        
        this.targetX = this.x;
        this.targetY = this.y;
        
        this.isMoving = false;
        this.moveSpeed = 0.15; // Seconds per tile
        this.moveTimer = 0;
        
        this.type = 'entity';
    }

    update(dt) {
        if (this.isMoving) {
            this.moveTimer += dt;
            const t = Math.min(this.moveTimer / this.moveSpeed, 1);
            
            // Linear interpolation (can be eased later)
            this.x = this.lerp(this.startX, this.targetX, t);
            this.y = this.lerp(this.startY, this.targetY, t); // Fix: use startY
            
            if (t >= 1) {
                this.isMoving = false;
                this.x = this.targetX;
                this.y = this.targetY;
            }
        }
    }

    lerp(a, b, t) {
        return a + (b - a) * t;
    }

    moveTo(gridX, gridY) {
        if (this.isMoving) return false;
        
        this.startX = this.x;
        this.startY = this.y;
        
        this.gridX = gridX;
        this.gridY = gridY;
        
        this.targetX = gridX * this.tileSize;
        this.targetY = gridY * this.tileSize;
        
        this.isMoving = true;
        this.moveTimer = 0;
        
        return true;
    }
    
    // Abstract render method
    render(ctx) {}
}
