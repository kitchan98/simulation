export class Environment {
    constructor(scene, terrainSize) {
        this.scene = scene;
        this.terrainSize = terrainSize;
        this.timeOfDay = 12;
        this.sunLight = null;
        this.ambientLight = null;
        this.trees = [];
        this.clouds = [];
        this.birds = [];
        
        this.setupLighting();
        this.setupFog();
    }

    setupLighting() {
        this.sunLight = new THREE.DirectionalLight(0xffffff, 1);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.camera.left = -50;
        this.sunLight.shadow.camera.right = 50;
        this.sunLight.shadow.camera.top = 50;
        this.sunLight.shadow.camera.bottom = -50;
        this.sunLight.shadow.camera.near = 0.1;
        this.sunLight.shadow.camera.far = 200;
        this.scene.add(this.sunLight);

        this.ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(this.ambientLight);
    }

    setupFog() {
        this.scene.fog = new THREE.Fog(0x87CEEB, 10, 260);
    }

    createTree(x, z, terrainHeight) {
        const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, 4);
        const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.castShadow = true;
        trunk.receiveShadow = true;

        const leavesGeometry = new THREE.SphereGeometry(2.5, 8, 6);
        const leavesMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves.position.y = 3;
        leaves.castShadow = true;
        leaves.receiveShadow = true;

        const tree = new THREE.Group();
        tree.add(trunk);
        tree.add(leaves);
        
        tree.position.set(x, terrainHeight + 2, z);
        tree.scale.y = 0.8 + Math.random() * 0.4;
        tree.rotation.y = Math.random() * Math.PI * 2;
        
        this.trees.push(tree);
        this.scene.add(tree);
        return tree;
    }

    createForest(count, getTerrainHeight) {
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * this.terrainSize * 0.8;
            const z = (Math.random() - 0.5) * this.terrainSize * 0.8;
            const height = getTerrainHeight(x, z);
            this.createTree(x, z, height);
        }
    }

    createCloud() {
        const cloud = new THREE.Group();
        const cloudMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });
        
        for (let i = 0; i < 5; i++) {
            const puffGeometry = new THREE.SphereGeometry(2 + Math.random() * 2, 8, 6);
            const puff = new THREE.Mesh(puffGeometry, cloudMaterial);
            puff.position.set(
                Math.random() * 6 - 3,
                Math.random() * 2,
                Math.random() * 6 - 3
            );
            cloud.add(puff);
        }
        
        cloud.position.set(
            (Math.random() - 0.5) * this.terrainSize,
            30 + Math.random() * 20,
            (Math.random() - 0.5) * this.terrainSize
        );
        cloud.userData = {
            speed: 0.05 + Math.random() * 0.1,
            initialX: cloud.position.x
        };
        
        this.clouds.push(cloud);
        this.scene.add(cloud);
        return cloud;
    }

    createBird() {
        const birdGroup = new THREE.Group();
        
        const bodyGeo = new THREE.SphereGeometry(0.15, 8, 6);
        bodyGeo.scale(1.5, 1, 1);
        const birdMat = new THREE.MeshLambertMaterial({ color: 0x4A4A4A });
        const body = new THREE.Mesh(bodyGeo, birdMat);
        birdGroup.add(body);
        
        const wingGeo = new THREE.PlaneGeometry(0.8, 0.3);
        const wing1 = new THREE.Mesh(wingGeo, birdMat);
        wing1.position.set(0, 0, -0.3);
        wing1.rotation.x = Math.PI / 6;
        birdGroup.add(wing1);
        const wing2 = new THREE.Mesh(wingGeo, birdMat);
        wing2.position.set(0, 0, 0.3);
        wing2.rotation.x = -Math.PI / 6;
        birdGroup.add(wing2);
        
        birdGroup.position.set(
            (Math.random() - 0.5) * this.terrainSize,
            20 + Math.random() * 30,
            (Math.random() - 0.5) * this.terrainSize
        );
        
        birdGroup.userData = {
            speed: 0.3 + Math.random() * 0.2,
            amplitude: Math.random() * 10,
            phase: Math.random() * Math.PI * 2,
            wingPhase: 0
        };
        
        this.birds.push(birdGroup);
        this.scene.add(birdGroup);
        return birdGroup;
    }

    populateSky(cloudCount = 10, birdCount = 15) {
        for (let i = 0; i < cloudCount; i++) {
            this.createCloud();
        }
        for (let i = 0; i < birdCount; i++) {
            this.createBird();
        }
    }

    updateTimeOfDay(deltaTime) {
        this.timeOfDay += 0.002;
        if (this.timeOfDay > 24) this.timeOfDay = 0;
        
        const sunAngle = (this.timeOfDay / 24) * Math.PI * 2 - Math.PI / 2;
        this.sunLight.position.set(
            Math.cos(sunAngle) * 50,
            Math.sin(sunAngle) * 50,
            0
        );
        
        let skyColor;
        if (this.timeOfDay < 6 || this.timeOfDay > 18) {
            // Night: slightly brighter deep blue for visibility
            skyColor = new THREE.Color(0x162a56);
            this.sunLight.intensity = 0.2;
            this.ambientLight.intensity = 0.35;
        } else if (this.timeOfDay < 8 || this.timeOfDay > 16) {
            // Dawn/Dusk: remove orange tint; use cool twilight blue
            skyColor = new THREE.Color(0x6b8ecf);
            this.sunLight.intensity = 0.7;
            this.ambientLight.intensity = 0.4;
        } else {
            // Day
            skyColor = new THREE.Color(0x87CEEB);
            this.sunLight.intensity = 1;
            this.ambientLight.intensity = 0.5;
        }
        this.scene.background = skyColor;
        this.scene.fog.color = skyColor;
        
        const hours = Math.floor(this.timeOfDay);
        const minutes = Math.floor((this.timeOfDay - hours) * 60);
        document.getElementById('timeDisplay').textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    animateClouds() {
        this.clouds.forEach(cloud => {
            cloud.position.x += cloud.userData.speed;
            if (cloud.position.x > this.terrainSize / 2) {
                cloud.position.x = -this.terrainSize / 2;
            }
        });
    }

    animateBirds(deltaTime) {
        const time = Date.now() * 0.001;
        this.birds.forEach((bird, i) => {
            bird.position.x += bird.userData.speed;
            bird.position.y = 25 + Math.sin(time + bird.userData.phase) * bird.userData.amplitude;
            
            if (bird.position.x > this.terrainSize / 2) {
                bird.position.x = -this.terrainSize / 2;
            }
            
            bird.userData.wingPhase += deltaTime * 8;
            const wings = bird.children.filter(child => child.geometry.parameters && child.geometry.parameters.width === 0.8);
            wings.forEach((wing, index) => {
                const flapAngle = Math.sin(bird.userData.wingPhase) * 0.5;
                wing.rotation.z = index === 0 ? flapAngle : -flapAngle;
                wing.rotation.x = index === 0 ? Math.PI / 6 : -Math.PI / 6;
            });
            
            bird.rotation.z = Math.sin(time * 2 + i) * 0.2;
            bird.rotation.y = Math.atan2(bird.userData.speed * Math.sin(time * 0.5), bird.userData.speed);
        });
    }

    animateTrees() {
        this.trees.forEach((tree, i) => {
            const leaves = tree.children[1];
            leaves.rotation.x = Math.sin(Date.now() * 0.001 + i) * 0.05;
            leaves.rotation.z = Math.cos(Date.now() * 0.001 + i) * 0.05;
        });
    }

    update(deltaTime) {
        this.updateTimeOfDay(deltaTime);
        this.animateClouds();
        this.animateBirds(deltaTime);
        this.animateTrees();
    }
}