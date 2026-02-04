import { Entity } from './Entity.js';

export class Player extends Entity {
    constructor(x, y, tileSize, map, avatarType = 'explorer') {
        super(x, y, tileSize);
        this.map = map;
        this.avatarType = avatarType; // 'explorer', 'ninja', 'knight', 'rogue'
        
        // Style config
        this.colors = {
            explorer: '#00f3ff', // Cyan
            ninja: '#ff00ff',    // Magenta
            knight: '#ff4500',   // OrangeRed
            rogue: '#9370db'     // Purple
        };
        this.color = this.colors[this.avatarType] || '#00f3ff';
        
        this.inputDelay = 0;
        this.keys = 0;
        
        // Physics state
        this.isSliding = false;
        this.slideDir = { x: 0, y: 0 };
    }

    handleInput(input, dt, entityList) {
        // Continuous collision check (for when standing on items)
        this.checkOverlap(entityList);

        if (this.isMoving) return;

        // Check current tile for delayed effects (like starting a slide)
        const currentTile = this.map.getTile(this.gridX, this.gridY);
        
        // Ice Slide Logic
        // If on Ice (8) and NOT Ninja/Knight, forced slide
        if (currentTile === 8 && this.avatarType !== 'ninja' && this.avatarType !== 'knight') {
            if (!this.isSliding && (this.slideDir.x !== 0 || this.slideDir.y !== 0)) {
                this.isSliding = true;
            }
        } else {
            this.isSliding = false;
        }
        
        // Knight Ice Run (Speed Boost)
        if (this.avatarType === 'knight' && currentTile === 8) {
            this.moveSpeed = 0.1; // Faster on Ice
        } else {
            this.moveSpeed = 0.15; // Normal
        }

        if (this.isSliding) {
            // Force move in slide direction
            this.attemptMove(this.slideDir.x, this.slideDir.y, entityList);
            return;
        }

        // Normal Input
        if (this.inputDelay > 0) {
            this.inputDelay -= dt;
            if (this.isAttacking) { // Visual timer
                 this.attackTimer -= dt;
                 if (this.attackTimer <= 0) this.isAttacking = false;
            }
            return;
        }

        const dir = input.getDirection();
        
        // SWORD ATTACK (Stationary + Space) - Knight Only
        if (!dir && input.actions.action && this.avatarType === 'knight') {
             this.attemptAttack(entityList);
             this.inputDelay = 0.3;
             return;
        }

        if (dir) {
            // Jump Ability (Ninja OR Knight)
            if ((this.avatarType === 'ninja' || this.avatarType === 'knight') && input.actions.action) {
                this.attemptJump(dir.x, dir.y, entityList);
                this.inputDelay = 0.4; // Jump recovery
                return;
            }

            this.slideDir = dir; // Remember for sliding
            this.attemptMove(dir.x, dir.y, entityList);
        }
    }
    
    attemptAttack(entityList) {
        const tx = this.gridX + this.slideDir.x;
        const ty = this.gridY + this.slideDir.y;
        
        this.isAttacking = true;
        this.attackTimer = 0.2;
        
        // Effects
        if (window.game) {
             const px = this.x + this.tileSize / 2 + (this.slideDir.x * 30);
             const py = this.y + this.tileSize / 2 + (this.slideDir.y * 30);
             window.game.particles.emit(px, py, '#ffffff', 5);
        }
        
        const target = entityList.find(e => e.gridX === tx && e.gridY === ty);
        if (target && (target.type === 'enemy' || target.type === 'hazard')) {
             const idx = entityList.indexOf(target);
             if (idx > -1) {
                 entityList.splice(idx, 1);
                 if (window.game) {
                     window.game.particles.emit(target.x + 20, target.y + 20, '#ff0000', 30);
                     window.game.score += 100;
                     const scoreEl = document.getElementById('score-val');
                     if(scoreEl) scoreEl.innerText = window.game.score;
                 }
             }
        }
    }
    
