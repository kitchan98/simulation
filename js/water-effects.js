export class WaterEffects {
    constructor(scene) {
        this.scene = scene;
        this.splashes = [];
        this.ripples = [];
        this.maxSplashes = 50;
        this.maxRipples = 100;
        
        // Audio context for water sounds
        this.audioContext = null;
        this.lastSplashTime = 0;
    }
    
    createSplash(x, y, z, intensity = 1) {
        // Don't create too many splashes at once
        if (Date.now() - this.lastSplashTime < 100) return;
        this.lastSplashTime = Date.now();
        
        // Create splash particles
        const particleCount = Math.floor(20 * intensity);
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            // Random splash direction
            const angle = Math.random() * Math.PI * 2;
            const speed = (0.5 + Math.random() * 1) * intensity;
            const upSpeed = (2 + Math.random() * 2) * intensity;
            
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;
            
            velocities[i * 3] = Math.cos(angle) * speed;
            velocities[i * 3 + 1] = upSpeed;
            velocities[i * 3 + 2] = Math.sin(angle) * speed;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0xaaccff,
            size: 0.3 * intensity,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const splash = new THREE.Points(geometry, material);
        splash.userData = {
            velocities: velocities,
            lifetime: 1.5,
            age: 0,
            gravity: -9.8
        };
        
        this.scene.add(splash);
        this.splashes.push(splash);
        
        // Remove old splashes if too many
        if (this.splashes.length > this.maxSplashes) {
            const oldSplash = this.splashes.shift();
            this.scene.remove(oldSplash);
            oldSplash.geometry.dispose();
            oldSplash.material.dispose();
        }
        
        // Play splash sound
        this.playSplashSound(intensity);
        
        // Create ripple
        this.createRipple(x, y, z, intensity);
    }
    
    createRipple(x, y, z, size = 1) {
        const rippleGeometry = new THREE.RingGeometry(0.1, size * 2, 32);
        const rippleMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        
        const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial);
        ripple.position.set(x, y + 0.1, z);
        ripple.rotation.x = -Math.PI / 2;
        ripple.userData = {
            age: 0,
            maxAge: 2,
            initialSize: size,
            maxSize: size * 5
        };
        
        this.scene.add(ripple);
        this.ripples.push(ripple);
        
        // Remove old ripples
        if (this.ripples.length > this.maxRipples) {
            const oldRipple = this.ripples.shift();
            this.scene.remove(oldRipple);
            oldRipple.geometry.dispose();
            oldRipple.material.dispose();
        }
    }
    
    createContinuousRipples(x, y, z, interval = 500) {
        // Create periodic ripples for swimming entities
        const now = Date.now();
        const rippleKey = `${Math.floor(x)}_${Math.floor(z)}`;
        
        if (!this.lastRippleTimes) {
            this.lastRippleTimes = {};
        }
        
        if (!this.lastRippleTimes[rippleKey] || now - this.lastRippleTimes[rippleKey] > interval) {
            this.createRipple(x, y, z, 0.5);
            this.lastRippleTimes[rippleKey] = now;
        }
    }
    
    playSplashSound(intensity = 1) {
        try {
            if (!window.AudioContext) return;
            if (!this.audioContext) this.audioContext = new AudioContext();
            
            const ctx = this.audioContext;
            const t = ctx.currentTime;
            
            // Create water splash sound using white noise
            const bufferSize = 4096;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            
            // Generate splash sound wave
            for (let i = 0; i < bufferSize; i++) {
                const envelope = Math.exp(-i / bufferSize * 5);
                data[i] = (Math.random() * 2 - 1) * envelope * intensity;
            }
            
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            
            // Add filter for more realistic water sound
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 1000 + intensity * 500;
            filter.Q.value = 1;
            
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.3 * intensity, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
            
            source.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            source.start(t);
            source.stop(t + 0.3);
        } catch (e) {
            // Ignore audio errors
        }
    }
    
    playWadeSound() {
        try {
            if (!window.AudioContext) return;
            if (!this.audioContext) this.audioContext = new AudioContext();
            
            const ctx = this.audioContext;
            const t = ctx.currentTime;
            
            // Create gentler wading sound
            const bufferSize = 2048;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                const envelope = Math.sin(i / bufferSize * Math.PI);
                data[i] = (Math.random() * 2 - 1) * envelope * 0.2;
            }
            
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 600;
            
            const gain = ctx.createGain();
            gain.gain.value = 0.15;
            
            source.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            source.start(t);
            source.stop(t + 0.15);
        } catch (e) {
            // Ignore audio errors
        }
    }
    
    update(deltaTime) {
        // Update splashes
        for (let i = this.splashes.length - 1; i >= 0; i--) {
            const splash = this.splashes[i];
            const data = splash.userData;
            
            data.age += deltaTime;
            
            if (data.age > data.lifetime) {
                this.scene.remove(splash);
                splash.geometry.dispose();
                splash.material.dispose();
                this.splashes.splice(i, 1);
                continue;
            }
            
            // Update particle positions
            const positions = splash.geometry.attributes.position.array;
            const velocities = data.velocities;
            
            for (let j = 0; j < positions.length; j += 3) {
                positions[j] += velocities[j] * deltaTime;
                positions[j + 1] += velocities[j + 1] * deltaTime;
                positions[j + 2] += velocities[j + 2] * deltaTime;
                
                // Apply gravity
                velocities[j + 1] += data.gravity * deltaTime;
            }
            
            splash.geometry.attributes.position.needsUpdate = true;
            
            // Fade out
            splash.material.opacity = 0.8 * (1 - data.age / data.lifetime);
        }
        
        // Update ripples
        for (let i = this.ripples.length - 1; i >= 0; i--) {
            const ripple = this.ripples[i];
            const data = ripple.userData;
            
            data.age += deltaTime;
            
            if (data.age > data.maxAge) {
                this.scene.remove(ripple);
                ripple.geometry.dispose();
                ripple.material.dispose();
                this.ripples.splice(i, 1);
                continue;
            }
            
            // Expand ripple
            const progress = data.age / data.maxAge;
            const scale = data.initialSize + (data.maxSize - data.initialSize) * progress;
            ripple.scale.set(scale, scale, 1);
            
            // Fade out
            ripple.material.opacity = 0.5 * (1 - progress);
        }
    }
    
    checkWaterEntry(position, previousPosition, waterLevel) {
        // Check if entity just entered water
        if (previousPosition.y > waterLevel && position.y <= waterLevel) {
            // Calculate entry speed for splash intensity
            const entrySpeed = Math.abs(previousPosition.y - position.y);
            const intensity = Math.min(2, entrySpeed / 5);
            
            this.createSplash(position.x, waterLevel, position.z, intensity);
            return true;
        }
        return false;
    }
}