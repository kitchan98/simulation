export class AnimalBehaviors {
    static updateDeer(deer, deltaTime, animals, getTerrainHeight) {
        const data = deer.userData;
        data.stateTimer += deltaTime;
        
        const threats = animals.filter(a => 
            (a.userData.type === 'wolf' || a.userData.type === 'bear') &&
            deer.position.distanceTo(a.position) < 30
        );
        
        if (threats.length > 0) {
            data.state = 'alert';
            data.stateTimer = 0;
            const threat = threats[0];
            const escapeDir = new THREE.Vector3();
            escapeDir.subVectors(deer.position, threat.position).normalize();
            data.direction = Math.atan2(escapeDir.z, escapeDir.x);
            data.speed = 0.25;
        }
        
        switch (data.state) {
            case 'walking':
                data.walkCycle += deltaTime * 3;
                deer.position.x += Math.cos(data.direction) * data.speed;
                deer.position.z += Math.sin(data.direction) * data.speed;
                
                const turnSpeed = 2;
                const angleDiff = data.targetDirection - data.direction;
                data.direction += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnSpeed * deltaTime);
                
                deer.rotation.y = data.direction - Math.PI / 2;
                
                if (data.legs) {
                    data.legs.forEach((leg, i) => {
                        const phase = i < 2 ? 0 : Math.PI;
                        const side = i % 2 === 0 ? 1 : -1;
                        leg.rotation.x = Math.sin(data.walkCycle * 2 + phase) * 0.3 * side;
                    });
                }
                
                if (data.stateTimer > 5 + Math.random() * 10) {
                    data.state = Math.random() > 0.7 ? 'grazing' : 'walking';
                    data.stateTimer = 0;
                    data.targetDirection = data.direction + (Math.random() - 0.5) * Math.PI / 2;
                }
                break;
                
            case 'grazing':
                const neck = deer.children.find(child => child.position.x === 2 && child.position.y === 0.8);
                if (neck) {
                    neck.rotation.z = -Math.PI / 3 - Math.sin(data.stateTimer * 2) * 0.1;
                }
                
                if (data.stateTimer > 3 + Math.random() * 5) {
                    data.state = 'walking';
                    data.stateTimer = 0;
                    if (neck) neck.rotation.z = -Math.PI / 6;
                }
                break;
                
            case 'alert':
                data.speed = Math.max(0.08, data.speed * 0.95);
                
                if (data.stateTimer > 2) {
                    data.state = 'walking';
                    data.speed = 0.08;
                }
                break;
        }
        
        deer.position.y = getTerrainHeight(deer.position.x, deer.position.z) + 2.6;
    }

    static updateRabbit(rabbit, deltaTime, animals, getTerrainHeight) {
        const data = rabbit.userData;
        
        const foxes = animals.filter(a => 
            a.userData.type === 'fox' &&
            rabbit.position.distanceTo(a.position) < 15
        );
        
        if (foxes.length > 0) {
            data.state = 'alert';
            data.alertLevel = 1;
        } else {
            data.alertLevel = Math.max(0, data.alertLevel - deltaTime);
        }
        
        switch (data.state) {
            case 'idle':
                const nose = rabbit.children.find(child => child.material.color.getHex() === 0xFFC0CB);
                if (nose) {
                    nose.scale.setScalar(1 + Math.sin(Date.now() * 0.01) * 0.1);
                }
                
                if (Math.random() < 0.01 || data.alertLevel > 0) {
                    data.state = data.alertLevel > 0 ? 'hopping' : 
                                Math.random() > 0.5 ? 'hopping' : 'feeding';
                    data.hopPhase = 0;
                }
                break;
                
            case 'hopping':
                data.hopPhase += deltaTime * 8;
                const hopHeight = Math.max(0, Math.sin(data.hopPhase) * 1.2);
                
                if (hopHeight > 0) {
                    const hopSpeed = data.alertLevel > 0 ? 0.4 : 0.2;
                    rabbit.position.x += Math.cos(data.direction) * hopSpeed;
                    rabbit.position.z += Math.sin(data.direction) * hopSpeed;
                }
                
                rabbit.position.y = getTerrainHeight(rabbit.position.x, rabbit.position.z) + 0.4 + hopHeight;
                rabbit.rotation.y = data.direction - Math.PI / 2;
                
                rabbit.children.forEach(child => {
                    if (child.geometry && child.geometry.parameters.radius === 0.08) {
                        child.rotation.z = -0.2 + Math.sin(data.hopPhase) * 0.3;
                    }
                });
                
                if (data.hopPhase > Math.PI) {
                    data.state = 'idle';
                    data.direction += (Math.random() - 0.5) * Math.PI / 2;
                    if (data.alertLevel > 0 && Math.random() > 0.3) {
                        data.state = 'hopping';
                        data.hopPhase = 0;
                    }
                }
                break;
                
            case 'feeding':
                data.feedTimer += deltaTime;
                rabbit.rotation.x = Math.sin(data.feedTimer * 3) * 0.2;
                
                if (data.feedTimer > 2 + Math.random() * 3) {
                    data.state = 'idle';
                    data.feedTimer = 0;
                    rabbit.rotation.x = 0;
                }
                break;
        }
    }

    static updateFox(fox, deltaTime, animals, getTerrainHeight) {
        const data = fox.userData;
        
        switch (data.state) {
            case 'prowling':
                fox.position.x += Math.cos(data.direction) * data.speed;
                fox.position.z += Math.sin(data.direction) * data.speed;
                fox.rotation.y = data.direction - Math.PI / 2;
                
                const tail = fox.children.find(child => 
                    child.position.x === -1.5 && child.geometry.parameters.height === 1.8
                );
                if (tail) {
                    tail.rotation.z = Math.PI / 3 + Math.sin(Date.now() * 0.003) * 0.2;
                }
                
                const prey = animals.filter(a => 
                    a.userData.type === 'rabbit' &&
                    fox.position.distanceTo(a.position) < 20
                );
                
                if (prey.length > 0) {
                    data.state = 'stalking';
                    data.huntTarget = prey[0];
                    data.stalkTimer = 0;
                }
                
                if (Math.random() < 0.005) {
                    data.direction += (Math.random() - 0.5) * Math.PI / 3;
                }
                break;
                
            case 'stalking':
                if (!data.huntTarget || data.huntTarget.position.distanceTo(fox.position) > 30) {
                    data.state = 'prowling';
                    data.huntTarget = null;
                    break;
                }
                
                data.stalkTimer += deltaTime;
                
                const toTarget = new THREE.Vector3();
                toTarget.subVectors(data.huntTarget.position, fox.position).normalize();
                data.direction = Math.atan2(toTarget.z, toTarget.x);
                
                const distance = fox.position.distanceTo(data.huntTarget.position);
                data.speed = distance > 5 ? 0.08 : 0.03;
                
                fox.position.x += Math.cos(data.direction) * data.speed;
                fox.position.z += Math.sin(data.direction) * data.speed;
                fox.rotation.y = data.direction - Math.PI / 2;
                
                fox.position.y = getTerrainHeight(fox.position.x, fox.position.z) + 0.7;
                
                if (distance < 3) {
                    data.state = 'pouncing';
                }
                break;
                
            case 'pouncing':
                data.speed = 0.4;
                fox.position.x += Math.cos(data.direction) * data.speed;
                fox.position.z += Math.sin(data.direction) * data.speed;
                
                setTimeout(() => {
                    data.state = 'prowling';
                    data.speed = 0.12;
                    data.huntTarget = null;
                }, 500);
                break;
        }
        
        if (data.state !== 'stalking') {
            fox.position.y = getTerrainHeight(fox.position.x, fox.position.z) + 1;
        }
    }

    static updateBear(bear, deltaTime, getTerrainHeight) {
        const data = bear.userData;
        
        switch (data.state) {
            case 'foraging':
                bear.position.x += Math.cos(data.direction) * data.speed;
                bear.position.z += Math.sin(data.direction) * data.speed;
                bear.rotation.y = data.direction - Math.PI / 2;
                
                const head = bear.children.find(child => 
                    child.position.x === 1.8 && child.position.y === 0.5
                );
                if (head) {
                    head.rotation.x = Math.sin(Date.now() * 0.002) * 0.1;
                }
                
                if (Math.random() < 0.003) {
                    data.state = 'standing';
                    data.standProgress = 0;
                } else if (Math.random() < 0.008) {
                    data.direction += (Math.random() - 0.5) * Math.PI / 4;
                }
                break;
                
            case 'standing':
                data.standProgress = Math.min(1, data.standProgress + deltaTime);
                
                bear.rotation.x = data.standProgress * 0.3;
                bear.position.y = getTerrainHeight(bear.position.x, bear.position.z) + 
                                 1.8 + data.standProgress * 1.5;
                
                if (data.standProgress >= 1 && Math.random() < 0.02) {
                    data.state = 'foraging';
                    bear.rotation.x = 0;
                }
                break;
        }
        
        if (data.state === 'foraging') {
            bear.position.y = getTerrainHeight(bear.position.x, bear.position.z) + 1.8;
        }
    }

    static updateWolf(wolf, deltaTime, animals, getTerrainHeight) {
        const data = wolf.userData;
        
        const packLeaders = animals.filter(a => 
            a.userData.type === 'wolf' && 
            a.userData.packLeader &&
            a !== wolf &&
            wolf.position.distanceTo(a.position) < 50
        );
        
        switch (data.state) {
            case 'patrolling':
                if (!data.packLeader && packLeaders.length > 0) {
                    const leader = packLeaders[0];
                    const toLeader = new THREE.Vector3();
                    toLeader.subVectors(leader.position, wolf.position);
                    const distance = toLeader.length();
                    
                    if (distance > 10) {
                        toLeader.normalize();
                        data.direction = Math.atan2(toLeader.z, toLeader.x);
                        data.speed = 0.15;
                    } else {
                        data.speed = 0.1;
                    }
                }
                
                wolf.position.x += Math.cos(data.direction) * data.speed;
                wolf.position.z += Math.sin(data.direction) * data.speed;
                wolf.rotation.y = data.direction - Math.PI / 2;
                
                const tail = wolf.children.find(child => 
                    child.position.x === -1.8 && child.geometry.parameters.height === 1.5
                );
                if (tail) {
                    tail.rotation.z = Math.PI / 3 - (data.packLeader ? 0.3 : 0);
                }
                
                if (Math.random() < 0.002 && data.packLeader) {
                    data.state = 'howling';
                    data.howlTimer = 0;
                } else if (Math.random() < 0.01) {
                    data.direction += (Math.random() - 0.5) * Math.PI / 4;
                }
                break;
                
            case 'howling':
                data.howlTimer += deltaTime;
                
                wolf.rotation.x = -0.3 * Math.min(1, data.howlTimer * 2);
                
                if (data.howlTimer === deltaTime) {
                    animals.forEach(a => {
                        if (a.userData.type === 'wolf' && 
                            a !== wolf && 
                            wolf.position.distanceTo(a.position) < 50 &&
                            Math.random() > 0.3) {
                            setTimeout(() => {
                                a.userData.state = 'howling';
                                a.userData.howlTimer = 0;
                            }, Math.random() * 2000);
                        }
                    });
                }
                
                if (data.howlTimer > 3) {
                    data.state = 'patrolling';
                    wolf.rotation.x = 0;
                }
                break;
        }
        
        wolf.position.y = getTerrainHeight(wolf.position.x, wolf.position.z) + 1.4;
    }

    static updateAll(animals, deltaTime, getTerrainHeight, terrainSize) {
        animals.forEach(animal => {
            const data = animal.userData;
            
            switch (data.type) {
                case 'deer':
                    this.updateDeer(animal, deltaTime, animals, getTerrainHeight);
                    break;
                case 'rabbit':
                    this.updateRabbit(animal, deltaTime, animals, getTerrainHeight);
                    break;
                case 'fox':
                    this.updateFox(animal, deltaTime, animals, getTerrainHeight);
                    break;
                case 'bear':
                    this.updateBear(animal, deltaTime, getTerrainHeight);
                    break;
                case 'wolf':
                    this.updateWolf(animal, deltaTime, animals, getTerrainHeight);
                    break;
            }
            
            const maxDist = terrainSize * 0.45;
            if (Math.abs(animal.position.x) > maxDist || Math.abs(animal.position.z) > maxDist) {
                data.direction = data.direction + Math.PI;
                animal.position.x = Math.max(-maxDist, Math.min(maxDist, animal.position.x));
                animal.position.z = Math.max(-maxDist, Math.min(maxDist, animal.position.z));
            }
        });
    }
}