console.clear();

// ----------------------------------------------------
// إضافة كود الصوت
// ----------------------------------------------------
const audio = new Audio('https://files.catbox.moe/1g6q9b.mp3');
audio.loop = true; // للتأكد من تكرار الأغنية
// ----------------------------------------------------

/* SETUP */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);
camera.position.z = 500;

const renderer = new THREE.WebGLRenderer();
renderer.setPixelRatio(window.devicePixelRatio > 1 ? 2 : 1);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

/* CONTROLS */
const controlsWebGL = new THREE.OrbitControls(camera, renderer.domElement);

// إضافة تشغيل الصوت عند أول تفاعل للمستخدم (ضروري للمتصفحات الحديثة)
let started = false;
window.addEventListener('click', () => {
    if (!started) {
        audio.play().catch(error => {
            console.log("Audio playback failed, possibly due to browser restrictions:", error);
        });
        started = true;
    }
}, { once: true });


/* PARTICLES */
// إنشاء جدول زمني عام لـ GSAP
const tl = gsap.timeline({
  repeat: -1,
  yoyo: true 
});

const path = document.querySelector("path");
const length = path.getTotalLength();
const vertices = [];
const TEXT_ANIMATION_DURATION = 5.5; 

for (let i = 0; i < length; i += 0.1) {
  const point = path.getPointAtLength(i);
  const vector = new THREE.Vector3(point.x, -point.y, 0);
  vector.x += (Math.random() - 0.5) * 30;
  vector.y += (Math.random() - 0.5) * 30;
  vector.z += (Math.random() - 0.5) * 70;
  vertices.push(vector);
  
  const duration = gsap.utils.random(2, 5); 

  tl.from(vector, {
      x: 600 / 2,
      y: -552 / 2,
      z: 0,
      ease: "power2.inOut",
      duration: duration 
    },
    i * 0.002
  );
}

const geometry = new THREE.BufferGeometry().setFromPoints(vertices);
const material = new THREE.PointsMaterial( { color: 0xee5282, blending: THREE.AdditiveBlending, size: 3 } );
const particles = new THREE.Points(geometry, material);
particles.position.x -= 600 / 2;
particles.position.y += 552 / 2;
scene.add(particles);


// ----------------------------------------------------
// إضافة التحكم في ظهور واختفاء نص "Toto"
// ----------------------------------------------------
const heartText = document.querySelector(".heart-text");

// 1. حركة ظهور النص (متزامنة مع ظهور القلب)
tl.to(heartText, {
    opacity: 1,
    scale: 1.1,
    duration: 3, 
    ease: "power2.out"
  },
  0 // يبدأ مع بداية الجدول الزمني
);

// 2. حركة اختفاء النص (متزامنة مع اختفاء القلب)
tl.to(heartText, {
    opacity: 0,
    z: "random(50, 150)", 
    x: "random(-70, 70)", 
    y: "random(-70, 70)", 
    scale: 0.2,
    rotationX: "random(-30, 30)", 
    rotationY: "random(-30, 30)",
    ease: "power2.in", 
    duration: 3
  },
  tl.duration() - 3 // يبدأ قبل نهاية دورة القلب بثلاث ثواني
);
// ----------------------------------------------------


gsap.fromTo(scene.rotation, {
  y: -0.2
}, {
  y: 0.2,
  repeat: -1,
  yoyo: true,
  ease: 'power2.inOut',
  duration: 3
});

/* RENDERING */
function render() {
  requestAnimationFrame(render);
  geometry.setFromPoints(vertices);
  renderer.render(scene, camera);
}

/* EVENTS */
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", onWindowResize, false);

requestAnimationFrame(render);