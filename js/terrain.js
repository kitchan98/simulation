export class Terrain {
    constructor(size = 200, segments = 100) {
        this.size = size;
        this.segments = segments;
        this.mesh = null;
        this.water = null;
        this.createTerrain();
        this.createWater();
    }

    createTerrain() {
        const geometry = new THREE.PlaneGeometry(this.size, this.size, this.segments, this.segments);
        
        // Add hills and valleys
        const vertices = geometry.attributes.position.array;
        for (let i = 0; i < vertices.length; i += 3) {
            const x = vertices[i];
            const y = vertices[i + 1];
            vertices[i + 2] = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 5 + 
                              Math.sin(x * 0.02) * 3 +
                              (Math.random() - 0.5) * 0.5;
        }
        geometry.computeVertexNormals();

        const material = new THREE.MeshLambertMaterial({ 
            color: 0x3a5f3a,
            side: THREE.DoubleSide
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.rotation.x = -Math.PI / 2;
        this.mesh.receiveShadow = true;
    }

    createWater() {
        const geometry = new THREE.PlaneGeometry(this.size, this.size);
        const material = new THREE.MeshPhongMaterial({
            color: 0x006994,
            transparent: true,
            opacity: 0.6,
            shininess: 100,
            reflectivity: 0.6
        });
        
        this.water = new THREE.Mesh(geometry, material);
        this.water.rotation.x = -Math.PI / 2;
        this.water.position.y = -2;
    }

    getHeight(x, z) {
        const raycaster = new THREE.Raycaster();
        raycaster.set(new THREE.Vector3(x, 100, z), new THREE.Vector3(0, -1, 0));
        const intersects = raycaster.intersectObject(this.mesh);
        if (intersects.length > 0) {
            return intersects[0].point.y;
        }
        return 0;
    }

    animateWater(time) {
        this.water.position.y = -2 + Math.sin(time * 0.001) * 0.2;
    }

    addToScene(scene) {
        scene.add(this.mesh);
        scene.add(this.water);
    }
}