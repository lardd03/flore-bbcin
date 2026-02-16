export default class Flower {
  constructor({ x, y, size, color, type, petalCount = 5, rotation = 0 }) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
    this.type = type; // 'tulip', 'rose', 'daisy', 'sunflower', 'lavender', 'hibiscus'
    this.petalCount = petalCount;
    this.rotation = rotation;
    this.opacity = 0; // Start invisible
    this.scale = 0;   // Start small
    this.offsetY = 0; // For oscillation
    this.wobble = 0;  // Additional rotation wobble
    this.stemProgress = 0; // 0 to 1, controls stem growth
    
    // Generate random leaves
    this.leaves = [];
    const numLeaves = Math.floor(Math.random() * 3) + 1; // 1 to 3 leaves
    for(let i=0; i<numLeaves; i++) {
        this.leaves.push({
            t: 0.2 + Math.random() * 0.5, // Position along stem (20% to 70% up)
            side: Math.random() > 0.5 ? 1 : -1, // Left or Right
            length: 15 + Math.random() * 20,
            angle: Math.random() * 30 + 30 // 30 to 60 degrees
        });
    }
  }

  draw(ctx, canvasHeight, startPointX) {
    // Calculate the actual current Y position including oscillation
    const currentY = this.y + this.offsetY;
    
    // Determine stem end point (bottom of screen)
    
    if (canvasHeight) {
        ctx.save();
        ctx.beginPath();
        // Brighten stem for night mode
        ctx.strokeStyle = '#32CD32'; // LimeGreen
        ctx.lineWidth = 4;
        ctx.shadowBlur = 5;
        ctx.shadowColor = 'rgba(50, 205, 50, 0.5)';
        
        const startX = startPointX !== undefined ? startPointX : this.x;
        const startY = canvasHeight + 50; 
        const endX = this.x; 
        const endY = currentY; 

        const midY = (startY + endY) / 2;
        const spreadFactor = 1.2;
        const diffX = (endX - startX) * spreadFactor;
        const controlX = startX + diffX + Math.sin(this.wobble * Math.PI / 180) * 30; 
        const controlY = midY;

        // Draw the full or partial stem based on stemProgress
        if (this.stemProgress >= 1) {
             ctx.moveTo(startX, startY);
             ctx.quadraticCurveTo(controlX, controlY, endX, endY);
        } else if (this.stemProgress > 0) {
             // De Casteljau's algorithm to split the curve at t = stemProgress
             const t = this.stemProgress;
             
             // Interpolate points
             const m1x = startX + (controlX - startX) * t;
             const m1y = startY + (controlY - startY) * t;
             
             const m2x = controlX + (endX - controlX) * t;
             const m2y = controlY + (endY - controlY) * t;
             
             const bx = m1x + (m2x - m1x) * t;
             const by = m1y + (m2y - m1y) * t;
             
             // Draw sub-curve from Start to B(t) with control point M1
             ctx.moveTo(startX, startY);
             ctx.quadraticCurveTo(m1x, m1y, bx, by);
        }

        ctx.stroke();
        
        // Draw Leaves
        this.leaves.forEach(leaf => {
            if (this.stemProgress > leaf.t) {
                this.drawLeaf(ctx, startX, startY, controlX, controlY, endX, endY, leaf);
            }
        });

        ctx.restore();
    }

    // Only draw flower head if it has size (scale > 0)
    // The scale animation should trigger after stem finishes growing
    if (this.scale > 0.01) {
        ctx.save();
        ctx.translate(this.x, this.y + this.offsetY);
        ctx.rotate((this.rotation + this.wobble) * Math.PI / 180);
        ctx.scale(this.scale, this.scale);
        ctx.globalAlpha = this.opacity;

        // Add Glow Effect for Petals
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color; 

        switch (this.type) {
          case 'tulip':
            this.drawTulip(ctx);
            break;
          case 'rose':
            this.drawRose(ctx);
            break;
          case 'daisy':
            this.drawDaisy(ctx);
            break;
          case 'sunflower':
            this.drawSunflower(ctx);
            break;
          case 'hibiscus':
            this.drawHibiscus(ctx);
            break;
          default:
            this.drawGeneric(ctx);
        }

        ctx.restore();
    }
  }
  
  drawLeaf(ctx, x0, y0, cx, cy, x1, y1, leaf) {
      // Get point on curve at t = leaf.t
      const t = leaf.t;
      // Quadratic Bezier interpolation
      const tx = (1-t)*(1-t)*x0 + 2*(1-t)*t*cx + t*t*x1;
      const ty = (1-t)*(1-t)*y0 + 2*(1-t)*t*cy + t*t*y1;
      
      ctx.save();
      ctx.translate(tx, ty);
      // Rough approximation of tangent angle can be derived, but simple fixed angle works for now or based on side
      // Tangent vector: 2(1-t)(P1-P0) + 2t(P2-P1)
      const dx = 2*(1-t)*(cx-x0) + 2*t*(x1-cx);
      const dy = 2*(1-t)*(cy-y0) + 2*t*(y1-cy);
      const angle = Math.atan2(dy, dx);
      
      ctx.rotate(angle);
      
      // Draw Leaf
      ctx.beginPath();
      ctx.fillStyle = '#32CD32'; // Match stem
      ctx.moveTo(0, 0);
      // Leaf shape
      const dir = leaf.side; 
      const len = leaf.length;
      ctx.quadraticCurveTo(len * 0.5 * dir, -10, len * dir, -5);
      ctx.quadraticCurveTo(len * 0.5 * dir, 10, 0, 0);
      ctx.fill();
      ctx.restore();
  }

  drawTulip(ctx) {
    // Improved Tulip: More natural bell/cup shape
    ctx.fillStyle = this.color;
    
    // Main petals (Left, Right, Center)
    ctx.beginPath();
    // Left petal
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-this.size * 0.7, -this.size * 0.5, -this.size * 0.4, -this.size * 1.1);
    ctx.quadraticCurveTo(0, -this.size * 0.8, 0, 0);
    // Right petal
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(this.size * 0.7, -this.size * 0.5, this.size * 0.4, -this.size * 1.1);
    ctx.quadraticCurveTo(0, -this.size * 0.8, 0, 0);
    ctx.fill();
    
    // Center petal overlapping
    ctx.fillStyle = this.darkenColor(this.color, -10);
    ctx.beginPath();
    ctx.ellipse(0, -this.size * 0.6, this.size * 0.25, this.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Highlights
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.ellipse(0, -this.size * 0.6, this.size * 0.1, this.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRose(ctx) {
    // Improved Rose: More defined petals and volume
    const layers = 6;
    let currentSize = this.size;
    
    for (let i = 0; i < layers; i++) {
        const petalsInLayer = 3 + i;
        const angleStep = (Math.PI * 2) / petalsInLayer;
        const offset = (i * 0.5); // Rotation offset for natural look
        
        ctx.fillStyle = i % 2 === 0 ? this.color : this.darkenColor(this.color, -15);
        if (i === layers - 1) ctx.fillStyle = this.darkenColor(this.color, -30); // Dark center

        for (let j = 0; j < petalsInLayer; j++) {
            ctx.save();
            ctx.rotate(angleStep * j + offset);
            ctx.beginPath();
            // Petal
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(currentSize * 0.5, -currentSize * 0.5, currentSize, 0);
            ctx.quadraticCurveTo(currentSize * 0.5, currentSize * 0.5, 0, 0);
            ctx.fill();
            ctx.restore();
        }
        currentSize *= 0.75; // Smaller inner layers
    }
  }

  drawDaisy(ctx) {
    // Daisy: White petals, yellow center
    ctx.fillStyle = '#FFFFFF';
    const numPetals = 12 + Math.floor(Math.random() * 5);
    
    for (let i = 0; i < numPetals; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / numPetals) * i);
        ctx.beginPath();
        // Long oval petals
        ctx.ellipse(this.size * 0.6, 0, this.size * 0.6, this.size * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    // Center
    ctx.fillStyle = '#FFD700'; // Gold
    ctx.beginPath();
    ctx.arc(0, 0, this.size * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSunflower(ctx) {
    // Sunflower: Large center, many petals
    ctx.fillStyle = '#FFC107'; // Amber/Yellow
    const numPetals = 20;
    
    // Outer petals
    for (let i = 0; i < numPetals; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / numPetals) * i);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(this.size * 0.5, -this.size * 0.2, this.size * 1.2, 0, this.size * 1.2, 0);
        ctx.bezierCurveTo(this.size * 0.5, this.size * 0.2, 0, 0, 0, 0);
        ctx.fill();
        ctx.restore();
    }
    
    // Large center (seeds)
    ctx.fillStyle = '#5D4037'; // Brown
    ctx.beginPath();
    ctx.arc(0, 0, this.size * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Detail on seeds
    ctx.fillStyle = '#3E2723';
    ctx.beginPath();
    ctx.arc(0, 0, this.size * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLavender(ctx) {
    // Lavender: Vertical stack of small buds
    ctx.fillStyle = this.color; // Lavender/Purple
    
    const buds = 8;
    for (let i = 0; i < buds; i++) {
        ctx.save();
        // Stack upwards
        ctx.translate(0, -this.size * 0.2 * i);
        // Small cluster
        ctx.beginPath();
        ctx.ellipse(this.size * 0.15, 0, this.size * 0.1, this.size * 0.15, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-this.size * 0.15, 0, this.size * 0.1, this.size * 0.15, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
  }

  drawHibiscus(ctx) {
    // Hibiscus style: five large rounded petals with a central pistil
    const petals = 5;
    const baseColor = this.color || '#FF4F8B';
    const darker = this.darkenColor(baseColor, -15);

    // Petals
    for (let i = 0; i < petals; i++) {
      const angle = (Math.PI * 2 / petals) * i;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        this.size * 0.2,
        -this.size * 0.1,
        this.size * 0.7,
        -this.size * 0.1,
        this.size,
        0
      );
      ctx.bezierCurveTo(
        this.size * 0.7,
        this.size * 0.5,
        this.size * 0.2,
        this.size * 0.5,
        0,
        0
      );
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? baseColor : darker;
      ctx.fill();
      ctx.restore();
    }

    // Inner darker center
    ctx.beginPath();
    ctx.fillStyle = this.darkenColor(baseColor, -25);
    ctx.arc(0, 0, this.size * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Central pistil (yellow)
    ctx.save();
    ctx.rotate(-Math.PI / 4);
    ctx.strokeStyle = '#FDD835';
    ctx.lineWidth = this.size * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(this.size * 0.8, 0);
    ctx.stroke();

    // Tip with small round buds
    ctx.fillStyle = '#FFEB3B';
    const tipX = this.size * 0.8;
    const radius = this.size * 0.09;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(tipX, radius * i, radius * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }


  drawGeneric(ctx) {
    ctx.fillStyle = this.color;
    for (let i = 0; i < this.petalCount; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / this.petalCount) * i);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(this.size * 0.5, -this.size * 0.5, this.size, 0);
      ctx.quadraticCurveTo(this.size * 0.5, this.size * 0.5, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  drawStamens(ctx, count, length, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for(let i=0; i<count; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / count) * i);
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.lineTo(length, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(length, 0, 2, 0, Math.PI*2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
    }
  }

  // Helper to darken color (simple implementation for hex)
  darkenColor(color, percent) {
      if (!color) return '#000000';
      
      let num = parseInt(color.replace("#",""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      B = (num >> 8 & 0x00FF) + amt,
      G = (num & 0x0000FF) + amt;

      return "#" + (0x1000000 + (R<255?R<1?0:R:255)*0x10000 + (B<255?B<1?0:B:255)*0x100 + (G<255?G<1?0:G:255)).toString(16).slice(1);
  }
}
