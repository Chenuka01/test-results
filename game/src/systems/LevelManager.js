import { LEVEL_20, LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5, LEVEL_6, LEVEL_7, LEVEL_8, LEVEL_9, LEVEL_10, LEVEL_11, LEVEL_12, LEVEL_13, LEVEL_14, LEVEL_15, LEVEL_16, LEVEL_17, LEVEL_18, LEVEL_19 } from '../assets/levels.js';

export class LevelManager {
    constructor(game) {
        this.game = game;
        this.currentLevelIdx = 0;
        
        this.levels = [];
        this.levels.push(LEVEL_1);
        this.levels.push(LEVEL_2);
        this.levels.push(LEVEL_3);
        this.levels.push(LEVEL_4);
        this.levels.push(LEVEL_5);
        this.levels.push(LEVEL_6);
        this.levels.push(LEVEL_7);
        this.levels.push(LEVEL_8);
        this.levels.push(LEVEL_9);
        this.levels.push(LEVEL_10);
        this.levels.push(LEVEL_11);
        this.levels.push(LEVEL_12);
        this.levels.push(LEVEL_13);
        this.levels.push(LEVEL_14);
        this.levels.push(LEVEL_15);
        this.levels.push(LEVEL_16);
        this.levels.push(LEVEL_17);
        this.levels.push(LEVEL_18);
        this.levels.push(LEVEL_19);
        this.levels.push(LEVEL_20);

        this.unlockedLevels = parseInt(localStorage.getItem('dr_unlocked')) || 1;
        this.playerName = localStorage.getItem('dr_username') || 'Player';
        this.currentAvatar = localStorage.getItem('dr_avatar') || 'explorer'; 
    }

    startLevel(levelIndex) {
        if (levelIndex >= this.levels.length) return;
        
        this.currentLevelIdx = levelIndex;
        // Unlock Avatar logic
        if (levelIndex >= 5 && this.unlockedLevels >= 6) this.unlockAvatar('ninja'); 
        if (levelIndex >= 10 && this.unlockedLevels >= 11) this.unlockAvatar('knight');
        
        // Auto-equip best avatar
        if (this.unlockedLevels >= 11) this.currentAvatar = 'knight';
        else if (this.unlockedLevels >= 6) this.currentAvatar = 'ninja';
        localStorage.setItem('dr_avatar', this.currentAvatar);
        
        const levelData = this.levels[levelIndex];
        
        // Reset Game State via Game instance
        this.game.score = 0;
        this.game.levelCompletePending = false; 
        this.game.inCutscene = false; // Reset cutscene
        this.game.victoryMode = false;
        
        // Load Map
        this.game.entities = this.game.tileMap.loadLevel(levelData);
        
        // Re-create Player with correct Avatar
        this.game.player = new this.game.PlayerClass(1, 1, 40, this.game.tileMap, this.currentAvatar);
        
        // Setup Callbacks directly here to be safe
        this.game.player.onCollect = (entity) => {
             // 1. Remove from Entities list (CRITICAL FIX)
             const idx = this.game.entities.indexOf(entity);
             if (idx > -1) {
                 this.game.entities.splice(idx, 1);
             }
             
             // 2. Score & SFX
             this.game.score += (entity.type === 'diamond' ? 50 : 100);
             if (this.game.particles) this.game.particles.emit(entity.x+20, entity.y+20, '#00f3ff', 20);
             
             // 3. UI Updates
             this.game.checkWinCondition();
             if(this.game.updateHUD) this.game.updateHUD();
        };
        
        // this.game.setupPlayerCallbacks(); // Remove potential crash if missing
        
        // Update UI
        if(this.game.updateHUD) this.game.updateHUD();
    }
    
    unlockAvatar(type) {
        // Just notification logic or save
        // console.log("Unlocked: " + type);
    }

    completeLevel() {
        console.log('Level Complete!');
        
        const nextIdx = this.currentLevelIdx + 1;
        if (nextIdx > this.unlockedLevels) {
            this.unlockedLevels = nextIdx;
            localStorage.setItem('dr_unlocked', this.unlockedLevels);
        }
        
        // Show Level Complete Screen first (even for final level)
        // Pass isFinal flag if nextIdx is out of bounds
        const isFinal = (nextIdx >= this.levels.length);
        this.game.showLevelComplete(nextIdx, isFinal);
    }

    setPlayerName(name) {
        this.playerName = name;
        localStorage.setItem('dr_username', name);
    }
}
