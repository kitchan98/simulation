import { Terrain } from './terrain.js';
import { Environment } from './environment.js';
import { AnimalFactory } from './animals.js';
import { AnimalBehaviors } from './behaviors.js';
import { PlayerControls } from './controls.js';

class NatureSimulation {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderer.domElement);

        this.animals = [];
        this.lastTime = Date.now();
        
        this.init();
        this.animate();
    }

    init() {
        this.terrain = new Terrain(200, 100);
        this.terrain.addToScene(this.scene);
        
        this.environment = new Environment(this.scene, this.terrain.size);
        this.environment.createForest(100, (x, z) => this.terrain.getHeight(x, z));
        this.environment.populateSky(10, 15);
        
        this.controls = new PlayerControls(this.camera, this.terrain);
        
        this.populateAnimals();
        
        window.addEventListener('resize', () => this.onWindowResize());
    }

    populateAnimals() {
        const terrainSize = this.terrain.size;
        
        for (let i = 0; i < 6; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.7;
            const z = (Math.random() - 0.5) * terrainSize * 0.7;
            const deer = AnimalFactory.createDeer(x, z, this.terrain.getHeight(x, z));
            this.animals.push(deer);
            this.scene.add(deer);
        }

        for (let i = 0; i < 10; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.7;
            const z = (Math.random() - 0.5) * terrainSize * 0.7;
            const rabbit = AnimalFactory.createRabbit(x, z, this.terrain.getHeight(x, z));
            this.animals.push(rabbit);
            this.scene.add(rabbit);
        }

        for (let i = 0; i < 3; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.7;
            const z = (Math.random() - 0.5) * terrainSize * 0.7;
            const fox = AnimalFactory.createFox(x, z, this.terrain.getHeight(x, z));
            this.animals.push(fox);
            this.scene.add(fox);
        }

        for (let i = 0; i < 2; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.7;
            const z = (Math.random() - 0.5) * terrainSize * 0.7;
            const bear = AnimalFactory.createBear(x, z, this.terrain.getHeight(x, z));
            this.animals.push(bear);
            this.scene.add(bear);
        }

        const packX = (Math.random() - 0.5) * terrainSize * 0.5;
        const packZ = (Math.random() - 0.5) * terrainSize * 0.5;
        for (let i = 0; i < 4; i++) {
            const x = packX + (Math.random() - 0.5) * 20;
            const z = packZ + (Math.random() - 0.5) * 20;
            const wolf = AnimalFactory.createWolf(x, z, this.terrain.getHeight(x, z));
            this.animals.push(wolf);
            this.scene.add(wolf);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const currentTime = Date.now();
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        this.environment.update(deltaTime);
        this.terrain.animateWater(currentTime);
        
        AnimalBehaviors.updateAll(
            this.animals, 
            deltaTime, 
            (x, z) => this.terrain.getHeight(x, z),
            this.terrain.size
        );
        
        this.controls.update();
        
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new NatureSimulation();
});