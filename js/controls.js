export class PlayerControls {
    constructor(camera, terrain) {
        this.camera = camera;
        this.terrain = terrain;
        this.keys = {};
        this.playerSpeed = 0.3;
        this.jumpSpeed = 0.5;
        this.yVelocity = 0;
        this.isJumping = false;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.setupEventListeners();
        this.camera.position.set(0, 10, 30);
        this.camera.lookAt(0, 0, 0);
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
        
        document.addEventListener('mousemove', (e) => {
            this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
        });
    }

    update() {
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        
        const right = new THREE.Vector3();
        right.crossVectors(forward, new THREE.Vector3(0, 1, 0));

        if (this.keys['w']) this.camera.position.addScaledVector(forward, this.playerSpeed);
        if (this.keys['s']) this.camera.position.addScaledVector(forward, -this.playerSpeed);
        if (this.keys['a']) this.camera.position.addScaledVector(right, -this.playerSpeed);
        if (this.keys['d']) this.camera.position.addScaledVector(right, this.playerSpeed);
        
        if (this.keys[' '] && !this.isJumping) {
            this.yVelocity = this.jumpSpeed;
            this.isJumping = true;
        }
        
        this.yVelocity -= 0.02;
        this.camera.position.y += this.yVelocity;
        
        const raycaster = new THREE.Raycaster();
        raycaster.set(this.camera.position, new THREE.Vector3(0, -1, 0));
        const intersects = raycaster.intersectObject(this.terrain.mesh);
        if (intersects.length > 0) {
            const groundHeight = intersects[0].point.y + 5;
            if (this.camera.position.y < groundHeight) {
                this.camera.position.y = groundHeight;
                this.yVelocity = 0;
                this.isJumping = false;
            }
        }

        this.camera.rotation.y = -this.mouseX * Math.PI;
        this.camera.rotation.x = this.mouseY * Math.PI / 4;
    }
}