import { Entity } from './Entity.js';

export class Spider extends Entity {
    constructor(x, y, tileSize, map) {
        super(x, y, tileSize);
        this.map = map;
        this.type = 'enemy';
        this.color = '#800080'; // Purple
        
        this.moveTimer = 0;
        this.moveInterval = 0.5; // Seconds per move (Initial speed)
        this.aggroRange = 5;
    }

    update(dt, entityList) {
        super.update(dt);
        if (this.isMoving) return;

        this.moveTimer += dt;
        if (this.moveTimer >= this.moveInterval) {
            this.moveTimer = 0;
            this.think(entityList);
        }
    }

    think(entityList) {
        // Find Player
        const player = entityList.find(e => e.type === 'player' || e.constructor.name === 'Player') || (window.game ? window.game.player : null);
        
        if (!player) return;

        // Calculate Manhattan distance
        const dx = player.gridX - this.gridX;
        const dy = player.gridY - this.gridY;
        const dist = Math.abs(dx) + Math.abs(dy);

        if (dist <= this.aggroRange) {
            // Chase!
            // Simple pursuit: Try to reduce largest difference
            let moveX = 0;
            let moveY = 0;

            if (Math.abs(dx) > Math.abs(dy)) {
                moveX = Math.sign(dx);
            } else {
                moveY = Math.sign(dy);
            }

            // Try primary move
            if (this.canMove(moveX, moveY, entityList)) {
                this.moveTo(this.gridX + moveX, this.gridY + moveY);
            } else {
                // Try secondary move (if stuck)
                if (moveX !== 0) {
                    // Try Y instead
                    moveY = Math.sign(dy);
                    if (moveY !== 0 && this.canMove(0, moveY, entityList)) {
                        this.moveTo(this.gridX, this.gridY + moveY);
                    }
                } else {
                    // Try X instead
                    moveX = Math.sign(dx);
                    if (moveX !== 0 && this.canMove(moveX, 0, entityList)) {
                        this.moveTo(this.gridX + moveX, this.gridY);
                    }
                }
            }
        } else {
            // Idle wander? Or just sit and wait (Ambush)
            // Let's Patrol randomly for creepiness
            if (Math.random() < 0.3) {
                const dirs = [{x:0, y:-1}, {x:0, y:1}, {x:-1, y:0}, {x:1, y:0}];
                const dir = dirs[Math.floor(Math.random() * dirs.length)];
                if (this.canMove(dir.x, dir.y, entityList)) {
                    this.moveTo(this.gridX + dir.x, this.gridY + dir.y);
                }
            }
        }
    }

    canMove(dx, dy, entityList) {
        const nextX = this.gridX + dx;
        const nextY = this.gridY + dy;
        
        if (this.map.isWall(nextX, nextY)) return false;
        
        // Don't step on other enemies or obstacles (except Player)
        const target = entityList.find(e => e.gridX === nextX && e.gridY === nextY);
        if (target) {
            if (target.type === 'player' || target.constructor.name === 'Player') return true; // Kill!
            return false; // Blocked by something else
        }
        
        return true;
    }

    render(ctx) {
        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;

        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        // Body
        ctx.fillStyle = '#0f0f0f';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();

        // Eyes (Many)
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(cx - 4, cy - 4, 2, 2);
        ctx.fillRect(cx + 2, cy - 4, 2, 2);
        ctx.fillRect(cx - 6, cy - 1, 2, 2);
        ctx.fillRect(cx + 4, cy - 1, 2, 2);
        
        // Legs (Spindly)
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        // Left legs
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 15, cy - 10);
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 18, cy);
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 15, cy + 10);
        // Right legs
        ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + 15, cy - 10);
        ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + 18, cy);
        ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + 15, cy + 10);
        ctx.stroke();

        ctx.shadowBlur = 0;
    }
}
