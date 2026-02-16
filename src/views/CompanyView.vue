<template>
  <div class="company-view">
    <!-- Starry Background -->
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
      <div v-for="n in 3" :key="'shooting-'+n" class="shooting-star" 
           :style="{
               top: Math.random() * 50 + '%',
               left: Math.random() * 100 + '%',
               animationDelay: Math.random() * 15 + 's' 
           }">
      </div>
    </div>

    <!-- Content -->
    <div class="content">
     
      
      <div class="collage-container">
        <div v-for="(item, index) in items" :key="index" 
             class="photo-card"
             ref="photoRefs"
             @mouseenter="pauseFloat(index)"
             @mouseleave="resumeFloat(index)"
             @click="openModal(item)">
          <div class="photo-inner">
            <video v-if="item.type === 'video'" 
                   :src="item.src" 
                   autoplay loop muted playsinline 
                   class="media-content">
            </video>
            <img v-else :src="item.src" :alt="'Photo ' + index" class="media-content" />
            <div class="glow-overlay"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Media Modal -->
    <div v-if="selectedItem" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <button class="close-btn" @click="closeModal">&times;</button>
        <video v-if="selectedItem.type === 'video'" 
               :src="selectedItem.src" 
               controls autoplay 
               class="modal-media">
        </video>
        <img v-else :src="selectedItem.src" alt="Full view" class="modal-media" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import gsap from 'gsap';

// Imports for images
import img1 from '../assets/images/campo.png';
import img2 from '../assets/images/gato2.png';
import img3 from '../assets/images/Captura de pantalla 2026-02-16 125732.png';
import img4 from '../assets/images/Captura de pantalla 2026-02-16 125803.png';
import img5 from '../assets/images/Captura de pantalla 2026-02-16 125839.png';
import img6 from '../assets/images/Captura de pantalla 2026-02-16 125909.png';
import img7 from '../assets/images/Captura de pantalla 2026-02-16 125951.png';
import img8 from '../assets/images/Captura de pantalla 2026-02-16 130020.png';
import img9 from '../assets/images/Captura de pantalla 2026-02-16 130049.png';
import gatitoVideo from '../assets/images/gatito.mp4';

const items = ref([
  { src: gatitoVideo, type: 'video' },
  { src: img1, type: 'image' }, { src: img2, type: 'image' }, { src: img3, type: 'image' },
  { src: img4, type: 'image' }, { src: img5, type: 'image' }, { src: img6, type: 'image' },
  { src: img7, type: 'image' }, { src: img8, type: 'image' }, { src: img9, type: 'image' }
]);

const stars = ref([]);
const photoRefs = ref([]);
const selectedItem = ref(null);

// Grid positions fallback/randomizer limits
// spread images across the screen
const initStars = () => {
    const starCount = 150;
    const newStars = [];
    for (let i = 0; i < starCount; i++) {
        newStars.push({
            x: Math.random() * 100,
            y: Math.random() * 100,
            delay: Math.random() * 5,
            opacity: Math.random() * 0.7 + 0.3
        });
    }
    stars.value = newStars;
};

const floatTweens = [];

onMounted(() => {
  initStars();
  
  // Staggered Entrance
  gsap.from(photoRefs.value, {
    y: 100,
    opacity: 0,
    duration: 1.5,
    stagger: 0.2,
    ease: 'power3.out',
    onComplete: startFloating
  });
});

const startFloating = () => {
  photoRefs.value.forEach((el, i) => {
    // Random initial positions for floating effect if we want them to drift
    // or just oscillate in place. Let's oscillate in place but with random offsets.
    
    const tween = gsap.to(el, {
      y: '+=20',
      x: '+=15',
      rotation: '+=2',
      duration: 3 + Math.random() * 2,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      delay: Math.random() * 2
    });
    floatTweens[i] = tween;
  });
};

const pauseFloat = (index) => {
  // Only pause if not mobile (optional check, but mouseenter handles it for desktop)
  if (floatTweens[index]) floatTweens[index].pause();
  gsap.to(photoRefs.value[index], { scale: 1.1, zIndex: 10, duration: 0.3, ease: 'back.out' });
};

const resumeFloat = (index) => {
  if (floatTweens[index]) floatTweens[index].play();
  gsap.to(photoRefs.value[index], { scale: 1, zIndex: 1, duration: 0.3, ease: 'power2.out' });
};

const openModal = (item) => {
    selectedItem.value = item;
};

const closeModal = () => {
    selectedItem.value = null;
};

onUnmounted(() => {
  floatTweens.forEach(t => t.kill());
});
</script>

<style scoped>
.company-view {
  position: relative;
  width: 100%;
  min-height: 100dvh;
  margin-top: -70px; /* Adjust based on navbar */
  padding-top: 80px;
  padding-bottom: 60px; /* Moderate bottom margin */
  /* overflow-x: hidden; Removed to prevent double scrollbar */
  background: linear-gradient(to bottom, #0f0c29, #302b63, #24243e);
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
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
    width: 150px;
    height: 2px;
    background: linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,1), rgba(255,255,255,0));
    opacity: 0;
    transform: rotate(-45deg);
    animation: shoot 6s infinite ease-in-out;
}

@keyframes shoot {
    0% { transform: translate(0, 0) rotate(-45deg) scaleX(0); opacity: 0; }
    10% { opacity: 1; }
    20% { transform: translate(-300px, 300px) rotate(-45deg) scaleX(1); opacity: 0; }
    100% { opacity: 0; }
}

.content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1200px;
  text-align: center;
}

.title {
  font-family: 'Great Vibes', cursive, serif; /* Romantic font if available, else serif */
  font-size: 4rem;
  margin-bottom: 2rem;
  color: #ff9a9e;
  text-shadow: 0 0 20px rgba(255, 154, 158, 0.6);
}

.collage-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2rem;
  padding: 2rem;
}

.photo-card {
  position: relative;
  width: 250px; /* Fixed width for polaroid feel */
  background: white;
  padding: 10px 10px 40px 10px; /* Bottom padding for polaroid text area */
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  transform: rotate(var(--r, 0deg));
  transition: transform 0.3s, z-index 0s;
  cursor: pointer;
  z-index: 1;
}

/* Specific randomized rotations for visual interest (generated via nth-child for CSS-only randomness) */
.photo-card:nth-child(odd) { --r: -3deg; }
.photo-card:nth-child(even) { --r: 2deg; }
.photo-card:nth-child(3n) { --r: 4deg; }
.photo-card:nth-child(4n) { --r: -5deg; }

.photo-inner {
  position: relative;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 1;
}

.media-content {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.glow-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, rgba(255,255,255,0) 0%, rgba(255,182,193,0.2) 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.photo-card:hover .glow-overlay {
  opacity: 1;
}

.photo-card:hover .media-content {
  transform: scale(1.05);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  position: relative;
  max-width: 90%;
  max-height: 90vh;
  box-shadow: 0 0 20px rgba(255,255,255,0.2);
  animation: scaleIn 0.3s ease;
}

.modal-media {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 90vh;
  display: block;
  border-radius: 4px;
}

.close-btn {
  position: absolute;
  top: -40px;
  right: -40px;
  background: none;
  border: none;
  font-size: 3rem;
  color: white;
  cursor: pointer;
  z-index: 1001;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(0.9); }
  to { transform: scale(1); }
}


@media (max-width: 768px) {
  .title {
    font-size: 2.5rem;
  }
  .photo-card {
    width: 45%; /* 2 columns on mobile */
    padding: 5px 5px 20px 5px;
  }
  .close-btn {
    top: -40px;
    right: 0;
  }
}
</style>
