import './style.css'
import * as THREE from 'three/webgpu'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import Stats from 'three/addons/libs/stats.module.js'
import { GUI, GUIController } from 'dat.gui'
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { instance } from 'three/src/nodes/TSL.js';


const scene = new THREE.Scene()
scene.background = new THREE.Color(0x000000)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
camera.position.z = 5.5
camera.position.x = -5.5
camera.position.y = 1

const renderer = new THREE.WebGPURenderer()
await renderer.init()
renderer.shadowMap.enabled = true
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)



const planeSize = 50

const loader = new THREE.TextureLoader();
const texture = loader.load('/images/checker.png');
texture.wrapS = THREE.RepeatWrapping;
texture.wrapT = THREE.RepeatWrapping;
texture.magFilter = THREE.NearestFilter;
texture.colorSpace = THREE.SRGBColorSpace;
const repeats = planeSize / 2;
texture.repeat.set(repeats, repeats);


const planeGeo = new THREE.PlaneGeometry()
const planeMat = new THREE.MeshPhongMaterial({ map: texture, side: THREE.DoubleSide, });
const mesh = new THREE.Mesh(planeGeo, planeMat);
mesh.rotation.x = Math.PI / 2
mesh.translateZ(3)
mesh.scale.copy(new THREE.Vector3(20, 20, 20))
scene.add(mesh)


window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})



const ambientLight = new THREE.AmbientLight(0xffffff);
scene.add(ambientLight);
const parentGroup = new THREE.Group()
const light = new THREE.DirectionalLight(0xffffff, 4);
light.position.set(
  -1.7490952955367902,
  1.5595381699121127,
  4.4270205066345

);
light.castShadow = true
scene.add(light);
const helper = new THREE.DirectionalLightHelper(light)
scene.add(helper)

const up = new THREE.Vector3(0, 1, 0)
const down = new THREE.Vector3().copy(up).multiplyScalar(-1)
const right = new THREE.Vector3(0, 1, 0)
const left = new THREE.Vector3().copy(right).multiplyScalar(-1)
const front = new THREE.Vector3(0, 1, 0)
const back = new THREE.Vector3().copy(front).multiplyScalar(-1)

const orbitControls = new OrbitControls(camera, renderer.domElement)


const cabinet = [
  // ───────── BOTTOM ─────────
  {
    x: 0.008920792623725462,
    y: -1.56,
    z: -0.19717604254962331,
    w: 2.162,
    h: 0.12,
    d: 2.15,
    n: left,
    c: "white"
  },
  // // ───────── LEFT SIDE ─────────
  {
    x: -1,
    y: 0,
    z: -0.08620070567306737,
    w: 0.15,
    d: 1.9,
    h: 3,
    n: right,
    c: "white"
  },

  // // ───────── RIGHT SIDE ─────────
  {
    x: 1,
    y: 0,
    z: -0.08620070567306737,
    w: 0.15,
    h: 3,
    d: 1.9,
    n: left,
    c: "white"
  },

  // // ───────── MIDDLE SHELF ─────────
  {
    x: 0,
    y: 0,
    z: 0,
    w: 1.85,
    h: 0.12,
    d: 1.9,
    n: up,
    c: "white"
  },
  //
  // // ───────── BACK PANEL ─────────
  {
    x: 0,
    y: 0,
    z: -1.15,
    w: 2.15,
    h: 3.0,
    d: 0.3,
    n: front,
    c: "white"
  },
  {
    x: 0,
    y: 1.3457727959974948,
    z: 0.8038580241584647,
    w: 2.15,
    h: 0.3,
    d: 0.1,
    n: front,
    c: "white"
  },
  // // ───────── DOOR PANEL ─────────
  {
    x: 0,
    y: 0,
    z: 0.31765545349623103,
    w: 2.15,
    h: 3.0,
    d: 0.1,
    n: front,
    c: "white"
  }
];





let boxes = []
for (var box of cabinet) {
  const material = new THREE.MeshPhongMaterial({ color: box.c, })
  const geometry = new THREE.BoxGeometry(box.w, box.h, box.d)
  const cube = new THREE.Mesh(geometry, material)
  cube.translateX(box.x)
  cube.translateY(box.y)
  cube.translateZ(box.z)
  const angle = cube.up.dot(box.n)
  const axis = new THREE.Vector3().crossVectors(cube.up, box.n)
  cube.rotateOnAxis(axis, angle)
  boxes.push(cube)
  cube.castShadow = true
  parentGroup.add(cube)
}




const material = new THREE.MeshPhongMaterial({ color: "white", })
const fbxLoader = new FBXLoader();
const bases = await fbxLoader.loadAsync("assets/CabBase.fbx")
const hingeBase = await fbxLoader.loadAsync("assets/Cupboard_Hinge.fbx")
const hingeHandler = await fbxLoader.loadAsync("assets/Cupboard_Hinge_handle.fbx")

