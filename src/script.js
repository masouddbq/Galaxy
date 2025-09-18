import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "lil-gui";
import gsap from "gsap";

let sc = new THREE.Scene();

let textureLoader = new THREE.TextureLoader();
let tx = textureLoader.load("textures/particles/12.png");

let gui = new GUI();

let blackHole = new THREE.SphereGeometry(3,32,32);
let blackHoleMaterial = new THREE.MeshBasicMaterial({color: 'black'});
let blackHoleMesh = new THREE.Mesh(blackHole,blackHoleMaterial);
sc.add(blackHoleMesh);

let stars = null;
let starsPoints = null;
let starsMaterial = null;

let parameter = {} 
parameter.cnt = 1000
parameter.size = 0.02
parameter.raduis = 25
parameter.branches = 5
parameter.spin = 1
parameter.randomness = 0.2
parameter.randomnessPower = 0.2
parameter.insideColor = '#FFFFFF';
parameter.outsideColor = '#FF5588';

let galaxy = () => {

  if(starsPoints !== null){
    stars.dispose();
    starsMaterial.dispose();
    sc.remove(starsPoints);
  }
  
stars = new THREE.BufferGeometry();
let starsPositions = new Float32Array(parameter.cnt * 3);
let starsColors = new Float32Array(parameter.cnt * 3);

let insideColor = new THREE.Color(parameter.insideColor);
let outsideColor = new THREE.Color(parameter.outsideColor);

for(let i  = 0 ; i < parameter.cnt ; ++i){
  let i3 = i * 3

  let radius = Math.random() * parameter.raduis;

  let spin = radius * parameter.spin;

  let branchesAngle = (i % parameter.branches) / parameter.branches * Math.PI * 2

  let x = Math.pow(Math.random(),parameter.randomnessPower ) * (Math.random < 0.5 ? 1 : 1) * parameter.randomness *radius
  let y = Math.pow(Math.random(),parameter.randomnessPower ) * (Math.random < 0.5 ? 1 : 1) * parameter.randomness *radius
  let z = Math.pow(Math.random(),parameter.randomnessPower ) * (Math.random < 0.5 ? 1 : 1) * parameter.randomness *radius

 starsPositions[i3 + 0] = radius * Math.cos(branchesAngle + spin) + x
 starsPositions[i3 + 1] = y
 starsPositions[i3 + 2] = radius *Math.sin(branchesAngle + spin) + z

 let mixer = insideColor.clone()

 mixer.lerp(outsideColor,radius / parameter.raduis)

 starsColors [ i3 + 0 ] = mixer.r;
 starsColors [ i3 + 1 ] = mixer.g;
 starsColors [ i3 + 2 ] = mixer.b;
}


stars.setAttribute("position", new THREE.BufferAttribute(starsPositions, 3));
stars.setAttribute("color", new THREE.BufferAttribute(starsColors, 3));

starsMaterial = new THREE.PointsMaterial({
  size: parameter.size,
  sizeAttenuation: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  transparent: true,
  alphaMap: tx,
  vertexColors: true,
});


starsPoints = new THREE.Points(stars, starsMaterial);
sc.add(starsPoints);
}
galaxy();

gui.add(parameter, "cnt",1000,5000,100).name("stars count").onFinishChange(galaxy);
gui.add(parameter, "size",0.01,0.3,0.01).name("stars size").onFinishChange(galaxy);
gui.add(parameter, "raduis",1,10,1).name("stars raduis").onFinishChange(galaxy);
gui.add(parameter, "branches",2,7,1).name("galaxy branches").onFinishChange(galaxy);
gui.add(parameter, "spin",-5,10,1).name("branches spin").onFinishChange(galaxy);
gui.add(parameter, "randomness",0.2,2,0.1).name("randomness").onFinishChange(galaxy);
gui.add(parameter, "randomnessPower",0.2,2,0.1).name("randomness power").onFinishChange(galaxy);
gui.addColor(parameter, "insideColor").name("inside color").onFinishChange(galaxy);
gui.addColor(parameter, "outsideColor").name("outside color").onFinishChange(galaxy);





let size = {
  width: window.innerWidth,
  height: window.innerHeight,
};

window.addEventListener("resize", () => {
  size.width = window.innerWidth;
  size.height = window.innerHeight;
  camera.aspect = size.width / size.height;
  camera.updateProjectionMatrix();
  renderer.setSize(size.width, size.height);
});

let camera = new THREE.PerspectiveCamera(75, size.width / size.height);
camera.position.set(0, 0, 2);

let canvas = document.querySelector(".web");
let renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});

renderer.setSize(size.width, size.height);

// اضافه کردن کنترل‌های موس
let controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

let clock = new THREE.Clock();
let animation = () => {
  let elaps = clock.getElapsedTime();
  // به‌روزرسانی کنترل‌ها
  controls.update();
  // particlesMesh.rotation.y = elaps / 4
  starsPoints.rotation.y = elaps / 4

  renderer.render(sc, camera);
  window.requestAnimationFrame(animation);
};
animation();
