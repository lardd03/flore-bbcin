<template>
  <div class="flores-view full-viewport">
    <div class="stars-container">
      <div v-for="(star, index) in stars" :key="index" 
           class="star" 
           :style="{ 
             left: star.x + '%', 
             top: star.y + '%', 
             animationDelay: star.delay + 's',
             opacity: star.opacity 
           }">
      </div>
      <!-- Shooting Stars -->
      <div v-for="n in 5" :key="'shooting-'+n" class="shooting-star" 
           :style="{
               top: Math.random() * 50 + '%',
               left: Math.random() * 100 + '%',
               animationDelay: Math.random() * 15 + 's' 
           }">
      </div>
    </div>
    <div class="canvas-container">
      <canvas ref="flowerCanvas"></canvas>
    </div>
    <div class="content-overlay">
      <h1>Te estaño mucho bb </h1>
      <p>Flores para el bebito mas bonito </p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import Flower from '../utils/FlowerJS';

const flowerCanvas = ref(null);
let animationFrameId;
const flowers = [];
const stars = ref([]);

const initStars = () => {
    const starCount = 100;
    const newStars = [];
    for (let i = 0; i < starCount; i++) {
        newStars.push({
            x: Math.random() * 100,
            y: Math.random() * 80, // Keep stars mostly in the upper 80%
            delay: Math.random() * 5,
            opacity: Math.random() * 0.7 + 0.3
        });
    }
    stars.value = newStars;
};

const initFlowers = (canvas) => {
  const width = canvas.width;
  const height = canvas.height;
  
  // Clear existing
  flowers.length = 0;
  
  // Create Flowers: Variety including Tulips, Roses, Daisies, Sunflowers, Lavender, Hibiscus
  // Responsive count: fewer flowers on mobile
  const isMobile = width < 768;
  const total = isMobile ? 15 : 35; 
  const bouquetCenterX = width / 2;
  
  // Safe distance check
  const isFarEnough = (x, y, minDistance) => {
    return !flowers.some(f => Math.hypot(f.x - x, f.y - y) < minDistance);
  };

  for(let i=0; i<total; i++) {
     const rand = Math.random();
     let xPos, yPos;
     let attempts = 0;
     
     // Try to position without overlapping too much
     do {
        // Full width spread with minimal padding
        const spreadWidth = width * 0.96;
        xPos = (width * 0.02) + Math.random() * spreadWidth; 
        
        // Height variation: 15% to 75% of screen height from top
        yPos = height * 0.15 + Math.random() * (height * 0.6);
        attempts++;
     } while (!isFarEnough(xPos, yPos, 50) && attempts < 15); // Reduced minimum distance

     const sizeVal = 50 + Math.random() * 30;

      if(rand < 0.17) {
        // Tulip
        flowers.push(new Flower({
            x: xPos, y: yPos, size: sizeVal,
            color: ['#FFD700', '#FF4D4D', '#FF8C00'][Math.floor(Math.random()*3)],
            type: 'tulip',
            rotation: (xPos - bouquetCenterX) * 0.008 + (-3 + Math.random() * 6)
        }));
      } else if (rand < 0.34) {
        // Rose
        flowers.push(new Flower({
             x: xPos, y: yPos, size: sizeVal * 1.1,
             color: ['#E91E63', '#F44336', '#9C27B0'][Math.floor(Math.random()*3)],
             type: 'rose',
             rotation: Math.random() * 360
        }));
      } else if (rand < 0.51) {
        // Daisy
        flowers.push(new Flower({
             x: xPos, y: yPos, size: sizeVal * 0.8,
             color: '#FFFFFF',
             type: 'daisy',
             rotation: Math.random() * 360
        }));
      } else if (rand < 0.68) {
        // Sunflower
        flowers.push(new Flower({
             x: xPos, y: yPos, size: sizeVal * 1.3,
             color: '#FFC107',
             type: 'sunflower',
             rotation: Math.random() * 360
        }));
      } else if (rand < 0.85) {
        // Lavender
        flowers.push(new Flower({
             x: xPos, y: yPos, size: sizeVal * 1.2,
             color: '#7E57C2',
             type: 'lavender',
             rotation: (xPos - bouquetCenterX) * 0.01
        }));
      } else {
        // Hibiscus
        flowers.push(new Flower({
           x: xPos, y: yPos, size: sizeVal * 1.3,
           color: ['#FF4F8B', '#FF6FA5', '#FF3D7F'][Math.floor(Math.random()*3)],
           type: 'hibiscus',
           rotation: Math.random() * 360
        }));
     }
  }
};

