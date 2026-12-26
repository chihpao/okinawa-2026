import * as T from 'three'

const tau = Math.PI * 2
const red = 0xe33820,
  tile = 0xb92719,
  cream = 0xfff4cf,
  yellow = 0xffba19,
  dark = 0x341c28
export function createWorld(canvas, control) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.1, 120)
  scene.background = new T.Color(0x59cfff)
  scene.fog = new T.Fog(0xacecff, 24, 65)
  scene.add(new T.HemisphereLight(0xfffaff, 0xffd6c5, 1.75))
  const sun = new T.DirectionalLight(0xfff4da, 2.1)
  sun.position.set(-6, 10, 6)
  scene.add(sun)
  const shapes = [
    new T.SphereGeometry(1, 16, 12),
    new T.BoxGeometry(),
    new T.CylinderGeometry(1, 1, 1, 32),
    new T.CylinderGeometry(0.57, 1, 1, 4),
    new T.ConeGeometry(1, 1, 16),
  ]
  const materials = new Map()
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function part(parent, type, color, x, y, z, w, h = w, d = w) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color }))
    const m = new T.Mesh(shapes[type], materials.get(color))
    parent.add(m)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  const ball = (p, ...a) => part(p, 0, ...a),
    box = (p, ...a) => part(p, 1, ...a),
    tube = (p, ...a) => part(p, 2, ...a)
  tube(scene, 0x0abed2, 0, -0.56, 0, 90, 0.2)
  tube(scene, 0x65e9e0, 0, -0.45, 0, 13, 0.04, 10)
  tube(scene, 0xffffed, 0, -0.43, 0, 11.65, 0.05, 9.12)
  tube(scene, 0xffdb91, 0, -0.35, 0, 11.5, 0.7, 9)
  tube(scene, 0x88ce4a, 0, 0.01, -2.7, 9, 0.04, 5.7)
  const waves = group(scene)
  for (let i = 0; i < 150; i++) {
    const a = i * 2.4,
      r = 12 + (i % 23)
    ball(
      waves,
      0xddffff,
      r * Math.cos(a),
      -0.41,
      r * Math.sin(a),
      0.12 + (i % 7) * 0.09,
      0.013,
      0.055,
    )
  }
  for (let i = -5; i <= 5; i++) {
    for (let j = 0; j < 5; j++)
      ball(
        scene,
        0xffffff,
        i * 8 + j,
        5 + Math.sin(i * 4) + Math.sin(j * 0.8) * 1.3,
        -25 - (i % 3),
        2,
        1.2,
        2,
      )
    ball(scene, 0x459fa0, i * 8, 0, -32, 6, 1.4 + Math.cos(i * 5), 4)
  }
  // Soft contact patches stay inexpensive on mobile GPUs.
  for (const [x, z, r] of [
    [0, -5, 3.4],
    [-6, -4, 1.65],
    [6, -5, 2.4],
    [-3.9, -4, 1],
    [3.9, -4, 1],
  ]) {
    ball(scene, 0x62ae35, x, 0.036, z, r, 0.008, r * 0.62)
  }
  for (let i = 0; i < 175; i++) {
    const x = Math.sin(i * 321) * 10,
      z = Math.cos(i * 117) * 8.7
    if ((x * x) / 121 + (z * z) / 74 > 1) continue
    const grass = (x * x) / 81 + (z + 2.7) ** 2 / 32 < 1
    if (grass && Math.abs(x) < 1.3) continue
    ball(
      scene,
      grass ? 0xb4e54e : 0xf5be76,
      x,
      grass ? 0.038 : 0.007,
      z,
      0.04 + (i % 4) * 0.026,
      0.009,
      0.052,
    )
  }
  const palace = group(scene, 0, 0, -6)
  box(palace, 0xba986d, 0, 0.34, 0, 5.6, 0.7, 2.6)
  for (let i = 0; i < 5; i++) box(palace, cream, 0, 0.07 * i, 2.25 - i * 0.2, 1.7, 0.13, 0.25)
  for (let i = 0; i < 2; i++) {
    const w = 5 - i * 2,
      y = 0.7 + i * 1.47
    box(palace, red, 0, y + 0.55, 0, w, 1.1, 2)
    for (let j = -w + 1; j < w; j += 2) {
      box(palace, 0x502933, j * 0.5, y + 0.49, 1, 0.64, 0.96, 0.04)
      for (const offset of [-0.18, 0, 0.18])
        box(palace, red, j * 0.5 + offset, y + 0.5, 1.03, 0.035, 0.9, 0.04)
      box(palace, yellow, j * 0.5, y + 0.97, 1.05, 0.75, 0.08, 0.1)
    }
    for (let k = -w; k <= w; k++) {
      box(palace, yellow, k * 0.5, y + 1.03, 1.21, 0.14, 0.17, 0.18)
      box(palace, red, k * 0.5, y + 1.26, 1.44, 0.09, 0.09, 0.56).rotation.x = 0.61
    }
    box(palace, cream, 0, y + 0.11, 1.09, w, 0.07, 0.11)
    box(palace, cream, 0, y + 1, 0, w + 0.3, 0.12, 2.25)
    const roof = part(palace, 3, tile, 0, y + 1.38, 0, 1, 0.72, 1)
    roof.geometry = shapes[3].clone().rotateY(Math.PI / 4)
    roof.rotation.y = 0
    roof.scale.set((w + 1.3) * 0.71, 0.72, 2.3)
    box(palace, red, 0, y + 1.76, 0, w * 0.85, 0.12, 1.87)
    for (const side of [-1, 1]) ball(palace, yellow, side * w * 0.4, y + 1.91, 0, 0.14)
  }
  const tower = group(scene, -6.2, 0, -4.7)
  for (let i = 0; i < 5; i++)
    tube(tower, i % 2 ? red : cream, 0, 0.37 + i * 0.74, 0, 0.86 - i * 0.06, 0.75)
  tube(tower, dark, 0, 3.75, 0, 0.85, 0.15)
  tube(tower, yellow, 0, 4.2, 0, 0.54, 0.8)
  part(tower, 4, red, 0, 4.95, 0, 0.79, 0.84)
  const wheel = group(scene, 6, 2.55, -5)
  for (const side of [-1, 1])
    box(scene, cream, 6 + side * 0.47, 1.3, -5, 0.2, 2.95, 0.2).rotation.z = side * 0.36
  const rim = new T.Mesh(new T.TorusGeometry(2, 0.09, 8, 48), materials.get(red))
  wheel.add(rim)
  const cabins = []
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    box(wheel, cream, 0, 0, 0, 0.055, 4, 0.05).rotation.z = a
    const car = group(wheel, 2 * Math.cos(a), 2 * Math.sin(a), 0.15)
    ball(car, [red, yellow, 0x259beb][i % 3], 0, 0, 0, 0.32, 0.33, 0.28)
    box(car, 0x243c59, 0, 0.05, 0.25, 0.39, 0.22, 0.05)
    cabins.push(car)
  }
  ball(wheel, yellow, 0, 0, 0.2, 0.42)
  function palm(x, z, s) {
    const p = group(scene, x, 0, z)
    p.scale.setScalar(s)
    tube(p, 0xb65d29, 0, 1.25, 0, 0.15, 2.5)
    for (let j = 0; j < 8; j++) {
      const branch = group(p, 0, 2.5, 0)
      branch.rotation.y = (j * tau) / 8
      ball(branch, j % 2 ? 0x36ae48 : 0x078d57, 0.73, 0, 0, 0.92, 0.18, 0.35).rotation.z =
        j % 2 ? 0.33 : -0.42
    }
    ball(p, 0x935023, 0.15, 2.21, 0.16, 0.23)
  }
  for (const side of [-1, 1]) {
    ball(scene, 0xe4ad60, side * 6.4, 0.004, 4, 1.13, 0.018, 0.61)
    palm(side * 3.9, -4, 0.87)
    palm(side * 8.5, -1, 1.2)
    palm(side * 6.4, 4, 0.94)
    for (let i = 0; i < 24; i++) {
      const x = side * (3 + (i % 6)),
        z = -4.2 - Math.floor(i / 6) * 0.7
      ball(scene, i % 2 ? 0x38aa48 : 0x88cd38, x, 0.15, z, 0.8, 0.45 + (i % 3) * 0.17, 0.69)
    }
    for (let i = 0; i < 9; i++) {
      const x = side * (3.8 + i * 0.41),
        z = 4.6 - Math.sin(i) * 0.5 - i * 0.1
      ball(scene, 0x24aa58, x, 0.15, z, 0.42, 0.38, 0.42)
      ball(scene, i % 2 ? red : yellow, x, 0.46, z + 0.22, 0.14)
    }
  }
  for (let i = 0; i < 7; i++) ball(scene, 0xffdf9b, 0, 0.035, 1.9 - i * 0.77, 1.2, 0.02, 0.49)
  const shark = group(scene, 8, -0.13, 7)
  ball(shark, 0x1784c4, 0, 0, 0, 1.75, 0.78, 0.94)
  ball(shark, cream, -0.25, -0.25, 0.05, 1.55, 0.6, 0.94)
  ball(shark, dark, -1.05, 0.16, 0.74, 0.105)
  part(shark, 4, 0x1784c4, 0.4, 0.8, 0, 0.42, 0.94)
  ball(shark, 0x1784c4, 1.8, 0.15, 0, 0.38, 0.84, 0.15)
  for (let i = 0; i < 6; i++) ball(shark, cream, i * 0.29 - 0.73, 0.53, 0.61, 0.065)
  // Shisa with a curled mane, paired fangs and independently swinging paws.
  const hero = group(scene, 0, 0.06, 5),
    body = group(hero),
    legs = []
  const fur = 0xff8423,
    mane = 0xc84016
  ball(body, fur, 0, 0.48, 0, 0.42, 0.39, 0.53)
  const head = group(body, 0, 1, 0.17)
  ball(head, fur, 0, 0, 0, 0.61, 0.58, 0.53)
  for (let i = 0; i < 13; i++) {
    const a = (i * tau) / 13
    ball(head, mane, 0.59 * Math.cos(a), 0.53 * Math.sin(a), -0.08, 0.205)
    ball(head, fur, 0.61 * Math.cos(a), 0.55 * Math.sin(a), 0.065, 0.096)
  }
  ball(head, dark, 0, -0.21, 0.47, 0.345, 0.19, 0.09)
  ball(head, 0xff6264, 0, -0.29, 0.55, 0.16, 0.084, 0.04)
  for (const side of [-1, 1]) {
    part(head, 4, fur, side * 0.49, 0.51, 0, 0.21, 0.46).rotation.z = -side * 0.44
    ball(head, cream, side * 0.237, 0.11, 0.45, 0.154, 0.18, 0.075)
    ball(head, dark, side * 0.23, 0.11, 0.52, 0.087, 0.115, 0.038)
    ball(head, 0xffffff, side * 0.23 - 0.024, 0.15, 0.554, 0.03)
    ball(head, mane, side * 0.24, 0.315, 0.396, 0.19, 0.056, 0.075).rotation.z = side * 0.27
    ball(head, cream, side * 0.124, -0.055, 0.527, 0.157, 0.108, 0.084)
    part(head, 4, cream, side * 0.22, -0.182, 0.56, 0.055, 0.15).rotation.z = Math.PI
    for (const z of [-0.29, 0.29]) {
      const leg = group(body, side * 0.26, 0.41, z)
      ball(leg, fur, 0, -0.14, 0, 0.14, 0.21, 0.14)
      ball(leg, cream, 0, -0.28, 0.05, 0.16, 0.105, 0.2)
      legs.push(leg)
    }
  }
  ball(head, dark, 0, 0.007, 0.61, 0.102, 0.068, 0.045)
  ball(body, mane, 0, 0.72, -0.53, 0.17, 0.3, 0.17)
  // Sea-facing direction sign
  const sign = group(scene, 2.45, 0, 2.75)
  box(sign, 0x934828, 0, 0.51, 0, 0.11, 1, 0.11)
  box(sign, cream, 0, 1, 0, 1.2, 0.44, 0.12)
  box(sign, 0x098397, 0, 1, 0.075, 0.74, 0.072, 0.03)
  for (const side of [-1, 1])
    box(sign, 0x098397, 0.28, 1 + side * 0.076, 0.08, 0.28, 0.08, 0.03).rotation.z = -side * 0.65
  const shade = ball(scene, 0x885529, 0, 0.057, 5, 0.65, 0.01, 0.43)
  shade.material.transparent = true
  shade.material.opacity = 0.34
  // Batch immobile scenery, sharing geometry across repeated details.
  scene.updateMatrixWorld()
  const batches = new Map()
  for (const root of [...scene.children]) {
    if ([wheel, shark, hero, shade].includes(root)) continue
    root.traverse((obj) => {
      if (!obj.isMesh) return
      const key = obj.geometry.uuid + obj.material.uuid
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key).push(obj)
    })
  }
  for (const objects of batches.values()) {
    if (objects.length < 2) continue
    const batch = new T.InstancedMesh(objects[0].geometry, objects[0].material, objects.length)
    objects.forEach((o, i) => {
      batch.setMatrixAt(i, o.matrixWorld)
      o.removeFromParent()
    })
    scene.add(batch)
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let last = performance.now(),
    speed = 0,
    step = 0,
    time = 0,
    frame
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w < h ? 69 : 55
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  const pos = hero.position
  function tick(now) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min(0.08, (now - last) * 0.001)
    last = now
    if (document.hidden || document.querySelector('dialog[open]')) return
    if (!reduced.matches) time += dt
    const [dx, dz] = control.axis()
    const stride = Math.min(1, Math.hypot(dx, dz)),
      distance = dt * 4.5 * stride
    if (stride) {
      const angle = Math.atan2(dx, dz)
      hero.rotation.y +=
        Math.atan2(Math.sin(angle - hero.rotation.y), Math.cos(angle - hero.rotation.y)) *
        Math.min(dt * 16, 1)
      pos.z = T.MathUtils.clamp(pos.z + Math.cos(angle) * distance, -3.2, 7.75)
      const bound = Math.min(8, 10.6 * Math.sqrt(1 - (pos.z / 8.35) ** 2))
      pos.x = T.MathUtils.clamp(pos.x + Math.sin(angle) * distance, -bound, bound)
      step += distance * 3.2
    }
    if (control.jump && pos.y <= 0.06) speed = 6
    control.jump = false
    speed -= dt * 15
    pos.y = Math.max(0.06, pos.y + speed * dt)
    if (pos.y === 0.06) speed = 0
    legs.forEach((leg, i) => (leg.rotation.x = [1, -1, -1, 1][i] * Math.sin(step) * 0.64 * stride))
    body.position.y = Math.abs(Math.sin(step)) * 0.07 * stride
    head.rotation.z = 0.035 * Math.sin(time * 2)
    shade.position.set(pos.x, 0.057, pos.z)
    wheel.rotation.z = time * 0.16
    cabins.forEach((car) => (car.rotation.z = -wheel.rotation.z))
    shark.position.y = -0.13 + 0.08 * Math.sin(time * 2)

    const portrait = camera.aspect < 0.85
    camera.position.set(pos.x * 0.92, portrait ? 5.5 : 4.35, pos.z + (portrait ? 7.9 : 7.3))
    camera.rotation.x = portrait ? -0.26 : -0.29
    const distances = [
      [-6, -3],
      [0, -3],
      [6, -3],
      [6, 5],
    ].map(([x, z]) => Math.hypot(pos.x - x, pos.z - z))
    control.near.value = distances.findIndex((d) => d < 2.4)
    canvas.dataset.position = [pos.x, pos.y, pos.z].map((n) => n.toFixed(2)).join(',')
    renderer.render(scene, camera)
  }
  tick(last)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      o.geometry?.dispose()
    })
    materials.forEach((m) => m.dispose())
    renderer.dispose()
  }
}
