export class PlayerControls {
    constructor(camera, terrain, waterEffects = null) {
        this.camera = camera;
        this.terrain = terrain;
        this.waterEffects = waterEffects;

        // Input state
        this.keys = {};
        this.isSprinting = false;
        this.isCrouching = false;

        // Movement tuning
        this.baseSpeed = 0.3; // preserves previous default walking feel
        this.sprintMultiplier = 1.7;
        this.crouchMultiplier = 0.5;
        this.accelerationLerp = 0.18;
        this.decelerationLerp = 0.12;
        this.movementVelocity = new THREE.Vector3();

        // Vertical movement / jumping
        this.jumpSpeed = 0.5;
        this.gravity = 0.02;
        this.yVelocity = 0;
        this.isJumping = false;
        this.eyeHeight = 5; // camera height above ground
        this.onGround = false;
        
        // Water interaction
        this.inWater = false;
        this.waterLevel = null;
        this.swimSpeed = 0.15;
        this.waterDrag = 0.95;
        this.buoyancy = 0.015;
        this.previousPosition = new THREE.Vector3();
        this.lastWadeSound = 0;

        // Mouse look (pointer lock + fallback)
        this.mouseX = 0;
        this.mouseY = 0;
        this.yaw = this.camera.rotation.y || 0;
        this.pitch = this.camera.rotation.x || 0;
        this.minPitch = -Math.PI / 2 + 0.05;
        this.maxPitch = Math.PI / 2 - 0.05;

        // Head bobbing
        this.headBobPhase = 0;
        this.headBobAmount = 0.08;
        this.headBobRollAmount = 0.01;

        // FOV sprint effect (if perspective camera)
        this.baseFov = this.camera.fov || null;
        this.targetFov = this.baseFov;

        // Footstep audio (no assets required)
        this.audioCtx = null;
        this.lastStepPhaseSign = 1; // for zero-cross detection (unused when bob disabled)

        this.setupEventListeners();

        // Time tracking for frame-rate independent effects
        this.lastUpdateMs = (typeof performance !== 'undefined' ? performance.now() : Date.now());

        // Camera rotation order for FPS controls
        if (this.camera && this.camera.rotation) {
            this.camera.rotation.order = 'YXZ';
        }

        // Initial camera placement
        this.camera.position.set(0, 10, 30);
        this.camera.lookAt(0, 0, 0);
        // Base rig position decoupled from head-bob offsets
        this.rigPosition = this.camera.position.clone();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = true;
            if (e.key === 'Shift') this.isSprinting = true;
            if (e.key === 'Control' || key === 'c') this.isCrouching = true;
        });

        document.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = false;
            if (e.key === 'Shift') this.isSprinting = false;
            if (e.key === 'Control' || key === 'c') this.isCrouching = false;
        });

        // Pointer-lock relative mouse look when available
        document.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement === document.body) {
                // Relative movement
                const sensitivity = 0.0025;
                this.yaw -= e.movementX * sensitivity;
                this.pitch -= e.movementY * sensitivity;
                this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
            } else {
                // Fallback to screen-relative mouse mapping
                this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
                this.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
            }
        });

        // Enable pointer lock on click/tap
        const requestLock = () => {
            if (document.pointerLockElement !== document.body) {
                document.body.requestPointerLock?.();
            }
        };
        document.addEventListener('click', requestLock);
        document.addEventListener('touchstart', requestLock, { passive: true });

        // Escape pointer lock with Esc as usual; no explicit handler needed
    }

    getGroundInfo() {
        const raycaster = new THREE.Raycaster();
        raycaster.ray.origin.copy(this.rigPosition);
        raycaster.ray.direction.set(0, -1, 0);
        const intersects = raycaster.intersectObject(this.terrain.mesh, true);
        if (intersects.length === 0) return null;

        const hit = intersects[0];
        const groundPoint = hit.point.clone();
        let groundNormal = new THREE.Vector3(0, 1, 0);
        if (hit.face && hit.object) {
            groundNormal.copy(hit.face.normal);
            // Transform to world space
            hit.object.updateMatrixWorld?.();
            groundNormal.transformDirection(hit.object.matrixWorld);
        }
        return { groundPoint, groundNormal };
    }

    slopeSpeedMultiplier(movementDir, groundNormal) {
        if (!groundNormal) return 1;
        const up = new THREE.Vector3(0, 1, 0);
        const slopeDown = new THREE.Vector3(groundNormal.x, 0, groundNormal.z).negate();
        if (slopeDown.lengthSq() === 0) return 1;
        slopeDown.normalize();
        const dot = movementDir.lengthSq() > 0 ? movementDir.clone().normalize().dot(slopeDown) : 0;
        // Moving downhill (dot>0) speeds up a bit, uphill slows down. Clamp modestly for realism.
        return THREE.MathUtils.clamp(1 + dot * 0.25, 0.75, 1.25);
    }

    playFootstep() {
        try {
            if (!window.AudioContext) return;
            if (!this.audioCtx) this.audioCtx = new AudioContext();
            const ctx = this.audioCtx;
            const t = ctx.currentTime;

            // Create a short percussive noise burst
            const bufferSize = 512;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                const decay = 1 - i / bufferSize;
                data[i] = (Math.random() * 2 - 1) * decay * 0.35;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 600;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0, t);
            gain.gain.linearRampToValueAtTime(0.25, t + 0.005);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            noise.start();
            noise.stop(t + 0.12);
        } catch (_) {
            // Ignore audio errors; purely cosmetic
        }
    }

    update() {
        const nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const dtSecRaw = (nowMs - this.lastUpdateMs) / 1000;
        this.lastUpdateMs = nowMs;
        const dtSec = Math.max(0, Math.min(0.05, dtSecRaw));
        const frameScale = dtSec * 60;

        // Determine camera look
        if (document.pointerLockElement === document.body) {
            // Apply yaw/pitch from pointer lock
            this.camera.rotation.set(this.pitch, this.yaw, this.camera.rotation.z || 0);
        } else {
            // Fallback mapping
            this.camera.rotation.y = -this.mouseX * Math.PI;
            this.camera.rotation.x = this.mouseY * Math.PI / 4;
            // Keep yaw/pitch in sync so switching modes is smooth
            this.yaw = this.camera.rotation.y;
            this.pitch = this.camera.rotation.x;
        }

        // Compute movement input (relative to camera yaw)
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();

        const right = new THREE.Vector3();
        right.crossVectors(forward, new THREE.Vector3(0, 1, 0));

        const moveForward = (this.keys['w'] ? 1 : 0) + (this.keys['s'] ? -1 : 0);
        const moveRight = (this.keys['d'] ? 1 : 0) + (this.keys['a'] ? -1 : 0);

        const desiredDir = new THREE.Vector3();
        desiredDir
            .addScaledVector(forward, moveForward)
            .addScaledVector(right, moveRight);
        if (desiredDir.lengthSq() > 0) desiredDir.normalize();

        // Store previous position for water entry detection
        this.previousPosition.copy(this.rigPosition);
        
        // Check if player is in water
        const lakeInfo = this.terrain.isInLake(this.rigPosition.x, this.rigPosition.z);
        const wasInWater = this.inWater;
        this.inWater = lakeInfo.inLake;
        this.waterLevel = lakeInfo.waterLevel;
        
        // Ground info for slope + grounding
        const groundInfo = this.getGroundInfo();
        const groundPoint = groundInfo ? groundInfo.groundPoint : null;
        const groundNormal = groundInfo ? groundInfo.groundNormal : null;
        
        // Adjust movement speed based on water
        let targetSpeedBase = this.baseSpeed;
        if (this.inWater) {
            // Slower movement in water
            targetSpeedBase = this.swimSpeed;
            if (this.rigPosition.y < this.waterLevel - 1) {
                // Even slower when fully submerged
                targetSpeedBase *= 0.7;
            }
        } else {
            targetSpeedBase *= (this.isSprinting ? this.sprintMultiplier : 1) * (this.isCrouching ? this.crouchMultiplier : 1);
        }
        
        const slopeMult = this.slopeSpeedMultiplier(desiredDir, groundNormal);
        const targetSpeed = targetSpeedBase * slopeMult;

        const desiredVelocity = desiredDir.clone().multiplyScalar(targetSpeed);

        // Lerp movement velocity for smooth accel/decel (scaled by dt)
        const lerpFactorBase = desiredDir.lengthSq() > 0 ? this.accelerationLerp : this.decelerationLerp;
        const lerpFactor = 1 - Math.pow(1 - lerpFactorBase, frameScale);
        this.movementVelocity.lerp(desiredVelocity, lerpFactor);

        // Apply horizontal movement
        this.rigPosition.add(this.movementVelocity.clone().multiplyScalar(frameScale));

        // Water physics
        if (this.inWater) {
            // Check water entry
            if (!wasInWater && this.waterEffects) {
                this.waterEffects.checkWaterEntry(this.rigPosition, this.previousPosition, this.waterLevel);
            }
            
            // Swimming mechanics
            if (this.rigPosition.y < this.waterLevel) {
                // Apply buoyancy
                this.yVelocity += this.buoyancy * frameScale;
                
                // Water drag
                this.yVelocity *= Math.pow(this.waterDrag, frameScale);
                this.movementVelocity.multiplyScalar(Math.pow(this.waterDrag, frameScale));
                
                // Allow swimming up with space
                if (this.keys[' '] || this.keys['space']) {
                    this.yVelocity = Math.min(this.swimSpeed, this.yVelocity + 0.02);
                }
                
                // Allow diving with shift
                if (this.keys['shift']) {
                    this.yVelocity = Math.max(-this.swimSpeed, this.yVelocity - 0.02);
                }
                
                // Create ripples when moving
                if (this.waterEffects && this.movementVelocity.length() > 0.01) {
                    this.waterEffects.createContinuousRipples(
                        this.rigPosition.x, 
                        this.waterLevel, 
                        this.rigPosition.z,
                        300
                    );
                    
                    // Wade sound when at surface
                    if (Math.abs(this.rigPosition.y - this.waterLevel) < 2 && 
                        Date.now() - this.lastWadeSound > 500) {
                        this.waterEffects.playWadeSound();
                        this.lastWadeSound = Date.now();
                    }
                }
            }
        } else {
            // Normal jumping when not in water
            if ((this.keys[' '] || this.keys['space']) && !this.isJumping && this.onGround) {
                this.yVelocity = this.jumpSpeed;
                this.isJumping = true;
            }
        }

        // Gravity (reduced in water)
        const gravityMultiplier = this.inWater ? 0.3 : 1;
        this.yVelocity -= this.gravity * gravityMultiplier * frameScale;
        this.rigPosition.y += this.yVelocity * frameScale;

        // Ground collision and base height
        if (groundPoint && !this.inWater) {
            const groundHeight = groundPoint.y + this.eyeHeight;
            if (this.rigPosition.y <= groundHeight) {
                this.rigPosition.y = groundHeight;
                this.yVelocity = 0;
                this.isJumping = false;
                this.onGround = true;
            } else {
                this.onGround = false;
            }
        } else if (this.inWater && groundPoint) {
            // Still check ground collision in water but with different physics
            const groundHeight = groundPoint.y + 1; // Lower height in water
            if (this.rigPosition.y <= groundHeight) {
                this.rigPosition.y = groundHeight;
                this.yVelocity = Math.max(0, this.yVelocity); // Can still push up from bottom
                this.onGround = true;
            } else {
                this.onGround = false;
            }
        }

        // No head bobbing: use rig position directly for a stable view
        this.camera.position.copy(this.rigPosition);
        this.camera.rotation.z = 0;

        // FOV sprint effect
        if (this.baseFov != null && typeof this.camera.updateProjectionMatrix === 'function') {
            const desiredFov = this.isSprinting ? this.baseFov + 5 : this.baseFov;
            const fovLerp = 1 - Math.pow(1 - 0.1, frameScale);
            this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, desiredFov, fovLerp);
            this.camera.updateProjectionMatrix();
        }
    }
}