const animate = (ctx, canvas) => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  flowers.forEach(flower => {
    // Pass canvas center X as the stem start point
    flower.draw(ctx, canvas.height, canvas.width / 2);
  });
  
  animationFrameId = requestAnimationFrame(() => animate(ctx, canvas));
};

onMounted(() => {
  const canvas = flowerCanvas.value;
  const ctx = canvas.getContext('2d');
  
  initStars();

  // Set canvas size
  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initFlowers(canvas);
    
    // Animate Entry with GSAP for all flowers
    flowers.forEach((flower, index) => {
      // 1. Stem Growth
      gsap.to(flower, {
        stemProgress: 1,
        duration: 2,
        delay: index * 0.1,
        ease: 'power1.out',
      });

      // 2. Flower Bloom (Scale Up) - Starts after stem finishes or near finish
      gsap.to(flower, {
        opacity: 1,
        scale: 1,
        duration: 1.5,
        delay: (index * 0.1) + 1.5, // Start blooming when stem is mostly grown
        ease: 'back.out(1.7)'
      });
      
      // 3. Continuous Wind Motion (Y-axis oscillation)
      gsap.to(flower, {
        offsetY: 15,
        duration: 2 + Math.random(),
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        delay: Math.random() * 2
      });
      
      // 4. Continuous Rotation Wobble (suave)
      gsap.to(flower, {
        wobble: 1 + Math.random() * 2,
        duration: 4 + Math.random() * 3,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        delay: Math.random() * 2
      });
    });
  };
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas(); // Initial setup
  
  animate(ctx, canvas);
});

onUnmounted(() => {
  cancelAnimationFrame(animationFrameId);
  window.removeEventListener('resize', () => {});
  // Kill GSAP tweens if necessary to prevent memory leaks in a real app
  gsap.globalTimeline.clear(); 
});
</script>

<style lang="scss" scoped>
.flores-view {
  position: relative;
  overflow: hidden;
  
  /* Night Gradient Background */
  background: linear-gradient(to bottom, #020111 0%, #191b4e 100%);
}

.stars-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    pointer-events: none;
}

.star {
    position: absolute;
    width: 2px;
    height: 2px;
    background: white;
    border-radius: 50%;
    animation: twinkle 3s infinite ease-in-out;
}

@keyframes twinkle {
    0%, 100% { opacity: 0.3; transform: scale(0.8); }
    50% { opacity: 1; transform: scale(1.2); box-shadow: 0 0 4px white; }
}

.shooting-star {
    position: absolute;
    width: 100px;
    height: 2px;
    background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 50%, rgba(255,255,255,0) 100%);
    opacity: 0;
    transform: rotate(-45deg);
    animation: shoot 8s infinite linear;
}

@keyframes shoot {
    0% {
        transform: translate(0, 0) rotate(-45deg) scaleX(0);
        opacity: 0;
    }
    1% {
        opacity: 1;
        transform: translate(0, 0) rotate(-45deg) scaleX(1);
    }
    10% {
        transform: translate(-200px, 200px) rotate(-45deg) scaleX(1);
        opacity: 0;
    }
    100% {
        transform: translate(-200px, 200px) rotate(-45deg) scaleX(1);
        opacity: 0;
    }
}

.full-viewport {
  width: 100vw;
  /* Compensa la altura aproximada del navbar (70px)
     para que visualmente el área de flores llene exactamente la pantalla
     sin dejar espacio inferior, aun cuando se "sube" bajo el navbar. */
  height: calc(100dvh + 70px);
  margin-top: -70px;
}

.canvas-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

canvas {
  display: block;
}

.content-overlay {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  text-align: center;
  pointer-events: none;
  
  background: rgba(0, 0, 0, 0.4); /* Darker overlay for night mode */
  backdrop-filter: blur(5px);
  padding: 1rem 3rem;
  border-radius: 50px;
  border: 1px solid rgba(255,255,255,0.1);
  
  h1 {
    font-size: 2.5rem;
    color: #e0e6ed; /* Light text for dark bg */
    text-shadow: 0 0 10px rgba(255,255,255,0.5);
    margin-bottom: 0.2rem;
  }
  
  p {
    font-size: 1.1rem;
    color: #cbd5e1;
    font-weight: 500;
  }
}
</style>
