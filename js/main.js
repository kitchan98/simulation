import { Terrain } from './terrain.js';
import { Environment } from './environment.js';
import { AnimalFactory } from './animals.js';
import { AnimalBehaviors } from './behaviors.js';
import { PlayerControls } from './controls.js';
import { WaterEffects } from './water-effects.js';

class NatureSimulation {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderer.domElement);

        this.animals = [];
        this.waterEffects = null;
        this.lastTime = Date.now();
        
        this.init();
        this.animate();
    }

    init() {
        // Expanded world size from 200 to 500
        this.terrain = new Terrain(500, 150);
        this.terrain.addToScene(this.scene);
        
        // Adjust fog for larger world
        this.scene.fog = new THREE.Fog(0x87CEEB, 20, 400);
        
        this.environment = new Environment(this.scene, this.terrain.size);
        this.environment.createForest(250, (x, z) => this.terrain.getHeight(x, z));
        this.environment.populateSky(25, 30);
        
        // Initialize water effects
        this.waterEffects = new WaterEffects(this.scene);
        
        // Pass water effects to player controls
        this.controls = new PlayerControls(this.camera, this.terrain, this.waterEffects);
        
        this.populateAnimals();
        
        window.addEventListener('resize', () => this.onWindowResize());
    }


    populateAnimals() {
        const terrainSize = this.terrain.size;
        
        // More animals for larger world
        for (let i = 0; i < 15; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.8;
            const z = (Math.random() - 0.5) * terrainSize * 0.8;
            
            // Avoid placing animals in lakes
            const lakeInfo = this.terrain.isInLake(x, z);
            if (!lakeInfo.inLake) {
                const deer = AnimalFactory.createDeer(x, z, this.terrain.getHeight(x, z));
                this.animals.push(deer);
                this.scene.add(deer);
            }
        }

        for (let i = 0; i < 25; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.8;
            const z = (Math.random() - 0.5) * terrainSize * 0.8;
            
            const lakeInfo = this.terrain.isInLake(x, z);
            if (!lakeInfo.inLake) {
                const rabbit = AnimalFactory.createRabbit(x, z, this.terrain.getHeight(x, z));
                this.animals.push(rabbit);
                this.scene.add(rabbit);
            }
        }

        for (let i = 0; i < 8; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.8;
            const z = (Math.random() - 0.5) * terrainSize * 0.8;
            
            const lakeInfo = this.terrain.isInLake(x, z);
            if (!lakeInfo.inLake) {
                const fox = AnimalFactory.createFox(x, z, this.terrain.getHeight(x, z));
                this.animals.push(fox);
                this.scene.add(fox);
            }
        }

        for (let i = 0; i < 5; i++) {
            const x = (Math.random() - 0.5) * terrainSize * 0.8;
            const z = (Math.random() - 0.5) * terrainSize * 0.8;
            
            const lakeInfo = this.terrain.isInLake(x, z);
            if (!lakeInfo.inLake) {
                const bear = AnimalFactory.createBear(x, z, this.terrain.getHeight(x, z));
                this.animals.push(bear);
                this.scene.add(bear);
            }
        }

        // Multiple wolf packs for larger world
        for (let pack = 0; pack < 3; pack++) {
            const packX = (Math.random() - 0.5) * terrainSize * 0.6;
            const packZ = (Math.random() - 0.5) * terrainSize * 0.6;
            
            for (let i = 0; i < 4; i++) {
                const x = packX + (Math.random() - 0.5) * 30;
                const z = packZ + (Math.random() - 0.5) * 30;
                
                const lakeInfo = this.terrain.isInLake(x, z);
                if (!lakeInfo.inLake) {
                    const wolf = AnimalFactory.createWolf(x, z, this.terrain.getHeight(x, z));
                    this.animals.push(wolf);
                    this.scene.add(wolf);
                }
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const currentTime = Date.now();
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        this.environment.update(deltaTime);
        this.terrain.animateWater(currentTime);
        
        // Update water effects
        this.waterEffects.update(deltaTime);
        
        // Pass terrain and water effects to animal behaviors
        AnimalBehaviors.updateAll(
            this.animals, 
            deltaTime, 
            (x, z) => this.terrain.getHeight(x, z),
            this.terrain.size,
            this.terrain,
            this.waterEffects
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