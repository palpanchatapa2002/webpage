const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
// Increased density for a better effect
const particleCount = 180;
const connectionDistance = 100;
const mouseRange = 150;

let particleColorRGB = '0, 255, 189'; // Default Cyan


let mouse = {
    x: null,
    y: null
};

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

// Initial size
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        // Base/Target position could be used if we wanted them to return to a grid,
        // but for "floating" antipravity, we just want them to drift and return to drift.

        // Random velocity for floating
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;

        this.size = Math.random() * 2 + 0.5;
        this.size = Math.random() * 2 + 0.5;
        // Color handled dynamically in draw() based on theme

        this.alpha = Math.random() * 0.5 + 0.2;
    }

    update() {
        // Normal floating movement
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // Mouse Dispersal / Antigravity Interaction
        if (mouse.x != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouseRange) {
                // Calculate force direction (vector away from mouse)
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;

                // Stronger force closer to mouse
                const force = (mouseRange - distance) / mouseRange;

                // High repulsion multiplier for "Antigravity" fling
                const repulsionStrength = 8;

                const directionX = forceDirectionX * force * repulsionStrength;
                const directionY = forceDirectionY * force * repulsionStrength;

                // Apply force to position immediately (or velocity for smoother slide)
                // Modifying position directly feels snappier/more reactive like a force field
                this.x -= directionX;
                this.y -= directionY;
            }
        }

        this.draw();
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + particleColorRGB + ', ' + this.alpha + ')';
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();

        // Draw connections
        for (let j = i; j < particles.length; j++) {
            let dx = particles[i].x - particles[j].x;
            let dy = particles[i].y - particles[j].y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                ctx.beginPath();
                // Opacity based on distance
                let opacity = 1 - (distance / connectionDistance);
                ctx.strokeStyle = 'rgba(' + particleColorRGB + ', ' + (opacity * 0.15) + ')'; // Faint lines
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animate);
}

// Start
initParticles();
animate();

// Reset mouse position when leaving window so particles don't get stuck
window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

// Theme Switch Logic
const themeBtn = document.querySelector('.theme-toggle-btn');

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('bright-mode');
        const isBright = document.body.classList.contains('bright-mode');

        if (isBright) {
            particleColorRGB = '40, 40, 40'; // Dark grey for bright mode
        } else {
            particleColorRGB = '0, 255, 189'; // Default Cyan
        }
    });
}