    attemptJump(dx, dy, entityList) {
        // Jump over 1 tile (Total 2 tiles distance)
        const landX = this.gridX + (dx * 2);
        const landY = this.gridY + (dy * 2);
        
        // Cannot jump OOB
        if (landX < 0 || landY < 0 || landX >= this.map.width || landY >= this.map.height) return;
        
        // Check landing spot (Must be safe-ish)
        if (this.map.isWall(landX, landY)) return; // Cannot land on wall
        const entityAtLand = entityList.find(e => e.gridX === landX && e.gridY === landY);
        
        // Can land on empty, or collectable items. 
        // Cannot land on Boulders/Chests/Door (Blocked)
        // CAN land on Enemy/Hazard (Stomp Kill)
        
        let blocked = false;
        let killTarget = null;
        
        if (entityAtLand) {
            if (entityAtLand.type === 'boulder' || entityAtLand.type === 'chest' || entityAtLand.type === 'door') {
                blocked = true;
            } else if (entityAtLand.type === 'enemy' || entityAtLand.type === 'hazard') {
                // STOMP ATTACK
                blocked = false;
                killTarget = entityAtLand;
            }
        }
        
        if (!blocked) {
            // EXECUTE JUMP
            // Particle effect at take-off
            if (window.game && window.game.particles) {
                window.game.particles.emit(this.x + 20, this.y + 20, this.color, 10);
            }
            
            // Move
            this.moveTo(landX, landY);
            
            // Handle Stomp Kill
            if (killTarget) {
                 const idx = entityList.indexOf(killTarget);
                 if (idx > -1) {
                     entityList.splice(idx, 1); // Remove from game
                     // Visuals
                     if (window.game) {
                         window.game.particles.emit(this.x + 20, this.y + 20, '#ff0000', 30);
                         window.game.score += 50;
                         const scoreEl = document.getElementById('score-val');
                         if(scoreEl) scoreEl.innerText = window.game.score;
                     }
                 }
            }
            
            // Check landing for items (instant collect)
            this.checkOverlap(entityList);
            
            // Particle effect at landing
            setTimeout(() => {
                 if (window.game && window.game.particles) {
                    window.game.particles.emit(this.x + 20, this.y + 20, this.color, 10);
                }
            }, 200);
        }
    }
    
    checkOverlap(entityList) {
        if (!entityList) return;
        const items = entityList.filter(e => e.gridX === this.gridX && e.gridY === this.gridY);
        items.forEach(e => {
            if (e.type === 'diamond') {
                if (this.onCollect) this.onCollect(e);
            } else if (e.type === 'key') {
                this.keys++;
                if (this.onCollect) this.onCollect(e);
            }
        });
    }
    
    attemptMove(dx, dy, entityList) {
        const nextX = this.gridX + dx;
        const nextY = this.gridY + dy;

        // Wall Check
        if (this.map.isWall(nextX, nextY)) {
            this.isSliding = false; // Stop sliding on wall
            return;
        }
        
        // Entity Check
        const entityAtTarget = entityList.find(e => e.gridX === nextX && e.gridY === nextY);
        let blocked = false;
        
        if (entityAtTarget) {
            if (entityAtTarget.type === 'boulder') {
                const pushed = entityAtTarget.push(dx, dy, entityList);
                if (!pushed) {
                    blocked = true;
                    this.isSliding = false; // Stop sliding if blocked
                };
            } else if (entityAtTarget.type === 'diamond') {
                if (this.onCollect) this.onCollect(entityAtTarget);
                // Sliding continues through diamonds
            } else if (entityAtTarget.type === 'key') {
                this.keys++;
                if (this.onCollect) this.onCollect(entityAtTarget);
            } else if (entityAtTarget.type === 'door') {
                if (entityAtTarget.locked) {
                    if (this.keys > 0) {
                        this.keys--;
                        entityAtTarget.unlock();
                        this.isSliding = false; // Stop sliding at opened door to be safe
                        blocked = true; // Wait for open
                        if (this.onOpenDoor) this.onOpenDoor(entityAtTarget);
                    } else {
                        blocked = true;
                        this.isSliding = false;
                    }
                }
            } else if (entityAtTarget.type === 'chest') {
                 if (this.onChestOpen) this.onChestOpen(entityAtTarget);
                 blocked = true;
                 this.isSliding = false;
            } else if (entityAtTarget.type === 'hazard' || entityAtTarget.type === 'enemy') {
                // Ninja/Rogue logic could go here later
                const isLethal = entityAtTarget.active !== false; 
                if (isLethal) {
                   this.kill();
                }
                blocked = false; 
            } else {
                blocked = true;
                this.isSliding = false;
            }
        }

        if (!blocked) {
            // Check Landing Tile (Lava)
            const tileType = this.map.getTile(nextX, nextY);
            if (tileType === 12 && this.avatarType !== 'knight') {
                this.kill(); // Die instantly on Lava if not Knight
            }
            
            this.moveTo(nextX, nextY);
        }
    }
    
    kill() {
        console.log('Player died!');
        this.moveTo(1, 1);
        this.x = 1 * this.tileSize;
        this.y = 1 * this.tileSize;
        this.targetX = this.x;
        this.targetY = this.y;
        this.isSliding = false;
    }

