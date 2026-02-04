import { Boulder } from '../entities/Boulder.js';
import { Diamond } from '../entities/Diamond.js';
import { Laser } from '../entities/Laser.js';
import { Key, Door } from '../entities/KeyDoor.js';
import { Snake } from '../entities/Snake.js';
import { Chest } from '../entities/Chest.js';
import { Spider } from '../entities/Spider.js';
import { HeatBall } from '../entities/HeatBall.js';

export class TileMap {
    constructor(tileSize = 40) {
        this.tileSize = tileSize;
        this.width = 0;
        this.height = 0;
        this.layers = {
            floor: [],
            walls: [],
        };
        
        // Define tile types and their visual properties
        this.tiles = {
            0: { color: null, type: 'empty' },
            1: { color: '#1a1a2e', type: 'wall', glow: true },
            2: { color: '#16213e', type: 'floor' },
            3: { color: '#e94560', type: 'exit', glow: true },
            8: { color: '#a5f3fc', type: 'ice' }, // Ice
            12: { color: '#ef4444', type: 'lava', glow: true } // Lava
        };
    }

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return 1; // Out of bounds is wall
        // Prioritize walls layer, then floor
        if (this.layers.walls[y][x] === 1) return 1;
        return this.layers.floor[y][x];
    }

    isWall(x, y) {
        return this.getTile(x, y) === 1;
    }

    // Returns array of spawned entities
    loadLevel(levelData) {
        const rawMap = levelData.map;
        this.height = rawMap.length;
        this.width = rawMap[0].length;
        
        const entities = [];
        
        // Reset layers
        this.layers.floor = [];
        this.layers.walls = [];
        
        for (let y = 0; y < this.height; y++) {
            this.layers.floor[y] = [];
            this.layers.walls[y] = [];
            
            for (let x = 0; x < this.width; x++) {
                let cell = rawMap[y][x];
                
                // Parsing logic
                
                // 1 = Wall
                if (cell === 1) {
                    this.layers.walls[y][x] = 1;
                    this.layers.floor[y][x] = 2; 
                }
                // Special Floors: 8=Ice, 12=Lava
                else if (cell === 8 || cell === 12) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = cell; // Store actual ID
                } 
                // 4 = Boulder 
                else if (cell === 4) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2; 
                    entities.push(new Boulder(x, y, this.tileSize, this));
                }
                // 5 = Diamond 
                else if (cell === 5) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    entities.push(new Diamond(x, y, this.tileSize));
                }
                // 9 = Laser 
                else if (cell === 9) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    // Offset random start time
                    entities.push(new Laser(x, y, this.tileSize, Math.random() * 2));
                }
                // 6 = Key (New)
                else if (cell === 6) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    entities.push(new Key(x, y, this.tileSize));
                }
                // 7 = Door (New)
                else if (cell === 7) {
                    // Door is initially solid-ish, but our Entity logic handles collision.
                    // We set Wall to 0 so we can walk there IF logic allows.
                    // Actually, if we want it strictly solid, we rely on Entity collision check in Player.js
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    entities.push(new Door(x, y, this.tileSize));
                }
                // 10 = Snake (Horizontal) (New)
                else if (cell === 10) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    entities.push(new Snake(x, y, this.tileSize, this, 'horizontal'));
                }
                // 11 = Chest (New)
                else if (cell === 11) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    entities.push(new Chest(x, y, this.tileSize));
                }
                // 13 = Spider (Chasing) (New)
                else if (cell === 13) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2;
                    entities.push(new Spider(x, y, this.tileSize, this));
                }
                // 14 = Heat Ball (Bouncing) (New)
                else if (cell === 14) {
                    this.layers.walls[y][x] = 0;
                    this.layers.floor[y][x] = 2; // Or 12 (Lava) if flying over lava? Let's say floor.
                    entities.push(new HeatBall(x, y, this.tileSize, this));
                }
                // 0 = Floor
                else {
                    this.layers.walls[y][x] = 0; 
                    this.layers.floor[y][x] = 2; 
                }
            }
        }
        return entities;
    }

    render(ctx) {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const px = x * this.tileSize;
                const py = y * this.tileSize;
                
                // Draw Floor
                const floorType = this.layers.floor[y][x];
                if (floorType && this.tiles[floorType].color) {
                    ctx.fillStyle = this.tiles[floorType].color;
                    ctx.fillRect(px, py, this.tileSize, this.tileSize);
                }

                // Draw Walls
                const wallType = this.layers.walls[y][x];
                if (wallType && this.tiles[wallType].color) {
                    ctx.fillStyle = this.tiles[wallType].color;
                    
                    // 2026 Glow Effect
                    if (this.tiles[wallType].glow) {
                        ctx.shadowBlur = 15;
                        ctx.shadowColor = this.tiles[wallType].color;
                    } else {
                        ctx.shadowBlur = 0;
                    }
                    
                    // Draw slightly smaller to show grid separation (aesthetic choice)
                    ctx.fillRect(px + 1, py + 1, this.tileSize - 2, this.tileSize - 2);
                    
                    ctx.shadowBlur = 0; // Reset
                }
            }
        }
    }
    
    isWall(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return true; // Bounds check
        return this.layers.walls[y][x] !== 0;
    }
}
