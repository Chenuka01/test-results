export class BackgroundSystem {
    constructor(game) {
        this.game = game;
        this.width = 0;
        this.height = 0;
        this.resize();
        this.time = 0;
        
        // Grid properties
        this.gridSize = 60;
        this.offset = 0;
        
        // Themes
        this.colors = {
            1: { grid: 'rgba(0, 243, 255, 0.05)', node: 'rgba(0, 243, 255, 0.2)', type: 'float' }, // Forest
            2: { grid: 'rgba(100, 200, 255, 0.05)', node: 'rgba(200, 220, 255, 0.2)', type: 'float' }, // Ice
            3: { grid: 'rgba(188, 19, 254, 0.15)', node: 'rgba(0, 243, 255, 0.8)', type: 'rain', shape: 'diamond' } // DIAMOND MENU
        };
        this.currentTheme = this.colors[3]; // Default to Menu Theme

        // Particles/Nodes
        this.nodes = [];
        for (let i = 0; i < 60; i++) {
            this.nodes.push(this.createNode());
        }
    }
    
    createNode() {
        const isMenu = this.currentTheme && this.currentTheme.type === 'rain';
        let type = 'circle';
        
        // Only spawn enemies in Menu Theme
        if (isMenu) {
            const r = Math.random();
            if (r < 0.6) type = 'diamond';
            else if (r < 0.8) type = 'snake';
            else type = 'spider';
        }
        
        return {
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 0.5, 
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 3 + 2,
            speed: Math.random() * 2 + 1, // Rain speed
            type: type,
            // Custom props
            phase: Math.random() * Math.PI * 2,
            color: Math.random() > 0.5 ? '#00f3ff' : '#bc13fe' // Alt colors
        };
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
    }

    setTheme(biomeId) {
        this.currentTheme = this.colors[biomeId] || this.colors[1];
        // Re-populate nodes to match theme types immediately
        this.nodes = [];
        for (let i = 0; i < 60; i++) {
            this.nodes.push(this.createNode());
        }
    }

    update(dt) {
        this.time += dt;
        // Scroll grid slowly
        this.offset = (this.offset + dt * 10) % this.gridSize;
        
        const isMenu = this.currentTheme.type === 'rain';
        
        // Update nodes
        this.nodes.forEach(node => {
            if (isMenu) {
                if (node.type === 'snake') {
                    // Snake: Move Right + Wavy Y
                    node.x += node.speed * 2;
                    node.y += Math.sin(node.x * 0.05 + node.phase) * 1; 
                } 
                else if (node.type === 'spider') {
                    // Spider: Drop straight down slowly
                    node.y += node.speed * 0.5;
                } 
                else {
                    // Diamond: Fast Rain
                    node.x += node.speed * 0.5; 
                    node.y += node.speed * 2;
                }
            } else {
                // Standard Floating (Game Levels)
                node.x += node.vx;
                node.y += node.vy;
            }
            
            // Texture Wrapping
            if (node.x < -50) node.x = this.width + 50;
            if (node.x > this.width + 50) {
                node.x = -50;
                node.y = Math.random() * this.height; // Reset Y for lateral movers
            }
            
            if (node.y < -50) node.y = this.height + 50;
            if (node.y > this.height + 50) {
                 node.y = -50;
                 node.x = Math.random() * this.width; // Reset X for droppers
            }
        });
    }

    render(ctx) {
        // Define isMenu at the top
        const isMenu = this.currentTheme.type === 'rain';
        
        // Draw Grid
        ctx.strokeStyle = this.currentTheme.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = this.offset; x < this.width; x += this.gridSize) {
            ctx.moveTo(x, 0); ctx.lineTo(x, this.height);
        }
        for (let y = this.offset; y < this.height; y += this.gridSize) {
            ctx.moveTo(0, y); ctx.lineTo(this.width, y);
        }
        ctx.stroke();
        
        // Draw Particles
        this.nodes.forEach(node => {
            ctx.fillStyle = this.currentTheme.node; // Default
            
            // --- SNAKE ---
            if (node.type === 'snake') {
                ctx.fillStyle = '#00ff00'; // Green snakes
                for(let i=0; i<5; i++) {
                    const trailX = node.x - i*8;
                    const trailY = node.y + Math.sin((node.x - i*8) * 0.05 + node.phase) * 5;
                    ctx.beginPath();
                    ctx.arc(trailX, trailY, node.size - (i*0.5), 0, Math.PI*2);
                    ctx.fill();
                }
            }
            // --- SPIDER ---
            else if (node.type === 'spider') {
                // Thread
                ctx.strokeStyle = 'rgba(255,255,255,0.1)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(node.x, 0);
                ctx.lineTo(node.x, node.y);
                ctx.stroke();
                
                // Body
                ctx.fillStyle = '#ff0000'; // Red Spider
                ctx.beginPath(); ctx.arc(node.x, node.y, node.size*1.5, 0, Math.PI*2); ctx.fill();
                
                // Legs
                ctx.strokeStyle = '#aa0000';
                ctx.beginPath();
                ctx.moveTo(node.x-5, node.y-2); ctx.lineTo(node.x-10, node.y-5);
                ctx.moveTo(node.x+5, node.y-2); ctx.lineTo(node.x+10, node.y-5);
                ctx.stroke();
            }
            // --- DIAMOND / DEFAULT ---
            else {
                ctx.fillStyle = isMenu ? node.color : this.currentTheme.node;
                const isDiamond = this.currentTheme.shape === 'diamond' || node.type === 'diamond';
                
                ctx.beginPath();
                if (isDiamond) {
                    const s = node.size * 2;
                    ctx.moveTo(node.x, node.y - s);
                    ctx.lineTo(node.x + s * 0.7, node.y);
                    ctx.lineTo(node.x, node.y + s);
                    ctx.lineTo(node.x - s * 0.7, node.y);
                } else {
                    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
                }
                ctx.fill();
            }
        });
    }
}
