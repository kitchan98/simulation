export class AnimalFactory {
    static createDeer(x, z, terrainHeight) {
        const deer = new THREE.Group();
        
        const torsoGeometry = new THREE.SphereGeometry(1, 16, 12);
        torsoGeometry.scale(2.2, 1.2, 1);
        const bodyMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x8B6F47,
            flatShading: false
        });
        const torso = new THREE.Mesh(torsoGeometry, bodyMaterial);
        torso.castShadow = true;
        torso.receiveShadow = true;
        deer.add(torso);
        
        const chestGeometry = new THREE.SphereGeometry(0.8, 12, 8);
        chestGeometry.scale(1.2, 1.3, 1);
        const chest = new THREE.Mesh(chestGeometry, bodyMaterial);
        chest.position.set(1.5, 0.2, 0);
        chest.castShadow = true;
        deer.add(chest);
        
        const neckGeometry = new THREE.CylinderGeometry(0.4, 0.6, 1.5, 8);
        const neck = new THREE.Mesh(neckGeometry, bodyMaterial);
        neck.position.set(2, 0.8, 0);
        neck.rotation.z = -Math.PI / 6;
        neck.castShadow = true;
        deer.add(neck);
        
        const headGeometry = new THREE.SphereGeometry(0.5, 12, 8);
        headGeometry.scale(1.4, 1, 0.8);
        const head = new THREE.Mesh(headGeometry, bodyMaterial);
        head.position.set(2.5, 1.5, 0);
        head.castShadow = true;
        deer.add(head);
        
        const snoutGeometry = new THREE.CylinderGeometry(0.2, 0.3, 0.5, 6);
        const snout = new THREE.Mesh(snoutGeometry, bodyMaterial);
        snout.position.set(3, 1.4, 0);
        snout.rotation.z = -Math.PI / 2;
        deer.add(snout);
        
        const earGeometry = new THREE.ConeGeometry(0.2, 0.5, 6);
        const earMaterial = new THREE.MeshLambertMaterial({ color: 0x4A3C28 });
        const ear1 = new THREE.Mesh(earGeometry, earMaterial);
        ear1.position.set(2.3, 2, -0.3);
        ear1.rotation.z = -0.5;
        deer.add(ear1);
        const ear2 = new THREE.Mesh(earGeometry, earMaterial);
        ear2.position.set(2.3, 2, 0.3);
        ear2.rotation.z = -0.5;
        deer.add(ear2);
        
        if (Math.random() > 0.5) {
            const antlerMaterial = new THREE.MeshLambertMaterial({ color: 0x3E2723 });
            const beam1Geo = new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6);
            const beam1 = new THREE.Mesh(beam1Geo, antlerMaterial);
            beam1.position.set(2.4, 2.3, -0.2);
            beam1.rotation.z = -0.4;
            deer.add(beam1);
            const beam2 = new THREE.Mesh(beam1Geo, antlerMaterial);
            beam2.position.set(2.4, 2.3, 0.2);
            beam2.rotation.z = -0.4;
            deer.add(beam2);
            
            const tineGeo = new THREE.CylinderGeometry(0.05, 0.08, 0.5, 5);
            for (let i = 0; i < 3; i++) {
                const tine1 = new THREE.Mesh(tineGeo, antlerMaterial);
                tine1.position.set(2.6 + i * 0.2, 2.7 + i * 0.3, -0.2);
                tine1.rotation.z = -0.6 - i * 0.1;
                deer.add(tine1);
                const tine2 = new THREE.Mesh(tineGeo, antlerMaterial);
                tine2.position.set(2.6 + i * 0.2, 2.7 + i * 0.3, 0.2);
                tine2.rotation.z = -0.6 - i * 0.1;
                deer.add(tine2);
            }
        }
        
        const createLeg = (x, z, side) => {
            const leg = new THREE.Group();
            
            const upperLegGeo = new THREE.CylinderGeometry(0.18, 0.25, 1.2, 8);
            const upperLeg = new THREE.Mesh(upperLegGeo, bodyMaterial);
            upperLeg.position.y = -0.6;
            leg.add(upperLeg);
            
            const kneeGeo = new THREE.SphereGeometry(0.15, 8, 6);
            const knee = new THREE.Mesh(kneeGeo, bodyMaterial);
            knee.position.y = -1.2;
            leg.add(knee);
            
            const lowerLegGeo = new THREE.CylinderGeometry(0.12, 0.18, 1.3, 8);
            const lowerLeg = new THREE.Mesh(lowerLegGeo, bodyMaterial);
            lowerLeg.position.y = -1.85;
            leg.add(lowerLeg);
            
            const hoofGeo = new THREE.CylinderGeometry(0.15, 0.12, 0.2, 8);
            const hoofMat = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });
            const hoof = new THREE.Mesh(hoofGeo, hoofMat);
            hoof.position.y = -2.6;
            leg.add(hoof);
            
            leg.position.set(x, 0, z);
            leg.userData = { side: side };
            return leg;
        };
        
        const frontLeft = createLeg(1.3, -0.4, 'frontLeft');
        const frontRight = createLeg(1.3, 0.4, 'frontRight');
        const backLeft = createLeg(-1.3, -0.4, 'backLeft');
        const backRight = createLeg(-1.3, 0.4, 'backRight');
        
        deer.add(frontLeft, frontRight, backLeft, backRight);
        deer.userData.legs = [frontLeft, frontRight, backLeft, backRight];
        
        const tailGeo = new THREE.CylinderGeometry(0.1, 0.2, 0.6, 6);
        const tail = new THREE.Mesh(tailGeo, bodyMaterial);
        tail.position.set(-2, 0.3, 0);
        tail.rotation.z = Math.PI / 4;
        deer.add(tail);
        
        deer.position.set(x, terrainHeight + 2.6, z);
        deer.userData.type = 'deer';
        deer.userData.speed = 0.08;
        deer.userData.direction = Math.random() * Math.PI * 2;
        deer.userData.state = 'walking';
        deer.userData.stateTimer = 0;
        deer.userData.walkCycle = 0;
        deer.userData.targetDirection = deer.userData.direction;
        
        return deer;
    }

    static createRabbit(x, z, terrainHeight) {
        const rabbit = new THREE.Group();
        
        const bodyGeometry = new THREE.SphereGeometry(0.35, 12, 8);
        bodyGeometry.scale(1.3, 1, 1);
        const furColors = [0x8B7355, 0x6B5D54, 0xA0826D];
        const bodyMaterial = new THREE.MeshLambertMaterial({ 
            color: furColors[Math.floor(Math.random() * furColors.length)]
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        rabbit.add(body);
        
        const headGeometry = new THREE.SphereGeometry(0.25, 10, 8);
        headGeometry.scale(1.1, 1, 0.9);
        const head = new THREE.Mesh(headGeometry, bodyMaterial);
        head.position.set(0.35, 0.15, 0);
        head.castShadow = true;
        rabbit.add(head);
        
        const earGeometry = new THREE.SphereGeometry(0.08, 6, 12);
        earGeometry.scale(1, 3, 0.5);
        const ear1 = new THREE.Mesh(earGeometry, bodyMaterial);
        ear1.position.set(0.3, 0.5, -0.1);
        ear1.rotation.z = -0.2;
        rabbit.add(ear1);
        const ear2 = new THREE.Mesh(earGeometry, bodyMaterial);
        ear2.position.set(0.3, 0.5, 0.1);
        ear2.rotation.z = -0.2;
        rabbit.add(ear2);
        
        const eyeGeo = new THREE.SphereGeometry(0.05, 6, 6);
        const eyeMat = new THREE.MeshLambertMaterial({ color: 0x000000 });
        const eye1 = new THREE.Mesh(eyeGeo, eyeMat);
        eye1.position.set(0.45, 0.2, -0.15);
        rabbit.add(eye1);
        const eye2 = new THREE.Mesh(eyeGeo, eyeMat);
        eye2.position.set(0.45, 0.2, 0.15);
        rabbit.add(eye2);
        
        const noseGeo = new THREE.SphereGeometry(0.04, 6, 6);
        const noseMat = new THREE.MeshLambertMaterial({ color: 0xFFC0CB });
        const nose = new THREE.Mesh(noseGeo, noseMat);
        nose.position.set(0.55, 0.1, 0);
        rabbit.add(nose);
        
        const hindLegGeo = new THREE.SphereGeometry(0.15, 8, 6);
        hindLegGeo.scale(1.5, 2, 1);
        const hindLeg1 = new THREE.Mesh(hindLegGeo, bodyMaterial);
        hindLeg1.position.set(-0.2, -0.25, -0.25);
        rabbit.add(hindLeg1);
        const hindLeg2 = new THREE.Mesh(hindLegGeo, bodyMaterial);
        hindLeg2.position.set(-0.2, -0.25, 0.25);
        rabbit.add(hindLeg2);
        
        const frontPawGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.3, 6);
        const frontPaw1 = new THREE.Mesh(frontPawGeo, bodyMaterial);
        frontPaw1.position.set(0.25, -0.3, -0.15);
        rabbit.add(frontPaw1);
        const frontPaw2 = new THREE.Mesh(frontPawGeo, bodyMaterial);
        frontPaw2.position.set(0.25, -0.3, 0.15);
        rabbit.add(frontPaw2);
        
        const tailGeo = new THREE.SphereGeometry(0.12, 8, 6);
        const tailMat = new THREE.MeshLambertMaterial({ color: 0xFFFFFF });
        const tail = new THREE.Mesh(tailGeo, tailMat);
        tail.position.set(-0.45, 0, 0);
        rabbit.add(tail);
        
        rabbit.position.set(x, terrainHeight + 0.4, z);
        rabbit.userData.type = 'rabbit';
        rabbit.userData.speed = 0.2;
        rabbit.userData.direction = Math.random() * Math.PI * 2;
        rabbit.userData.state = 'idle';
        rabbit.userData.hopPhase = 0;
        rabbit.userData.alertLevel = 0;
        rabbit.userData.feedTimer = 0;
        
        return rabbit;
    }

    static createFox(x, z, terrainHeight) {
        const fox = new THREE.Group();
        
        const bodyGeometry = new THREE.SphereGeometry(0.7, 12, 10);
        bodyGeometry.scale(2, 1, 0.8);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xD2691E });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        fox.add(body);
        
        const chestGeo = new THREE.SphereGeometry(0.5, 10, 8);
        const whiteFur = new THREE.MeshLambertMaterial({ color: 0xFFF8DC });
        const chest = new THREE.Mesh(chestGeo, whiteFur);
        chest.position.set(0.8, -0.2, 0);
        fox.add(chest);
        
        const neckGeo = new THREE.CylinderGeometry(0.3, 0.5, 0.6, 8);
        const neck = new THREE.Mesh(neckGeo, bodyMaterial);
        neck.position.set(1.2, 0.2, 0);
        neck.rotation.z = -Math.PI / 6;
        fox.add(neck);
        
        const headGeo = new THREE.SphereGeometry(0.4, 10, 8);
        headGeo.scale(1.3, 1, 1);
        const head = new THREE.Mesh(headGeo, bodyMaterial);
        head.position.set(1.6, 0.5, 0);
        fox.add(head);
        
        const snoutGeo = new THREE.ConeGeometry(0.2, 0.6, 8);
        const snout = new THREE.Mesh(snoutGeo, bodyMaterial);
        snout.position.set(2.1, 0.4, 0);
        snout.rotation.z = -Math.PI / 2;
        fox.add(snout);
        
        const noseGeo = new THREE.SphereGeometry(0.08, 6, 6);
        const blackMat = new THREE.MeshLambertMaterial({ color: 0x000000 });
        const nose = new THREE.Mesh(noseGeo, blackMat);
        nose.position.set(2.4, 0.4, 0);
        fox.add(nose);
        
        const earGeo = new THREE.ConeGeometry(0.15, 0.3, 6);
        const ear1 = new THREE.Mesh(earGeo, bodyMaterial);
        ear1.position.set(1.5, 0.9, -0.2);
        fox.add(ear1);
        const ear2 = new THREE.Mesh(earGeo, bodyMaterial);
        ear2.position.set(1.5, 0.9, 0.2);
        fox.add(ear2);
        
        const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
        const eye1 = new THREE.Mesh(eyeGeo, blackMat);
        eye1.position.set(1.8, 0.6, -0.15);
        fox.add(eye1);
        const eye2 = new THREE.Mesh(eyeGeo, blackMat);
        eye2.position.set(1.8, 0.6, 0.15);
        fox.add(eye2);
        
        const tailGeo = new THREE.ConeGeometry(0.3, 1.8, 8);
        const tail = new THREE.Mesh(tailGeo, bodyMaterial);
        tail.position.set(-1.5, 0, 0);
        tail.rotation.z = Math.PI / 3;
        fox.add(tail);
        
        const tailTipGeo = new THREE.SphereGeometry(0.2, 8, 6);
        const tailTip = new THREE.Mesh(tailTipGeo, whiteFur);
        tailTip.position.set(-2.3, 0.5, 0);
        fox.add(tailTip);
        
        const createFoxLeg = (x, z) => {
            const leg = new THREE.Group();
            const upperGeo = new THREE.CylinderGeometry(0.12, 0.15, 0.6, 6);
            const upper = new THREE.Mesh(upperGeo, bodyMaterial);
            upper.position.y = -0.3;
            leg.add(upper);
            
            const lowerGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.5, 6);
            const lower = new THREE.Mesh(lowerGeo, blackMat);
            lower.position.y = -0.75;
            leg.add(lower);
            
            leg.position.set(x, 0, z);
            return leg;
        };
        
        fox.add(createFoxLeg(0.8, -0.3));
        fox.add(createFoxLeg(0.8, 0.3));
        fox.add(createFoxLeg(-0.8, -0.3));
        fox.add(createFoxLeg(-0.8, 0.3));
        
        fox.position.set(x, terrainHeight + 1, z);
        fox.userData.type = 'fox';
        fox.userData.speed = 0.12;
        fox.userData.direction = Math.random() * Math.PI * 2;
        fox.userData.state = 'prowling';
        fox.userData.huntTarget = null;
        fox.userData.restTimer = 0;
        fox.userData.stalkTimer = 0;
        
        return fox;
    }

    static createBear(x, z, terrainHeight) {
        const bear = new THREE.Group();
        
        const bodyGeo = new THREE.SphereGeometry(1.8, 16, 12);
        bodyGeo.scale(1.3, 1.1, 1);
        const bearBrown = new THREE.MeshLambertMaterial({ color: 0x3E2723 });
        const body = new THREE.Mesh(bodyGeo, bearBrown);
        body.castShadow = true;
        bear.add(body);
        
        const humpGeo = new THREE.SphereGeometry(1, 10, 8);
        const hump = new THREE.Mesh(humpGeo, bearBrown);
        hump.position.set(0.8, 0.8, 0);
        bear.add(hump);
        
        const headGeo = new THREE.SphereGeometry(0.8, 12, 10);
        headGeo.scale(1.1, 1, 1);
        const head = new THREE.Mesh(headGeo, bearBrown);
        head.position.set(1.8, 0.5, 0);
        bear.add(head);
        
        const snoutGeo = new THREE.CylinderGeometry(0.3, 0.4, 0.6, 8);
        const snout = new THREE.Mesh(snoutGeo, bearBrown);
        snout.position.set(2.4, 0.4, 0);
        snout.rotation.z = -Math.PI / 2;
        bear.add(snout);
        
        const earGeo = new THREE.SphereGeometry(0.25, 8, 6);
        const ear1 = new THREE.Mesh(earGeo, bearBrown);
        ear1.position.set(1.6, 1.2, -0.5);
        bear.add(ear1);
        const ear2 = new THREE.Mesh(earGeo, bearBrown);
        ear2.position.set(1.6, 1.2, 0.5);
        bear.add(ear2);
        
        const createBearLeg = (x, z, scale = 1) => {
            const leg = new THREE.Group();
            const thighGeo = new THREE.CylinderGeometry(0.35 * scale, 0.4 * scale, 1, 8);
            const thigh = new THREE.Mesh(thighGeo, bearBrown);
            thigh.position.y = -0.5;
            leg.add(thigh);
            
            const pawGeo = new THREE.SphereGeometry(0.35 * scale, 8, 6);
            pawGeo.scale(1.2, 0.6, 1);
            const paw = new THREE.Mesh(pawGeo, bearBrown);
            paw.position.y = -1.2;
            leg.add(paw);
            
            const clawGeo = new THREE.ConeGeometry(0.05, 0.2, 4);
            const clawMat = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });
            for (let i = -1; i <= 1; i++) {
                const claw = new THREE.Mesh(clawGeo, clawMat);
                claw.position.set(i * 0.1 * scale, -1.3, 0.3 * scale);
                claw.rotation.x = -Math.PI / 6;
                leg.add(claw);
            }
            
            leg.position.set(x, 0, z);
            return leg;
        };
        
        bear.add(createBearLeg(1, -0.6, 1.1));
        bear.add(createBearLeg(1, 0.6, 1.1));
        bear.add(createBearLeg(-1.2, -0.6, 1));
        bear.add(createBearLeg(-1.2, 0.6, 1));
        
        bear.position.set(x, terrainHeight + 1.8, z);
        bear.userData.type = 'bear';
        bear.userData.speed = 0.06;
        bear.userData.direction = Math.random() * Math.PI * 2;
        bear.userData.state = 'foraging';
        bear.userData.standProgress = 0;
        bear.userData.territorial = true;
        
        return bear;
    }

    static createWolf(x, z, terrainHeight) {
        const wolf = new THREE.Group();
        
        const bodyGeo = new THREE.SphereGeometry(0.9, 12, 10);
        bodyGeo.scale(2.2, 1.1, 0.9);
        const wolfGray = new THREE.MeshLambertMaterial({ color: 0x696969 });
        const body = new THREE.Mesh(bodyGeo, wolfGray);
        body.castShadow = true;
        wolf.add(body);
        
        const chestGeo = new THREE.SphereGeometry(0.8, 10, 8);
        const chest = new THREE.Mesh(chestGeo, wolfGray);
        chest.position.set(1.2, 0, 0);
        wolf.add(chest);
        
        const neckGeo = new THREE.CylinderGeometry(0.4, 0.6, 0.8, 8);
        const neck = new THREE.Mesh(neckGeo, wolfGray);
        neck.position.set(1.8, 0.3, 0);
        neck.rotation.z = -Math.PI / 6;
        wolf.add(neck);
        
        const headGeo = new THREE.SphereGeometry(0.5, 10, 8);
        headGeo.scale(1.4, 1.1, 1);
        const head = new THREE.Mesh(headGeo, wolfGray);
        head.position.set(2.3, 0.6, 0);
        wolf.add(head);
        
        const muzzleGeo = new THREE.CylinderGeometry(0.2, 0.35, 0.8, 8);
        const muzzle = new THREE.Mesh(muzzleGeo, wolfGray);
        muzzle.position.set(2.9, 0.5, 0);
        muzzle.rotation.z = -Math.PI / 2;
        wolf.add(muzzle);
        
        const earGeo = new THREE.ConeGeometry(0.2, 0.4, 6);
        const ear1 = new THREE.Mesh(earGeo, wolfGray);
        ear1.position.set(2.2, 1.1, -0.3);
        wolf.add(ear1);
        const ear2 = new THREE.Mesh(earGeo, wolfGray);
        ear2.position.set(2.2, 1.1, 0.3);
        wolf.add(ear2);
        
        const eyeGeo = new THREE.SphereGeometry(0.08, 6, 6);
        const eyeMat = new THREE.MeshLambertMaterial({ 
            color: 0xFFD700,
            emissive: 0xFFD700,
            emissiveIntensity: 0.3
        });
        const eye1 = new THREE.Mesh(eyeGeo, eyeMat);
        eye1.position.set(2.5, 0.7, -0.2);
        wolf.add(eye1);
        const eye2 = new THREE.Mesh(eyeGeo, eyeMat);
        eye2.position.set(2.5, 0.7, 0.2);
        wolf.add(eye2);
        
        const tailGeo = new THREE.CylinderGeometry(0.2, 0.4, 1.5, 8);
        const tail = new THREE.Mesh(tailGeo, wolfGray);
        tail.position.set(-1.8, -0.2, 0);
        tail.rotation.z = Math.PI / 3;
        wolf.add(tail);
        
        const createWolfLeg = (x, z) => {
            const leg = new THREE.Group();
            const upperGeo = new THREE.CylinderGeometry(0.15, 0.2, 0.8, 6);
            const upper = new THREE.Mesh(upperGeo, wolfGray);
            upper.position.y = -0.4;
            leg.add(upper);
            
            const lowerGeo = new THREE.CylinderGeometry(0.1, 0.15, 0.8, 6);
            const lower = new THREE.Mesh(lowerGeo, wolfGray);
            lower.position.y = -1;
            leg.add(lower);
            
            const pawGeo = new THREE.SphereGeometry(0.15, 6, 4);
            pawGeo.scale(1.3, 0.6, 1);
            const paw = new THREE.Mesh(pawGeo, wolfGray);
            paw.position.y = -1.4;
            leg.add(paw);
            
            leg.position.set(x, 0, z);
            return leg;
        };
        
        wolf.add(createWolfLeg(1.2, -0.4));
        wolf.add(createWolfLeg(1.2, 0.4));
        wolf.add(createWolfLeg(-1.2, -0.4));
        wolf.add(createWolfLeg(-1.2, 0.4));
        
        wolf.position.set(x, terrainHeight + 1.4, z);
        wolf.userData.type = 'wolf';
        wolf.userData.speed = 0.15;
        wolf.userData.direction = Math.random() * Math.PI * 2;
        wolf.userData.state = 'patrolling';
        wolf.userData.packLeader = Math.random() > 0.7;
        wolf.userData.howlTimer = 0;
        wolf.userData.packMembers = [];
        
        return wolf;
    }
}