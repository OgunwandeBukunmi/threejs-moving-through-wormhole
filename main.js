// earth model 
// import * as THREE from "three"
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// //scene
// const scene = new THREE.Scene();

// //renderer
// const renderer = new THREE.WebGLRenderer({antialias : true});
// renderer.setSize(window.innerWidth, window.innerHeight);
// document.body.appendChild(renderer.domElement);

// //camera
// const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
// camera.position.z = 5;

// //orbit controls

// const controls = new OrbitControls(camera,renderer.domElement);
// controls.enableDamping = true
// controls.dampingFactor = 0.01


// //sphere
// const earthGroup = new THREE.Group()
// scene.add(earthGroup)
// const geometry = new THREE.IcosahedronGeometry(2, 12); // increase subdivisions


// const material = new THREE.MeshStandardMaterial({
//     map : new THREE.TextureLoader().load("/earthmap1k.jpg")
// });

// const lightmaterial = new THREE.MeshStandardMaterial({
//     map : new THREE.TextureLoader().load("/earthlights1k.jpg"),
//     blending : THREE.AdditiveBlending
// })

// const lightMesh = new THREE.Mesh(geometry,lightmaterial)

// const mesh = new THREE.Mesh(geometry, material);
// earthGroup.add(mesh);
// earthGroup.add(lightMesh)





// const hemilight = new THREE.HemisphereLight(0xffffff,0x000000)
// scene.add(hemilight)

// const sunLight  = new THREE.DirectionalLight(0xffffff)
// sunLight.position.set(2,0.5,1.5)
// scene.add(sunLight)

// window.addEventListener("resize", () => {
//   camera.aspect = window.innerWidth / window.innerHeight;
//   camera.updateProjectionMatrix();
//   renderer.setSize(window.innerWidth, window.innerHeight);
// });

// //loop

// function animate(t=0){
//   requestAnimationFrame(animate);

//   renderer.render(scene, camera);
//   controls.update()
// }

// animate();


import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import spline from "./spline.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";


//scene
const scene = new THREE.Scene();
scene.fog =  new THREE.FogExp2(0x000000 ,0.3)

//renderer
const renderer = new THREE.WebGLRenderer({antialias : true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 100);
bloomPass.threshold = 0.002;
bloomPass.strength = 3.5;
bloomPass.radius = 0;
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

//camera


//orbit controls

const controls = new OrbitControls(camera,renderer.domElement);
controls.enableDamping = true
controls.dampingFactor = 0.01

//content
// how to make a line and learnt more about BufferGeometry and Geometry at its core
// const points = spline.getPoints(100);
// const linegeo  = new THREE.BufferGeometry().setFromPoints(points)
// const lineMat = new THREE.LineBasicMaterial({
//   color : 0xffffff,

// })

const tubegoe = new THREE.TubeGeometry(spline,225,0.65,16,true)
const tubemat = new THREE.MeshBasicMaterial({
  color : 0x0099ff,
  side : THREE.DoubleSide,
  wireframe : true,
})
const tubemesh = new THREE.Mesh(tubegoe,tubemat)
scene.add(tubemesh)

//edges

const edges  = new THREE.EdgesGeometry(tubegoe,0.2)
const lineMat = new THREE.LineBasicMaterial({
  color : 0xffffff,

})
const linetubes = new THREE.LineSegments(edges,lineMat)
scene.add(linetubes)


const numberOfBoxes = 55;
const size = 0.075;
const boxgeometry = new THREE.BoxGeometry(size,size,size)

for(let i =0;i< numberOfBoxes;i++){
  const boxmat = new THREE.MeshBasicMaterial({
  color : 0xffffff,
  wireframe : true,
 });
  const box = new THREE.Mesh(boxgeometry,boxmat);
  const p = (i/numberOfBoxes + Math.random() * 0.1) % 1
  const pos = tubegoe.parameters.path.getPointAt(p)
  pos.x += Math.random()-0.4;
  pos.y += Math.random()-0.4;
 
  const rotation = new THREE.Vector3(
    Math.random() + Math.PI,
    Math.random() + Math.PI,
    Math.random() + Math.PI,
  )

  const edge = new THREE.EdgesGeometry(boxgeometry,0.2)
  const color = new THREE.Color().setHSL(0.7 - p, 1, 0.5);
  const lineMatt = new THREE.LineBasicMaterial({ color });
const boxlines =  new THREE.LineSegments(edge,lineMatt)
 boxlines.position.copy(pos)
  boxlines.rotation.set(rotation.x,rotation.y,rotation.z)
scene.add(boxlines)

}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function updateCamera(t) {
  const time = t * 0.1;
  const looptime = 50 * 100;
  const p = (time % looptime) / looptime;
  const pos = tubegoe.parameters.path.getPointAt(p);
  const lookAt = tubegoe.parameters.path.getPointAt((p + 0.03) % 1);
  camera.position.copy(pos);
  camera.lookAt(lookAt);
}

//loop

function animate(t=0){
  requestAnimationFrame(animate);
  updateCamera(t)
  composer.render(scene, camera);
  controls.update()
}

animate();