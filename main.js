const canvas = document.getElementById('hero-lightpass');
const context = canvas.getContext('2d');
const frameCount = 240;
const currentFrame = index => (
    `ezgif-6faf86faca56b039-jpg/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

// Constants for sizing
const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;

// Set canvas dimensions
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const images = [];
let loadedImages = 0;
const obj = { frame: 0 };
let currentDrawnFrame = -1;

// Sections logic
const phases = [
    document.getElementById('overview'),
    document.getElementById('productivity'),
    document.getElementById('m4max'),
    document.getElementById('display'),
    document.getElementById('specs')
];

// Accessibility state
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const announcer = document.getElementById('sr-announcer');
let lastAnnouncedIndex = -1;
const ariaDescriptions = [
    "A space black MacBook Pro appears in darkness.",
    "The bottom drops away, revealing an advanced dual-fan cooling system.",
    "The logic board zooms intimately close, highlighting the M4 Max chip.",
    "The display separates into its XDR layer components.",
    "The parts magnetically reassemble into an open workstation pose."
];

// Preload Images
function preloadImages() {
    if (prefersReducedMotion) {
        // Safe fallback: instantly show content, don't load images
        document.getElementById('loading').classList.add('loaded');
        phases.forEach(p => { if (p) { p.classList.add('active'); p.classList.remove('inactive'); } });
        return;
    }
    
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        img.onload = () => {
            loadedImages++;
            if (loadedImages === frameCount) {
                document.getElementById('loading').classList.add('loaded');
                init();
            }
        };
        images.push(img);
    }
}

function init() {
    // Initial draw
    updateImage(0);
    window.addEventListener('scroll', handleScroll);
    updateContent(0);
}

function drawImageProp(ctx, img) {
    // Keep aspect ratio and fill the canvas like object-fit: cover
    const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
    const x = (canvas.width / 2) - (img.width / 2) * scale;
    const y = (canvas.height / 2) - (img.height / 2) * scale;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Dark background #050505 to bridge edges
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
}

function updateImage(index) {
    if (index === currentDrawnFrame || !images[index]) return;
    drawImageProp(context, images[index]);
    currentDrawnFrame = index;
}

// Spring physics variables
let targetScrollIndex = 0;
let currentScrollIndex = 0;
const damping = 0.08;

function updateCanvasFrame() {
    // Lerp to smooth out
    currentScrollIndex += (targetScrollIndex - currentScrollIndex) * damping;
    
    // Determine the exact frame
    const frameToDraw = Math.min(frameCount - 1, Math.floor(currentScrollIndex));
    updateImage(frameToDraw);
    
    requestAnimationFrame(updateCanvasFrame);
}
requestAnimationFrame(updateCanvasFrame);


function handleScroll() {
    const html = document.documentElement;
    const scrollTop = html.scrollTop;
    const maxScrollTop = html.scrollHeight - window.innerHeight;
    const scrollFraction = scrollTop / maxScrollTop;
    
    // Map scroll fraction to frames
    targetScrollIndex = scrollFraction * (frameCount - 1);
    
    // Map scroll fraction to content phase
    updateContent(scrollFraction);

    // Navbar effects
    const nav = document.querySelector('.glass-nav');
    if (scrollTop > 50) {
        nav.classList.remove('transparent');
    } else {
        nav.classList.add('transparent');
    }
}

function updateContent(fraction) {
    // Defines visibility blocks for text portions
    let activeIndex = -1;
    
    if (fraction >= 0.0 && fraction < 0.15) {
        activeIndex = 0;
    } else if (fraction >= 0.15 && fraction < 0.40) {
        activeIndex = 1;
    } else if (fraction >= 0.40 && fraction < 0.65) {
        activeIndex = 2;
    } else if (fraction >= 0.65 && fraction < 0.85) {
        activeIndex = 3;
    } else if (fraction >= 0.85 && fraction <= 1.0) {
        activeIndex = 4;
    }
    
    // Announce to screen-readers
    if (activeIndex !== lastAnnouncedIndex && activeIndex >= 0) {
        if (announcer) {
            announcer.innerText = "Animated sequence: " + ariaDescriptions[activeIndex];
        }
        lastAnnouncedIndex = activeIndex;
    }
    
    phases.forEach((phase, index) => {
        if (!phase) return;
        if (index === activeIndex) {
            phase.classList.add('active');
            phase.classList.remove('inactive');
        } else if (index < activeIndex) {
            phase.classList.add('inactive');
            phase.classList.remove('active');
        } else {
            phase.classList.remove('active', 'inactive');
        }
    });
}

// Ensure resize redraws canvas
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if(currentDrawnFrame >= 0 && images[currentDrawnFrame]) {
        drawImageProp(context, images[currentDrawnFrame]);
    }
});
// Set initial size
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Start preloading
preloadImages();
