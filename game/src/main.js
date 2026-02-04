import { GameLoop } from './systems/GameLoop.js';
import { TileMap } from './world/TileMap.js';
import { Input } from './systems/Input.js';
import { Player } from './entities/Player.js';
import { ParticleSystem } from './fx/ParticleSystem.js';
import { VirtualPad } from './ui/VirtualPad.js';
import { LevelManager } from './systems/LevelManager.js';
import { BackgroundSystem } from './fx/BackgroundSystem.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Expose for Player.js access
        window.game = this;
        
        this.resize();
        window.addEventListener('resize', () => {
            this.resize();
            if (this.background) this.background.resize();
        });

        this.input = new Input();
        this.pad = new VirtualPad(this.input);
        this.particles = new ParticleSystem();
        this.background = new BackgroundSystem(this);
        
        this.tileMap = new TileMap(40); // 40px tiles
        this.PlayerClass = Player;
        
        // --- System Init ---
        this.levelManager = new LevelManager(this);
        
        // Initial placeholder
        this.player = new Player(1, 1, 40, this.tileMap, 'explorer'); 
        this.entities = [];
        this.score = 0;

        this.setupPlayerCallbacks();

        // UI Binding
        this.bindUI();

        this.loop = new GameLoop(this.update.bind(this), this.render.bind(this));
        
        console.log('Diamond Rush 2026 Engine Initialized');
        // Loop starts, but we are in menu
        this.loop.start();
        
        // Debug Key: Shift+V to test Victory Cutscene immediately
        window.addEventListener('keydown', (e) => {
            if (e.key === 'V' && e.shiftKey) {
                this.showVictoryScreen();
            }
        });
    }
    
    setupPlayerCallbacks() {
        if (!this.player) return;
        
        // Player Callbacks
        this.player.onCollect = (entity) => {
            if (entity.type === 'diamond') {
                const index = this.entities.indexOf(entity);
                if (index > -1) {
                    this.entities.splice(index, 1);
                    this.score += 1;
                    const scoreEl = document.getElementById('score-val');
                    if (scoreEl) scoreEl.innerText = this.score;
                    
                    const cx = entity.x + 20;
                    const cy = entity.y + 20;
                    this.particles.emit(cx, cy, '#aa00ff', 15);
                    
                    // Win Logic handled by LevelManager or check here
                    this.checkWinCondition();
                }
            } else if (entity.type === 'key') {
                 const index = this.entities.indexOf(entity);
                 if (index > -1) {
                    this.entities.splice(index, 1);
                    const cx = entity.x + 20;
                    const cy = entity.y + 20;
                    this.particles.emit(cx, cy, '#ffd700', 15);
                 }
            }
        };
        
        this.player.onOpenDoor = (door) => {
             const cx = door.x + 20;
             const cy = door.y + 20;
             this.particles.emit(cx, cy, '#ffd700', 20); 
        };
        
        this.player.onChestOpen = (chest) => {
            const reward = chest.open();
            if (reward === 'diamond') {
                this.score += 5; // Bonus
                const cx = chest.x + 20;
                const cy = chest.y + 20;
                this.particles.emit(cx, cy, '#00f3ff', 30); // Blue sparks
                const scoreEl = document.getElementById('score-val');
                if (scoreEl) scoreEl.innerText = this.score;
            }
        };
    }
    
    checkWinCondition() {
        if (this.levelCompletePending) return;

        // Simple check: if no diamonds left
        if (this.entities.filter(e => e.type === 'diamond').length === 0) {
            this.levelCompletePending = true;
            
            // Delay for particles/animations to finish
            const delay = 1500;
            
            setTimeout(() => {
                this.levelManager.completeLevel();
            }, delay);
        }
    }

    bindUI() {
        const menu = document.getElementById('main-menu');
        const startBtn = document.getElementById('start-btn');
        const nameInput = document.getElementById('player-name-input');
        const levelGrid = document.getElementById('level-grid');
        
        // Pre-fill name
        if (this.levelManager.playerName) nameInput.value = this.levelManager.playerName;
        
        // Update Profile UI
        this.updateProfileUI();

        startBtn.addEventListener('click', () => {
            const name = nameInput.value || 'Agent';
            this.levelManager.setPlayerName(name);
            
            // Generate Level Grid
            startBtn.classList.add('hidden');
            levelGrid.classList.remove('hidden');
            this.renderLevelGrid();
        });
        
        // Next Level Button
        const nextBtn = document.getElementById('next-level-btn');
        if(nextBtn) {
            nextBtn.addEventListener('click', () => {
                 document.getElementById('win-screen').classList.add('hidden');
                 const nextLvl = this.levelManager.currentLevelIdx + 1;
                 this.levelManager.startLevel(nextLvl);
                 
                 // Update Background Theme?
                 const biome = nextLvl <= 5 ? 1 : 2;
                 this.background.setTheme(biome);
            });
        }
        
        // HUD Menu Button
        document.getElementById('menu-btn').addEventListener('click', () => {
            document.getElementById('hud').classList.add('hidden');
            document.getElementById('main-menu').classList.remove('hidden');
            startBtn.classList.remove('hidden');
            levelGrid.classList.add('hidden');
            this.updateProfileUI(); // Refresh in case unlock happened
        });
    }
    
    updateProfileUI() {
        const avatar = this.levelManager.currentAvatar;
        const nameEl = document.getElementById('avatar-name');
        const descEl = document.getElementById('avatar-desc');
        
        if (avatar === 'ninja') {
            nameEl.innerText = 'CLASS: CYBER NINJA';
            nameEl.style.color = '#ff00ff';
            nameEl.style.textShadow = '0 0 10px #ff00ff';
            descEl.innerText = 'PASSIVE: TRACTION | ACTIVE: JUMP (Space+Move)';
        } else if (avatar === 'knight') {
            nameEl.innerText = 'CLASS: MAGMA KNIGHT';
            nameEl.style.color = '#ff4500';
            nameEl.style.textShadow = '0 0 10px #ff4500';
            descEl.innerText = 'IMMUNE: ALL | ACT: SWORD(Idle) / JUMP(Move)';
        } else {
            nameEl.innerText = 'CLASS: EXPLORER';
            nameEl.style.color = '#00f3ff';
            nameEl.style.textShadow = '0 0 10px #00f3ff';
            descEl.innerText = 'Next Unlock: Level 5';
        }
    }
    
    updateHUD() {
        // Update Power Display in Game
        const avatar = this.levelManager.currentAvatar;
        const powerVal = document.getElementById('power-val');
        const levelVal = document.getElementById('level-val');
        const scoreVal = document.getElementById('score-val');
        
        levelVal.innerText = this.levelManager.currentLevelIdx + 1;
        scoreVal.innerText = this.score;

        if (avatar === 'ninja') {
            powerVal.innerText = "TRACTION";
            powerVal.className = "value neon-pink";
        } else if (avatar === 'knight') {
            powerVal.innerText = "IMMUNE: ALL | ACT: SWORD(Idle) / JUMP(Move)";
            powerVal.className = "value neon-orange";
        } else {
            powerVal.innerText = "NONE";
            powerVal.className = "value neon-blue";
        }
        
        // Add Gems Remaining to UI if not present
        let gemsEl = document.getElementById('gems-display');
        if (!gemsEl) {
            const container = document.getElementById('hud');
            const div = document.createElement('div');
            div.className = 'hud-item';
            div.id = 'gems-display';
            div.innerHTML = '<span class="label">GEMS</span><span id="gems-val" class="value" style="color:#00ff00">0</span>';
            container.appendChild(div);
        }
        
        // Update Gem Count
        const gems = this.entities.filter(e => e.type === 'diamond').length;
        const gemsVal = document.getElementById('gems-val');
        if (gemsVal) gemsVal.innerText = gems;
    }

    renderLevelGrid() {
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';
        
        for (let i = 0; i < this.levelManager.levels.length; i++) {
            const btn = document.createElement('div');
            btn.className = 'level-btn';
            btn.innerText = i + 1;
            
            // Check status
            if (i + 1 <= this.levelManager.unlockedLevels) {
                btn.classList.add('unlocked');
                btn.addEventListener('click', () => {
                    // Hide menu, show HUD
                    document.getElementById('main-menu').classList.add('hidden');
                    document.getElementById('hud').classList.remove('hidden');
                    
                    // Start the level
                    this.levelManager.startLevel(i);
                    
                    // Set Theme on Start
                    const biome = (i + 1) <= 5 ? 1 : 2;
                    this.background.setTheme(biome);
                });
            } else {
                btn.classList.add('locked');
            }
            grid.appendChild(btn);
        }
    }

    showLevelComplete(nextIdx, isFinal = false) {
         setTimeout(() => {
            document.getElementById('final-score').innerText = this.score;
            
            // Inject Detailed Checklist
            const winContent = document.querySelector('.win-content');
            let checklist = document.getElementById('win-checklist');
            if(!checklist) {
                checklist = document.createElement('div');
                checklist.id = 'win-checklist';
                checklist.style.cssText = 'color:#fff; margin:20px 0; text-align:left; font-family:"Rajdhani"; font-size: 1.2rem; background:rgba(0,0,0,0.3); padding:10px; border-radius:8px;';
                const btn = document.getElementById('next-level-btn');
                winContent.insertBefore(checklist, btn);
            }
            
            checklist.innerHTML = `
                <div style="color:#00f3ff; text-shadow:0 0 5px #00f3ff">✔ DIAMONDS SECURED: ALL</div>
                <div style="color:#ffd700; text-shadow:0 0 5px #ffd700">✔ KEYS COLLECTED: ALL</div>
                <div style="color:${isFinal ? '#ff00ff' : '#aaa'}; margin-top:5px;">${isFinal ? '★ CAMPAIGN COMPLETED ★' : '✔ SECTOR UNLOCKED'}</div>
            `;
            
            const btn = document.getElementById('next-level-btn');
            // Clone to clear old listeners
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            if (isFinal) {
                newBtn.innerText = "INITIATE VICTORY PROTOCOL";
                newBtn.style.background = "linear-gradient(45deg, #ff00ff, #00f3ff)";
                newBtn.style.border = "2px solid #fff";
                newBtn.onclick = () => {
                     this.showVictoryScreen();
                };
            } else {
                newBtn.innerText = "NEXT LEVEL";
                newBtn.style.background = "#00f3ff";
                newBtn.style.border = "none";
                newBtn.onclick = () => {
                     document.getElementById('win-screen').classList.add('hidden');
                     this.levelManager.startLevel(nextIdx);
                     // Theme update
                     const biome = (nextIdx + 1) <= 5 ? 1 : 2;
                     this.background.setTheme(biome);
                };
            }

            document.getElementById('win-screen').classList.remove('hidden');
        }, 500);
    }
    
    showVictoryScreen() {
         const victoryScreen = document.getElementById('victory-ceremony');
         const nameEl = document.getElementById('victory-name');
         const imgEl = document.getElementById('victory-img');
         
         if (nameEl) nameEl.innerText = "AGENT " + (this.levelManager.playerName || "UNKNOWN");
         if (imgEl) imgEl.style.display = 'none'; 
         
         document.getElementById('hud').classList.add('hidden');
         document.getElementById('win-screen').classList.add('hidden');
         victoryScreen.classList.remove('hidden');
         
         // Setup Real Video
         if (!this.victoryVideo) {
             this.victoryVideo = document.createElement('video');
             this.victoryVideo.src = 'src/Anime_Knight_Video_Generation.mp4';
             this.victoryVideo.loop = true; // Loop for ambient background
             this.victoryVideo.muted = false; // Enable audio from video
         }
         
         // Attempt to play
         this.victoryVideo.currentTime = 0;
         this.victoryVideo.play().catch(e => console.error("Video Play Error:", e));
         
         this.victoryMode = true;
         this.inCutscene = true; 
         this.cutsceneTimer = 0;
         
         // Play TTS over video (optional, but requested name greeting)
         this.playVictorySpeech();
    }

    playVictorySpeech() {
        // Voice Disabled by User Request
        if (window.speechSynthesis) window.speechSynthesis.cancel();
    }

    drawCutscene(ctx) {
        const w = this.width;
        const h = this.height;
        
        // Background (Black)
        ctx.fillStyle = '#000';
        ctx.fillRect(0,0,w,h);
        
        // Draw Video
        if (this.victoryVideo) {
            const vid = this.victoryVideo;
            
            // Aspect Ratio Fill Logic
            const vw = vid.videoWidth || 100;
            const vh = vid.videoHeight || 100;
            const screenRatio = w / h;
            const videoRatio = vw / vh;
            let dw, dh, dx, dy;
            
            if (screenRatio > videoRatio) {
                dw = w; dh = w / videoRatio; dx = 0; dy = (h - dh)/2;
            } else {
                dh = h; dw = h * videoRatio; dy = 0; dx = (w - dw)/2;
            }
            
            // Draw if ready
            if (vid.readyState >= 1) { // HAVE_METADATA
                 ctx.drawImage(vid, dx, dy, dw, dh);
            } else {
                 ctx.fillStyle = '#fff';
                 ctx.textAlign = 'center';
                 ctx.font = '20px monospace';
                 ctx.fillText("LOADING VIDEO...", w/2, h/2);
            }
        }

        // STATS OVERLAY
        ctx.save();
        ctx.fillStyle = '#00f3ff';
        ctx.font = '20px "Orbitron", sans-serif'; 
        ctx.textAlign = 'left';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00f3ff';
        ctx.fillText("MISSION STATUS: SUCCESS", 40, 60);
        
        ctx.font = '18px "Rajdhani", sans-serif';
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 0;
        ctx.fillText("DIAMONDS: 100% SECURED", 40, 90);
        ctx.fillText("KEYS: 100% RETRIEVED", 40, 115);
    }
    
    drawMenuHeroes(ctx) {
        const h = this.height;
        const w = this.width;
        const time = Date.now() / 1000;
        
        // --- NINJA (Left) ---
        ctx.save();
        ctx.translate(w * 0.15, h * 0.55); 
        const scaleN = Math.min(w, h) / 600;
        ctx.scale(scaleN, scaleN); 
        
        // Float
        ctx.translate(0, Math.sin(time * 2) * 10);
        
        // Aura
        ctx.shadowBlur = 20; ctx.shadowColor = '#00f3ff';
        // Body
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.ellipse(0, 50, 40, 60, 0, 0, Math.PI*2); ctx.fill();
        // Scarf (Flowing)
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 8;
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(0, -10); 
        ctx.quadraticCurveTo(50, -20, 80 + Math.cos(time*4)*10, 0 + Math.sin(time*3)*10);
        ctx.stroke();
        // Head
        ctx.fillStyle = '#222'; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI*2); ctx.fill();
        // Eye (Visor)
        ctx.fillStyle = '#00f3ff';
        ctx.shadowBlur = 15; ctx.shadowColor = '#00f3ff';
        ctx.beginPath(); ctx.rect(5, -5, 15, 4); ctx.fill();
        ctx.restore();
        
        // --- KNIGHT (Right) ---
        ctx.save();
        ctx.translate(w * 0.85, h * 0.55);
        const scaleK = Math.min(w, h) / 550;
        ctx.scale(-scaleK, scaleK); // Flip to face left (center)
        
        // Float
        ctx.translate(0, Math.cos(time * 1.5) * 8);
        
        // Aura
        ctx.shadowBlur = 20; ctx.shadowColor = '#ff4500';
        // Body
        ctx.fillStyle = '#220000';
        ctx.beginPath(); ctx.ellipse(0, 50, 45, 65, 0, 0, Math.PI*2); ctx.fill();
        // Armor Gold
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-30, 20); ctx.lineTo(30, 20); ctx.stroke();
        // Head
        ctx.fillStyle = '#333'; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI*2); ctx.fill();
        // Visor
        ctx.strokeStyle = '#ff4500';
        ctx.lineWidth = 4; ctx.shadowBlur = 15; ctx.shadowColor = '#ff4500';
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(25, 0); ctx.stroke(); 
        ctx.restore();
    }

    resize() {
        // High DPI Canvas Setup
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;
        
        this.ctx.scale(dpr, dpr);
        
        this.width = rect.width;
        this.height = rect.height;
    }

    update(dt) {
        if (this.inCutscene) this.cutsceneTimer += dt;

        // Victory Fireworks
        if (this.victoryMode) {
            if (Math.random() < 0.1) { 
                const x = Math.random() * this.width;
                const y = Math.random() * this.height * 0.8;
                const color = ['#00f3ff', '#bc13fe', '#ff00ff', '#ffd700'][Math.floor(Math.random()*4)];
                this.particles.emit(x, y, color, 30);
            }
        }

        // Always update background even in menu
        this.background.update(dt);
        this.particles.update(dt); // Particles too (menu logic?)

        // Pause update if in menu
        const menu = document.getElementById('main-menu');
        if (menu && !menu.classList.contains('hidden')) return;
        
        const winScreen = document.getElementById('win-screen');
        if (winScreen && !winScreen.classList.contains('hidden')) return;

        // Handle Player Input
        if (this.player) {
            this.player.handleInput(this.input, dt, this.entities);
            this.player.update(dt);
        }
        
        // Update all entities
        this.entities.forEach(entity => entity.update(dt, this.entities));
        
        // Check win and update UI
        this.checkWinCondition();
        
        // Optimize: Only update text if changed? 
        // For now, let's just update the Gems counter in checkWinCondition or here if we want to be lazy.
        // Actually, let's only update on specific events if possible.
        // But for safety against desync, let's do it every 10 frames?
        // Or just let verify the win condition works.
    }

    render(dt) {
        // Clear screen
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        const menu = document.getElementById('main-menu');
        const inMenu = menu && !menu.classList.contains('hidden');
        
        // CUTSCENE MODE
        if (this.inCutscene) {
            this.drawCutscene(this.ctx);
            if (this.victoryMode) this.particles.render(this.ctx); // Fireworks on top
            return;
        }
        
        // BACKGROUND
        this.background.render(this.ctx);
        
        // MENU MODE
        if (inMenu) {
            // Removed hero animations per user request
            // this.drawMenuHeroes(this.ctx);
            return;
        }
        
        // GAME MODE        
        // Background fill
        this.ctx.fillStyle = '#050510';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Live Background
        this.background.render(this.ctx);
        
        // Map Transform: Center the map in the canvas
        // We will also use this transform for drawing entities
        this.ctx.save();
        
        const mapWidthPx = this.tileMap.width * this.tileMap.tileSize;
        const mapHeightPx = this.tileMap.height * this.tileMap.tileSize;
        
        const offsetX = Math.floor((this.width - mapWidthPx) / 2);
        const offsetY = Math.floor((this.height - mapHeightPx) / 2);
        
        this.ctx.translate(offsetX, offsetY);
        
        // Draw the map
        this.tileMap.render(this.ctx);
        
        // Draw Entities
        this.entities.sort((a, b) => a.y - b.y);
        this.entities.forEach(entity => entity.render(this.ctx));
        
        // Draw Player (usually on top unless sorted)
        if (this.player) this.player.render(this.ctx);
        
        // Draw Particles (on top of everything)
        this.particles.render(this.ctx);
        
        this.ctx.restore();
    }
}


// Start game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
