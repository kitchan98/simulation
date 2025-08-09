export class Terrain {
    constructor(size = 200, segments = 100) {
        this.size = size;
        this.segments = segments;
        this.mesh = null;
        this.water = null;
        this.lakes = [];
        this.lakeBodies = [];
        this.createTerrain();
        this.createWater();
        this.createLakes();
    }

    createTerrain() {
        const geometry = new THREE.PlaneGeometry(this.size, this.size, this.segments, this.segments);
        
        // Add mountains, hills and valleys
        const vertices = geometry.attributes.position.array;
        
        // Define mountain peaks - scaled for larger world
        const mountainPeaks = [
            { x: -100, y: 80, height: 35, radius: 50 },
            { x: 120, y: -100, height: 30, radius: 45 },
            { x: -150, y: -120, height: 28, radius: 40 },
            { x: 80, y: 150, height: 32, radius: 48 },
            { x: 180, y: 60, height: 25, radius: 35 },
            { x: -80, y: 140, height: 27, radius: 38 },
            { x: 0, y: -80, height: 20, radius: 30 }
        ];
        
        // Define lake locations (depressions in terrain) - more lakes for larger world
        this.lakeLocations = [
            { x: 50, y: 50, radius: 25, depth: 4, waterLevel: 2.5 },
            { x: -70, y: -50, radius: 20, depth: 3.5, waterLevel: 2 },
            { x: 150, y: 30, radius: 18, depth: 3, waterLevel: 2.2 },
            { x: -30, y: 100, radius: 22, depth: 3.8, waterLevel: 2.8 },
            { x: -120, y: 20, radius: 15, depth: 2.5, waterLevel: 1.8 },
            { x: 100, y: -60, radius: 17, depth: 3.2, waterLevel: 2.3 },
            { x: -180, y: -80, radius: 20, depth: 3.5, waterLevel: 2.5 }
        ];
        
        for (let i = 0; i < vertices.length; i += 3) {
            const x = vertices[i];
            const y = vertices[i + 1];
            
            // Base terrain with rolling hills
            let height = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 3 + 
                        Math.sin(x * 0.02) * 2 +
                        (Math.random() - 0.5) * 0.3;
            
            // Add mountain formations
            for (const peak of mountainPeaks) {
                const distance = Math.sqrt(
                    Math.pow(x - peak.x, 2) + 
                    Math.pow(y - peak.y, 2)
                );
                
                if (distance < peak.radius) {
                    // Mountain height falloff
                    const falloff = 1 - (distance / peak.radius);
                    const mountainHeight = peak.height * Math.pow(falloff, 1.5);
                    
                    // Add some noise for realistic mountain texture
                    const noise = (Math.random() - 0.5) * 2 * falloff;
                    
                    height = Math.max(height, mountainHeight + noise);
                }
            }
            
            // Carve out lake depressions
            for (const lake of this.lakeLocations) {
                const distance = Math.sqrt(
                    Math.pow(x - lake.x, 2) + 
                    Math.pow(y - lake.y, 2)
                );
                
                if (distance < lake.radius) {
                    const falloff = distance / lake.radius;
                    const lakeDepth = lake.depth * (1 - Math.pow(falloff, 2));
                    height = Math.min(height, lake.waterLevel - lakeDepth);
                }
            }
            
            // Add ridge formations between mountains
            const ridgeHeight1 = Math.max(0, 1 - Math.abs(x + 10) / 40) * 
                                Math.max(0, 1 - Math.abs(y - 5) / 60) * 12;
            const ridgeHeight2 = Math.max(0, 1 - Math.abs(x - 40) / 50) * 
                                Math.max(0, 1 - Math.abs(y + 10) / 40) * 10;
            
            height += ridgeHeight1 + ridgeHeight2;
            
            vertices[i + 2] = height;
        }
        geometry.computeVertexNormals();

        // Create material with vertex colors for elevation
        const material = new THREE.MeshLambertMaterial({ 
            vertexColors: true,
            side: THREE.DoubleSide
        });
        
        // Add vertex colors based on height
        const colors = new Float32Array(vertices.length);
        for (let i = 0; i < vertices.length; i += 3) {
            const height = vertices[i + 2];
            
            let r, g, b;
            if (height > 15) {
                // Snow cap (white)
                r = 0.95; g = 0.95; b = 0.95;
            } else if (height > 10) {
                // Rocky mountain (gray-brown)
                r = 0.5; g = 0.45; b = 0.4;
            } else if (height > 5) {
                // Mountain forest (dark green)
                r = 0.15; g = 0.3; b = 0.15;
            } else {
                // Grassland (green)
                r = 0.23; g = 0.37; b = 0.23;
            }
            
            // Add some variation
            const variation = (Math.random() - 0.5) * 0.1;
            colors[i] = Math.max(0, Math.min(1, r + variation));
            colors[i + 1] = Math.max(0, Math.min(1, g + variation));
            colors[i + 2] = Math.max(0, Math.min(1, b + variation));
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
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

    createLakes() {
        // Create individual lake water bodies
        for (const lake of this.lakeLocations) {
            const lakeGeometry = new THREE.CircleGeometry(lake.radius, 32);
            const lakeMaterial = new THREE.MeshPhongMaterial({
                color: 0x0077be,
                transparent: true,
                opacity: 0.7,
                shininess: 150,
                reflectivity: 0.8,
                side: THREE.DoubleSide
            });
            
            const lakeMesh = new THREE.Mesh(lakeGeometry, lakeMaterial);
            lakeMesh.rotation.x = -Math.PI / 2;
            lakeMesh.position.set(lake.x, lake.waterLevel, lake.y);
            
            this.lakeBodies.push({
                mesh: lakeMesh,
                baseY: lake.waterLevel,
                radius: lake.radius,
                x: lake.x,
                z: lake.y
            });
        }
    }

    animateWater(time) {
        // Animate ocean water
        this.water.position.y = -2 + Math.sin(time * 0.001) * 0.2;
        
        // Animate lake surfaces with gentle ripples
        this.lakeBodies.forEach((lake, index) => {
            const offset = index * Math.PI / 3;
            lake.mesh.position.y = lake.baseY + Math.sin(time * 0.0015 + offset) * 0.1;
            
            // Add subtle rotation for shimmer effect
            lake.mesh.rotation.z = Math.sin(time * 0.0008 + offset) * 0.01;
        });
    }

    addToScene(scene) {
        scene.add(this.mesh);
        scene.add(this.water);
        
        // Add lakes to scene
        this.lakeBodies.forEach(lake => {
            scene.add(lake.mesh);
        });
    }
    
    isInLake(x, z) {
        // Check if a position is in a lake
        for (const lake of this.lakeLocations) {
            const distance = Math.sqrt(
                Math.pow(x - lake.x, 2) + 
                Math.pow(z - lake.y, 2)
            );
            if (distance < lake.radius) {
                return { inLake: true, waterLevel: lake.waterLevel };
            }
        }
        return { inLake: false, waterLevel: null };
    }
}