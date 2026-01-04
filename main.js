import * as THREE from "./libs/three.module.js";
import { GLTFLoader } from "./libs/GLTFLoader.js";
import { OrbitControls } from "./libs/OrbitControls.js";

// Create a Three.JS Scene
const scene = new THREE.Scene();
// Create a new camera with positions and angles
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 200); // Move camera farther from the model
camera.lookAt(0, 0, 0);

// Keep track of the mouse position, so we can make the eye move
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

// Keep the 3D object on a global variable so we can access it later
let object;

// Set which object to render
const objToRender = 'model';

// Instantiate a loader for the .gltf file
const loader = new GLTFLoader();
console.log('Loading GLTF model...');
loader.load(
  '3dpea.com_model/model.gltf',
  function (gltf) {
    console.log('GLTF model loaded successfully:', gltf);
    gltf.scene.scale.set(100, 100, 100); // Make the model much larger
    scene.add(gltf.scene);
    object = gltf.scene;
    console.log('Model added to scene with scale 100x');
  },
  function (progress) {
    console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%');
  },
  function (error) {
    console.error('An error happened loading the model:', error);
  }
);

// --- Star Field Setup ---
const starCount = 80; // was 200
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
const starColors = [];
for (let i = 0; i < starCount; i++) {
  const r = 200 + Math.random() * 200;
  const theta = Math.random() * 2 * Math.PI;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions.push(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
  // Initial color: white
  starColors.push(1, 1, 1);
}
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
const starMaterial = new THREE.PointsMaterial({ size: 2, vertexColors: true, transparent: true });
const stars = new THREE.Points(starGeometry, starMaterial);

// --- Shooting Stars Setup ---
const shootingStars = [];
function createShootingStarMesh(color = 0xffffff) {
  // Trail (Line)
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const material = new THREE.LineBasicMaterial({
    color: color,
    linewidth: 2,
    transparent: true,
    opacity: 1
  });
  const line = new THREE.Line(geometry, material);

  // Glowing head (Point)
  const headGeometry = new THREE.BufferGeometry();
  headGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const headMaterial = new THREE.PointsMaterial({
    color: color,
    size: 8,
    transparent: true,
    opacity: 1
  });
  const head = new THREE.Points(headGeometry, headMaterial);

  // Group both
  const group = new THREE.Group();
  group.add(line);
  group.add(head);

  group.userData = { line, head };
  return group;
}

function spawnShootingStar() {
  const start = new THREE.Vector3(
    (Math.random() - 0.5) * 400,
    Math.random() * 200 + 100,
    (Math.random() - 0.5) * 400
  );
  const length = 80 + Math.random() * 80;
  const direction = new THREE.Vector3(
    Math.random() * 2 - 1,
    -Math.abs(Math.random() * 1.5 + 0.5),
    Math.random() * 2 - 1
  ).normalize();
  const end = start.clone().add(direction.multiplyScalar(length));

  // Random color (white, blue, yellow)
  const colors = [0xffffff, 0xfff7a0, 0xa0c8ff];
  const color = colors[Math.floor(Math.random() * colors.length)];

  shootingStars.push({
    start,
    end,
    progress: 0,
    speed: 0.008 + Math.random() * 0.008,
    mesh: null,
    color
  });
}

// --- Comet (Meteor Shower) Setup ---
const comets = [];
const cometTexture = new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/sprites/glow.png');

function createCometMesh(color = 0xffffff) {
  // Trail (longer, thicker)
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const material = new THREE.LineBasicMaterial({
    color: color,
    linewidth: 4,
    transparent: true,
    opacity: 1
  });
  const line = new THREE.Line(geometry, material);

  // Glowing head (big, blurred sprite)
  const headGeometry = new THREE.BufferGeometry();
  headGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const headMaterial = new THREE.PointsMaterial({
    color: color,
    size: 32,
    map: cometTexture,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const head = new THREE.Points(headGeometry, headMaterial);

  const group = new THREE.Group();
  group.add(line);
  group.add(head);
  group.userData = { line, head };
  return group;
}

function spawnComet() {
  const start = new THREE.Vector3(
    (Math.random() - 0.5) * 400,
    Math.random() * 200 + 200,
    (Math.random() - 0.5) * 400
  );
  const length = 200 + Math.random() * 120;
  const direction = new THREE.Vector3(
    Math.random() * 2 - 1,
    -Math.abs(Math.random() * 1.2 + 0.6),
    Math.random() * 2 - 1
  ).normalize();
  const end = start.clone().add(direction.multiplyScalar(length));
  const colors = [0xffffff, 0xffc080, 0x80e0ff];
  const color = colors[Math.floor(Math.random() * colors.length)];

  comets.push({
    start,
    end,
    progress: 0,
    speed: 0.002 + Math.random() * 0.003,
    mesh: null,
    color
  });
}

// Instantiate a new renderer and set its size
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

// Realistic rendering settings
renderer.physicallyCorrectLights = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Add the renderer to the DOM
document.getElementById("container3D").appendChild(renderer.domElement);

// Set how far the camera will be from the 3D model - removed duplicate position setting
// camera.position.set(50, 0, 5); // Too close for scaled model

// Add lights to the scene, so we can actually see the 3D model
const topLight = new THREE.DirectionalLight(0xffffff, 1.2);
topLight.position.set(52, 10, 25.5);
topLight.castShadow = true;
topLight.shadow.mapSize.width = 2048;
topLight.shadow.mapSize.height = 2048;
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// --- Background Planet/Moon Setup ---
const planetGeometry = new THREE.SphereGeometry(25, 24, 16); // Low-poly
const planetTexture = new THREE.TextureLoader().load('https://upload.wikimedia.org/wikipedia/commons/6/6a/Psychedelic_Swirls.png'); // Psychedelic swirl texture
planetTexture.wrapS = planetTexture.wrapT = THREE.RepeatWrapping; // Allow animation

const planetMaterial = new THREE.MeshPhongMaterial({
  map: planetTexture,
  shininess: 80,
  emissive: 0xff00ff, // Psychedelic magenta glow
  emissiveIntensity: 0.7
});
const planet = new THREE.Mesh(planetGeometry, planetMaterial);
// Move the moon higher and more to the left (negative X) and a bit further back
planet.position.set(-180, 140, -540); // X: -180 (more left), Y: 140 (higher), Z: -540 (further)
planet.castShadow = false;
planet.receiveShadow = false;

// Add a subtle directional light for the planet
const planetLight = new THREE.DirectionalLight(0xffffff, 0.7);
planetLight.position.set(-300, 200, -200);

// Create a group for the world elements
const worldGroup = new THREE.Group();
scene.add(worldGroup);

// Add objects to the world group
worldGroup.add(stars);
worldGroup.add(planet);
worldGroup.add(planetLight);
// Do NOT add object here; it's added after loading

// Now create OrbitControls (after renderer is defined)
let controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Render the scene
let rotateModel = false;
let rotateDirection = 1;
let rotateElapsed = 0;
const rotateDuration = 2; // seconds for one oscillation

function triggerModelOscillation() {
  rotateModel = true;
  rotateElapsed = 0;
}

let spinning = false;
let spinTimeout = null;

function triggerModelSpin() {
  spinning = true;
  // Optional: stop spinning after 3 seconds
  if (spinTimeout) clearTimeout(spinTimeout);
  spinTimeout = setTimeout(() => {
    spinning = false;
  }, 3000); // spins for 3 seconds
}

let rotating = false;
let rotationStart = 0;
let rotationTarget = 0;

function triggerModelTurn() {
  if (!object) return;
  rotating = true;
  rotationStart = object.rotation.y;
  rotationTarget = rotationStart + Math.PI * 2; // 360 degrees
}

window.triggerModelOscillation = triggerModelTurn;

let modelCounterRotationStart = 0;
let modelCounterRotationTarget = 0;

let worldRotating = false;
let worldRotationStart = 0;
let worldRotationTarget = 0;
let worldRotationElapsed = 0;
const worldRotationDuration = 1.2; // seconds for one full rotation

function triggerWorldRotation() {
  if (worldRotating) return;
  worldRotating = true;
  worldRotationStart = worldGroup.rotation.y;
  worldRotationTarget = worldRotationStart - Math.PI * 2; // Environment: anti-clockwise
  worldRotationElapsed = 0;
  if (object) {
    modelCounterRotationStart = object.rotation.y;
    modelCounterRotationTarget = modelCounterRotationStart + Math.PI * 2; // Model: clockwise
  }
}

window.triggerWorldRotation = triggerWorldRotation;

// --- Floating Dust/Sparkles Setup ---
const sparkleCount = 40; // was 100
const sparkleGeometry = new THREE.BufferGeometry();
const sparklePositions = [];
const sparkleSpeeds = [];
const sparkleSizes = [];
for (let i = 0; i < sparkleCount; i++) {
  // Place sparkles further from the center (spread: -180..180 x, 20..160 y, -180..180 z)
  sparklePositions.push(
    (Math.random() - 0.5) * 360, // wider spread
    Math.random() * 140 + 20,    // higher up
    (Math.random() - 0.5) * 360  // wider spread
  );
  // Assign a random speed for floating effect
  sparkleSpeeds.push(
    (Math.random() - 0.5) * 0.02,
    (Math.random() - 0.5) * 0.01,
    (Math.random() - 0.5) * 0.02
  );
  // Assign smaller random size
  sparkleSizes.push(0.8 + Math.random() * 1.2); // much smaller
}
sparkleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(sparklePositions, 3));
sparkleGeometry.setAttribute('size', new THREE.Float32BufferAttribute(sparkleSizes, 1));

// Use a soft white color and additive blending for glow
const sparkleMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 1.2, // smaller base size
  transparent: true,
  opacity: 0.38,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const sparkles = new THREE.Points(sparkleGeometry, sparkleMaterial);
worldGroup.add(sparkles);

function animate(time) {
  requestAnimationFrame(animate);
  controls.update();

  // Psychedelic moon texture animation
  if (planet.material.map) {
    planet.material.map.offset.x += 0.001;
    planet.material.map.offset.y += 0.001;
  }

  // Oscillate model if triggered
  if (rotateModel && object) {
    // time is in ms, so convert to seconds
    rotateElapsed += (1/60);
    // Oscillate between -0.5 and +0.5 radians on Y axis
    object.rotation.y = Math.sin(rotateElapsed * Math.PI * 2 / rotateDuration) * 0.5;
    object.rotation.x = Math.sin(rotateElapsed * Math.PI * 2 / rotateDuration) * 0.2;
    // Stop after 2 full oscillations
    if (rotateElapsed > rotateDuration * 2) {
      rotateModel = false;
      object.rotation.y = 0;
      object.rotation.x = 0;
    }
  }

  // Continuous spin if triggered
  if (spinning && object) {
    object.rotation.y += 0.07; // adjust speed as needed
    object.rotation.x += 0.03;
  }

  // One-time 360° turn when triggered
  if (rotating && object) {
    // Rotate at a fixed speed (adjust 0.12 for faster/slower)
    object.rotation.y += 0.12;
    if (object.rotation.y >= rotationTarget) {
      object.rotation.y = rotationTarget % (Math.PI * 2);
      rotating = false;
    }
  }

  // Rotate the stars background
  stars.rotation.y += 0.001; // Adjust speed as desired

  // --- Shooting Stars Update ---
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const star = shootingStars[i];
    try {
      star.progress = Math.min(star.progress + star.speed, 1.1); // Clamp progress
      if (!star.mesh) {
        star.mesh = createShootingStarMesh(star.color);
        worldGroup.add(star.mesh);
      }
      // Interpolate position
      const current = star.start.clone().lerp(star.end, Math.min(star.progress, 1));
      const prev = star.start.clone().lerp(star.end, Math.max(0, star.progress - 0.15));
      // Update line
      star.mesh.userData.line.geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([
          prev.x, prev.y, prev.z,
          current.x, current.y, current.z
        ], 3)
      );
      star.mesh.userData.line.geometry.attributes.position.needsUpdate = true;
      // Update head
      star.mesh.userData.head.geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([current.x, current.y, current.z], 3)
      );
      star.mesh.userData.head.geometry.attributes.position.needsUpdate = true;
      // Remove if done
      if (star.progress >= 1) {
        if (star.mesh) {
          worldGroup.remove(star.mesh);
          // Dispose geometry and material
          star.mesh.userData.line.geometry.dispose();
          star.mesh.userData.line.material.dispose();
          star.mesh.userData.head.geometry.dispose();
          star.mesh.userData.head.material.dispose();
        }
        shootingStars.splice(i, 1);
      }
    } catch (e) {
      // Clean up on error
      if (star.mesh) worldGroup.remove(star.mesh);
      shootingStars.splice(i, 1);
      console.error('Error updating shooting star:', e);
    }
  }

  // --- Comets Update ---
  for (let i = comets.length - 1; i >= 0; i--) {
    const comet = comets[i];
    try {
      comet.progress = Math.min(comet.progress + comet.speed, 1.1); // Clamp progress
      if (!comet.mesh) {
        comet.mesh = createCometMesh(comet.color);
        worldGroup.add(comet.mesh);
      }
      // Interpolate position
      const current = comet.start.clone().lerp(comet.end, Math.min(comet.progress, 1));
      const prev = comet.start.clone().lerp(comet.end, Math.max(0, comet.progress - 0.25));
      // Update line
      comet.mesh.userData.line.geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([
          prev.x, prev.y, prev.z,
          current.x, current.y, current.z
        ], 3)
      );
      comet.mesh.userData.line.geometry.attributes.position.needsUpdate = true;
      // Update head
      comet.mesh.userData.head.geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([current.x, current.y, current.z], 3)
      );
      comet.mesh.userData.head.geometry.attributes.position.needsUpdate = true;
      // Remove if done
      if (comet.progress >= 1) {
        if (comet.mesh) {
          worldGroup.remove(comet.mesh);
          // Dispose geometry and material
          comet.mesh.userData.line.geometry.dispose();
          comet.mesh.userData.line.material.dispose();
          comet.mesh.userData.head.geometry.dispose();
          comet.mesh.userData.head.material.dispose();
        }
        comets.splice(i, 1);
      }
    } catch (e) {
      if (comet.mesh) worldGroup.remove(comet.mesh);
      comets.splice(i, 1);
      console.error('Error updating comet:', e);
    }
  }

  // --- Animate Sparkles (Floating Dust) ---
  const positions = sparkles.geometry.attributes.position;
  for (let i = 0; i < sparkleCount; i++) {
    // Update position for floating effect
    positions.array[i * 3 + 0] += sparkleSpeeds[i * 3 + 0];
    positions.array[i * 3 + 1] += sparkleSpeeds[i * 3 + 1];
    positions.array[i * 3 + 2] += sparkleSpeeds[i * 3 + 2];

    // Bounce back if out of bounds (keep sparkles in a box)
    if (positions.array[i * 3 + 0] > 60 || positions.array[i * 3 + 0] < -60)
      sparkleSpeeds[i * 3 + 0] *= -1;
    if (positions.array[i * 3 + 1] > 120 || positions.array[i * 3 + 1] < 0)
      sparkleSpeeds[i * 3 + 1] *= -1;
    if (positions.array[i * 3 + 2] > 60 || positions.array[i * 3 + 2] < -60)
      sparkleSpeeds[i * 3 + 2] *= -1;
  }
  positions.needsUpdate = true;

  // Animate world group rotation if triggered
  if (worldRotating) {
    worldRotationElapsed += 1 / 60;
    const t = Math.min(worldRotationElapsed / worldRotationDuration, 1);
    worldGroup.rotation.y = worldRotationStart + (worldRotationTarget - worldRotationStart) * t;
    if (object) {
      object.rotation.y = modelCounterRotationStart + (modelCounterRotationTarget - modelCounterRotationStart) * t;
    }
    if (t >= 1) {
      worldGroup.rotation.y = worldRotationTarget;
      if (object) object.rotation.y = modelCounterRotationTarget;
      worldRotating = false;
    }
  }

  renderer.render(scene, camera);
}
animate();

// Handle window resize
window.addEventListener("resize", function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Spawn a shooting star every 1 seconds
setInterval(spawnShootingStar, 2000);

// --- Debug Cube ---
const geometry = new THREE.BoxGeometry(10, 10, 10);
const material = new THREE.MeshNormalMaterial();
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