    render(ctx) {
        const cx = this.x + this.tileSize / 2;
        const cy = this.y + this.tileSize / 2;
        
        ctx.save();
        
        // Shadow/Glow base
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        
        if (this.avatarType === 'ninja') {
            // --- CYBER NINJA ---
            // Hood - Dark Gradient
            const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 14);
            grad.addColorStop(0, '#2a0a2a');
            grad.addColorStop(1, '#1a051a');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, 13, 0, Math.PI * 2);
            ctx.fill();
            
            // Mask
            ctx.fillStyle = '#0a0a0a';
            ctx.fillRect(cx - 9, cy, 18, 10);
            
            // Glowing Eyes (Visor slit)
            ctx.shadowBlur = 5;
            ctx.fillStyle = '#ff00ff';
            ctx.fillRect(cx - 6, cy - 2, 4, 2);
            ctx.fillRect(cx + 2, cy - 2, 4, 2);
            
            // Scarf (Flowing)
            ctx.strokeStyle = '#ff00ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy + 8);
            ctx.quadraticCurveTo(cx - 15, cy + 12, cx - 18, cy + 6);
            ctx.stroke();

        } else if (this.avatarType === 'knight') {
            // --- MAGMA KNIGHT ---
            // Helmet - Metallic
            const grad = ctx.createLinearGradient(cx - 10, cy - 10, cx + 10, cy + 10);
            grad.addColorStop(0, '#555');
            grad.addColorStop(1, '#222');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, 14, 0, Math.PI * 2);
            ctx.fill();
            
            // Visor (V-shape)
            ctx.fillStyle = '#ff4500';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ff4500';
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy - 4);
            ctx.lineTo(cx + 8, cy - 4);
            ctx.lineTo(cx, cy + 6);
            ctx.fill();
            
            // Magma Veins
            ctx.strokeStyle = '#ff8800';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 14);
            ctx.lineTo(cx, cy - 5);
            ctx.stroke();

            // --- SWORD (Visual) ---
            ctx.save();
            // Position sword on the side
            let handX = cx + 8;
            let handY = cy + 2;
            
            ctx.translate(handX, handY);
            
            // Swing Animation
            let rotation = -Math.PI / 4; // Resting: Pointing diagonally up
            
            if (this.isAttacking) {
                // Swing arc based on timer
                // timer goes 0.2 -> 0. progress goes 0 -> 1.
                const progress = 1 - (this.attackTimer / 0.2); 
                // Swing from -45deg to +135deg
                rotation = -Math.PI/4 + (progress * Math.PI);
            }
            
            ctx.rotate(rotation);
            
            // Blade
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffaa00'; // Fiery sword
            ctx.beginPath();
            ctx.moveTo(-2, 0);
            ctx.lineTo(0, -22); // Long blade
            ctx.lineTo(2, 0);
            ctx.fill();
            
            // Crossguard
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(-6, -2, 12, 4);
            
            // Handle
            ctx.fillStyle = '#333';
            ctx.fillRect(-2, 2, 4, 6);
            
            ctx.restore();

            // Sword Slash (Energy Wave)
            if (this.isAttacking) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 4;
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ffffff';
                ctx.beginPath();
                // Simple thrust/slash visualization
                let dx = this.slideDir.x || 0;
                let dy = this.slideDir.y || 1; // Default down
                
                ctx.moveTo(cx + (dx * 10), cy + (dy * 10));
                ctx.lineTo(cx + (dx * 30), cy + (dy * 30));
                ctx.stroke();
            }

        } else {
            // --- CYBER EXPLORER ---
            // Skin
            ctx.fillStyle = '#ffdbac';
            ctx.beginPath();
            ctx.arc(cx, cy, 10, 0, Math.PI * 2);
            ctx.fill();
            
            // High-Tech Visor/Goggles
            ctx.fillStyle = '#111';
            ctx.fillRect(cx - 10, cy - 6, 20, 6);
            ctx.fillStyle = '#00f3ff';
            ctx.shadowBlur = 10;
            ctx.fillRect(cx - 8, cy - 5, 6, 4); // Left Lens
            ctx.fillRect(cx + 2, cy - 5, 6, 4); // Right Lens
            
            // Spiky Hair
            ctx.fillStyle = '#00f3ff';
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.moveTo(cx - 12, cy - 5);
            ctx.lineTo(cx - 8, cy - 18);
            ctx.lineTo(cx, cy - 8);
            ctx.lineTo(cx + 8, cy - 18);
            ctx.lineTo(cx + 12, cy - 5);
            ctx.fill();
            
            // Headphones/Gear
            ctx.fillStyle = '#333';
            ctx.fillRect(cx - 12, cy - 2, 4, 8);
            ctx.fillRect(cx + 8, cy - 2, 4, 8);
        }
        
        ctx.restore();
    }
}
