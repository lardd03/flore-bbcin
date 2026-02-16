<template>
  <nav class="navbar">
    <div class="nav-container">
      <router-link to="/flores" class="nav-link" active-class="active">
        Flores
      </router-link>
      <router-link to="/company" class="nav-link" active-class="active">
        No dar clic aqui :D
      </router-link>
    </div>
  </nav>
</template>

<script setup>
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  width: auto;
  padding: 0;
  display: flex;
  justify-content: center;
}

.nav-container {
  display: flex;
  gap: 5px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  padding: 5px;
  border-radius: 50px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.nav-link {
  padding: 0.8rem 1.5rem;
  text-decoration: none;
  color: #555;
  font-weight: 500;
  font-size: 0.95rem;
  text-align: center;
  transition: all 0.3s ease;
  border-radius: 40px;
  position: relative;
  border: none;
}

.nav-link:hover {
  color: #333;
  background-color: rgba(255, 255, 255, 0.4);
}

.nav-link.active {
  color: #42b883;
  background-color: white;
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.nav-link.active::after {
  display: none;
}

@media (max-width: 600px) {
  .nav-container {
    padding: 8px 12px;
    width: 85vw;
    justify-content: space-around;
    gap: 0;
    
    /* Stronger glassmorphism effect */
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.4);
    box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
  }
  
  .nav-link {
    padding: 0.8rem 1rem;
    font-size: 1rem; /* Easier to read */
    font-weight: 600;
  }
}
</style>
