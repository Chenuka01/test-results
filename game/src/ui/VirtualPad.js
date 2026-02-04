export class VirtualPad {
    constructor(inputSystem) {
        this.input = inputSystem;
        this.container = document.getElementById('mobile-controls');
        
        // Only show on touch devices (simple check)
        const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (!isTouch) return;
        
        this.container.classList.remove('hidden');
        this.createControls();
    }

    createControls() {
        this.container.innerHTML = `
            <div class="dpad-area">
                <button class="dbtn up" data-key="up">▲</button>
                <button class="dbtn left" data-key="left">◀</button>
                <button class="dbtn right" data-key="right">▶</button>
                <button class="dbtn down" data-key="down">▼</button>
            </div>
            <div class="action-area">
                 <button class="dbtn action" data-key="action">⭘</button>
            </div>
        `;

        // Style injection for 2026 controls
        const style = document.createElement('style');
        style.textContent = `
            .dpad-area {
                position: absolute;
                bottom: 20px;
                left: 20px;
                width: 150px;
                height: 150px;
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                grid-template-rows: 1fr 1fr 1fr;
                pointer-events: auto; /* Ensure buttons catch clicks */
            }
            .dbtn {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                backdrop-filter: blur(5px);
                color: rgba(255, 255, 255, 0.8);
                border-radius: 50%;
                font-size: 24px;
                touch-action: manipulation;
                outline: none;
                user-select: none;
            }
            .dbtn:active {
                background: rgba(0, 243, 255, 0.4);
                transform: scale(0.95);
            }
            .up { grid-column: 2; grid-row: 1; }
            .left { grid-column: 1; grid-row: 2; }
            .right { grid-column: 3; grid-row: 2; }
            .down { grid-column: 2; grid-row: 3; }
            
            .action-area {
                position: absolute;
                bottom: 40px;
                right: 40px;
                pointer-events: auto;
            }
            .action {
                width: 80px;
                height: 80px;
                border: 2px solid rgba(188, 19, 254, 0.5);
            }
        `;
        document.head.appendChild(style);

        // Bind Events
        const buttons = this.container.querySelectorAll('.dbtn');
        buttons.forEach(btn => {
            const key = btn.dataset.key;
            
            const start = (e) => {
                e.preventDefault();
                this.input.setAction(key, true);
                if (navigator.vibrate) navigator.vibrate(10); // Haptic
                btn.style.background = 'rgba(0, 243, 255, 0.4)';
            };
            
            const end = (e) => {
                e.preventDefault();
                this.input.setAction(key, false);
                btn.style.background = 'rgba(255, 255, 255, 0.1)';
            };

            btn.addEventListener('touchstart', start, { passive: false });
            btn.addEventListener('touchend', end, { passive: false });
            
            // Mouse fallbacks for testing on desktop
            btn.addEventListener('mousedown', start);
            btn.addEventListener('mouseup', end);
            btn.addEventListener('mouseleave', end);
        });
    }
}