bases.scale.set(0.04, .04, .04);
bases.translateY(2.1)
bases.traverse((obj) => {
  if (obj instanceof THREE.Mesh) {
    obj.material.color.setHex(0xffffff)
  }
})
parentGroup.add(bases)

hingeBase.position.set(0.85, .99, 1.07)
hingeBase.rotateZ(-Math.PI / 2);
hingeBase.scale.set(0.05, 0.05, 0.05)
const hingeBaseLower = new THREE.Object3D().copy(hingeBase)
hingeBaseLower.translateX(1.55);
parentGroup.add(hingeBase)
parentGroup.add(hingeBaseLower)

hingeHandler.position.set(1, 1, 1)
const hingeHandlerLower = new THREE.Object3D().copy(hingeHandler)
hingeHandlerLower.translateX(30.5);

const doorHingePivots = new THREE.Group()
doorHingePivots.add(hingeHandler)
doorHingePivots.position.set(1, .98, 1)
doorHingePivots.rotateZ(-Math.PI / 2);
doorHingePivots.rotation.y = Math.PI / 2
doorHingePivots.scale.set(0.05, 0.05, 0.05)

doorHingePivots.add(hingeHandlerLower)
parentGroup.add(doorHingePivots)


const doorPivot = new THREE.Group()
const doorMesh = boxes[boxes.length - 1]
const door = cabinet[cabinet.length - 1]


doorMesh.position.set(-door.w / 2.4, -door.h / 6, 0.2176)
doorPivot.position.set(0.9, 0.5, 0.7)
doorPivot.add(doorMesh)
parentGroup.add(doorPivot)


const stats = new Stats()
document.body.appendChild(stats.dom)
const transformControls = new TransformControls(camera, renderer.domElement)
const gizmo = transformControls.getHelper()
scene.add(gizmo)

transformControls.addEventListener("change", () => console.log(transformControls.object))
transformControls.addEventListener('dragging-changed', (event) => {
  orbitControls.enabled = !event.value;
});

var controls = {
  // This boolean property will become a checkbox
  transhandle: false,
  // This function property will become a button
  changeTranslate: function() { }
};

const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()
document.addEventListener("mousedown", (e) => {
  if (!controls.transhandle) return
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera)
  const inter = raycaster.intersectObject(scene)  //TODO on move check ifit's controler lines

  if (inter.length > 0) {
    for (var iter of inter) {
      console.log(iter.object.type)
      if ((iter.object.type == "Mesh") && iter.object.name == "") {
        if (iter.object != transformControls.object) {
          transformControls.attach(iter.object)
        }
        break
      }
    }
  }
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'g') transformControls.setMode('translate');
  if (e.key === 'r') transformControls.setMode('rotate');
  if (e.key === 's') transformControls.setMode('scale');
});
const gui = new GUI()

const cubeFolder = gui.addFolder('Cabinet')
cubeFolder.add(parentGroup.scale, 'x', -10, 10)
cubeFolder.add(parentGroup.scale, 'y', -10, 10)
cubeFolder.add(parentGroup.scale, 'z', -10, 10)
cubeFolder.open()


function updateCamera() {
  // update the light target's matrixWorld because it's needed by the helper
  light.target.updateMatrixWorld();
  helper.update();
  // update the light's shadow camera's projection matrix
  light.shadow.camera.updateProjectionMatrix();

}

const lightFolder = gui.addFolder("light")
lightFolder.add(light.position, "x", -10, 10).onChange(updateCamera)
lightFolder.add(light.position, "y", -10, 10).onChange(updateCamera)
lightFolder.add(light.position, "z", -10, 10).onChange(updateCamera)


const angle = { "rotation": 0 }
const doorFolder = gui.addFolder("Door")
doorFolder.add(angle, "rotation", 0, Math.PI / 2).onChange(() => {
  doorPivot.rotation.y = angle.rotation
  doorHingePivots.rotation.y = Math.PI / 2 + angle.rotation
})
doorFolder.open()
scene.add(parentGroup)
// gui.add(controls, "changeTranslate")
//
// const spans = document.querySelectorAll(".property-name")
// const checkbox = document.createElement('input');
// checkbox.type = 'checkbox';
// checkbox.id = 'myCheckbox';
// checkbox.checked = false; // default state
// spans[spans.length - 1].appendChild(checkbox)
// checkbox.addEventListener("change", () => {
//   const checkbox = document.createElement('input');
//   checkbox.type = 'checkbox';
//   checkbox.id = 'myCheckbox';
//   checkbox.checked = false; // default state
//
// })
function animate() {
  requestAnimationFrame(animate)
  renderer.render(scene, camera)

  stats.update()
}

animate()
