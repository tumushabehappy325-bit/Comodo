'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { Footer } from '@/components/footer'

type Scenario = 'welding' | 'lab-experiment' | 'assembly-line'
type Equipment = 'flask' | 'burner' | 'rack'
type AlertState = 'idle' | 'sending' | 'sent' | 'error'

const startPosition = new THREE.Vector3(0, 1.5, 0)
const labSteps = [
  new THREE.Vector3(0, 1.5, 0),
  new THREE.Vector3(1.2, 1.5, 0),
  new THREE.Vector3(1.2, 1.5, 0),
  new THREE.Vector3(2.1, 1.5, 0),
]

const scenarios: Record<Scenario, { label: string; floor: string; ambient: string; ambientIntensity: number; accent: string; target: [number, number, number][] }> = {
  welding: { label: 'Welding bay', floor: '#454b50', ambient: '#d9e5ec', ambientIntensity: 1.15, accent: '#ff8a3d', target: [[-2.9, 1.25, 0.75], [-1.2, 1.25, 0.75]] },
  'lab-experiment': { label: 'Lab experiment', floor: '#667078', ambient: '#dcecff', ambientIntensity: 1.45, accent: '#8dc9e8', target: [[0, 1.35, 0], [1.2, 1.35, 0], [2.1, 1.35, 0]] },
  'assembly-line': { label: 'Assembly line', floor: '#3e4549', ambient: '#e9e1cf', ambientIntensity: 1.05, accent: '#e6bd54', target: [[-2.5, 1.35, 0.7], [0, 1.35, 0.7], [2.2, 1.35, 0.7]] },
}

function Segment({ position, rotation = [0, 0, 0], length = 0.42, radius = 0.11, material }: { position: [number, number, number]; rotation?: [number, number, number]; length?: number; radius?: number; material: THREE.Material }) {
  return <mesh castShadow position={position} rotation={rotation}><capsuleGeometry args={[radius, length, 4, 8]} /><primitive object={material} attach="material" /></mesh>
}

function HandRig({ position, held }: { position: THREE.Vector3; held: Equipment | null }) {
  const ref = useRef<THREE.Group>(null)
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c98e6e', roughness: 0.78, metalness: 0 }), [])

  useFrame(() => {
    if (!ref.current) return
    ref.current.position.lerp(position, 0.18)
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, held ? -0.06 : 0, 0.12)
  })

  const curl = held ? -0.9 : -0.42

  return <group ref={ref}>
    <mesh castShadow><boxGeometry args={[0.72, 0.42, 0.32]} /><primitive object={skin} attach="material" /></mesh>
    {[-0.28, -0.1, 0.08, 0.26].map((x, i) => (
      <group key={x} position={[x, 0.23, 0]} rotation={[0, 0, curl - i * 0.04]}>
        <Segment position={[0, 0.18, 0]} length={0.32} material={skin} />
        <Segment position={[0, 0.5, 0]} length={0.27} rotation={[0, 0, -0.08]} material={skin} />
        <mesh castShadow position={[0, 0.76, 0]}><sphereGeometry args={[0.115, 8, 6]} /><primitive object={skin} attach="material" /></mesh>
      </group>
    ))}
    <group position={[0.37, 0.02, 0.02]} rotation={[0, 0, held ? 0.85 : 0.35]}>
      <Segment position={[0.18, 0, 0]} length={0.34} rotation={[0, 0, 1.2]} material={skin} />
      <mesh castShadow position={[0.36, 0.02, 0]}><sphereGeometry args={[0.12, 8, 6]} /><primitive object={skin} attach="material" /></mesh>
    </group>
    {held && <mesh position={[0, 0.02, 0.25]}><ringGeometry args={[0.5, 0.55, 24]} /><meshBasicMaterial color="#8dc9e8" transparent opacity={0.5} /></mesh>}
  </group>
}

function Flask({ held }: { held: boolean }) {
  return <group position={[0, held ? 0.32 : 1.48, 0]}>
    <mesh castShadow><coneGeometry args={[0.4, 0.82, 8]} /><meshPhysicalMaterial color="#b9e0e2" transparent opacity={0.58} roughness={0.08} metalness={0.04} transmission={0.15} emissive={held ? '#4d9ba7' : '#000000'} emissiveIntensity={held ? 0.18 : 0} /></mesh>
    <mesh castShadow position={[0, 0.62, 0]}><cylinderGeometry args={[0.13, 0.13, 0.62, 12]} /><meshPhysicalMaterial color="#d8f2f0" transparent opacity={0.5} roughness={0.06} transmission={0.18} /></mesh>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.31, 0.31, 0.04, 16]} /><meshStandardMaterial color="#58a9ab" emissive="#2c8587" emissiveIntensity={0.4} /></mesh>
  </group>
}

function Burner() {
  return <group position={[1.2, 1.38, 0]}>
    <mesh castShadow><cylinderGeometry args={[0.34, 0.42, 0.28, 16]} /><meshStandardMaterial color="#59636a" roughness={0.42} metalness={0.8} /></mesh>
    <mesh castShadow position={[0, 0.35, 0]}><cylinderGeometry args={[0.14, 0.18, 0.5, 12]} /><meshStandardMaterial color="#67737a" metalness={0.72} roughness={0.32} /></mesh>
    <mesh position={[0, 0.76, 0]}><coneGeometry args={[0.18, 0.5, 8]} /><meshStandardMaterial color="#ffb24a" emissive="#ff6a2c" emissiveIntensity={1.5} transparent opacity={0.86} /></mesh>
    <pointLight color="#ff7c34" intensity={1.2} distance={2} position={[0, 0.8, 0]} />
  </group>
}

function Rack() {
  return <group position={[-1.7, 1.42, 0]}>
    <mesh castShadow><boxGeometry args={[1.45, 0.42, 0.62]} /><meshStandardMaterial color="#59666c" roughness={0.65} metalness={0.5} /></mesh>
    {[-0.48, -0.16, 0.16, 0.48].map((x) => <mesh key={x} castShadow position={[x, 0.42, 0]}><cylinderGeometry args={[0.09, 0.09, 0.9, 12]} /><meshPhysicalMaterial color="#c4e9ed" transparent opacity={0.48} roughness={0.05} transmission={0.2} /></mesh>)}
  </group>
}

function LabLayout({ held, holding }: { held: Equipment | null; holding: boolean }) {
  return <group>
    <mesh receiveShadow castShadow position={[0, 1.05, 0]}><boxGeometry args={[6, 0.24, 2.8]} /><meshStandardMaterial color="#d9ddd9" roughness={0.52} metalness={0.02} /></mesh>
    <mesh castShadow position={[0, 2.45, -1.12]}><boxGeometry args={[6.2, 2.6, 0.14]} /><meshStandardMaterial color="#839096" roughness={0.82} /></mesh>
    {[-2.3, -1.2, -0.1, 1, 2.1].map((x) => <mesh key={x} position={[x, 2.25, -1.02]}><boxGeometry args={[0.04, 2.2, 0.03]} /><meshStandardMaterial color="#aeb9bc" /></mesh>)}
    <mesh castShadow position={[2.05, 1.23, -0.18]}><boxGeometry args={[1.05, 0.16, 0.95]} /><meshStandardMaterial color="#b2bcc0" roughness={0.3} metalness={0.35} /></mesh>
    <mesh position={[2.05, 1.34, -0.18]}><boxGeometry args={[0.72, 0.04, 0.62]} /><meshStandardMaterial color="#5b7e87" roughness={0.12} metalness={0.12} /></mesh>
    <Rack />
    {!holding && <Flask held={false} />}
    {holding && held === 'flask' && <Flask held />}
    {held !== 'burner' && <Burner />}
  </group>
}

function Tool({ scenario, position, held }: { scenario: Scenario; position: THREE.Vector3; held: Equipment | null }) {
  if (scenario === 'lab-experiment') return <HandRig position={position} held={held} />

  return <group position={position}>
    <mesh castShadow rotation={[0, 0, -0.65]}><cylinderGeometry args={[0.08, 0.08, 0.95, 12]} /><meshStandardMaterial color="#cf7f48" metalness={0.45} /></mesh>
    <mesh castShadow position={[0, -0.48, 0]}><sphereGeometry args={[0.18, 12, 8]} /><meshStandardMaterial color="#343a3d" roughness={0.8} /></mesh>
  </group>
}

function InteractionSurface({ onMove, onClick }: { onMove: (p: THREE.Vector3) => void; onClick: (p: THREE.Vector3) => void }) {
  const { camera, raycaster, pointer } = useThree()
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.25), [])
  const point = useMemo(() => new THREE.Vector3(), [])

  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.25, 0]} onPointerMove={() => {
    raycaster.setFromCamera(pointer, camera)
    raycaster.ray.intersectPlane(plane, point)
    onMove(point.clone())
  }} onClick={() => onClick(point.clone())} visible={false}>
    <planeGeometry args={[22, 22]} />
  </mesh>
}

function TargetPath({ points, color, complete, activeIndex }: { points: [number, number, number][]; color: string; complete: boolean; activeIndex: number }) {
  return <group>
    {points.map((p, i) => {
      const active = i === activeIndex && !complete
      const done = complete || i < activeIndex
      return <group key={i} position={p} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh><circleGeometry args={[active ? 0.34 : 0.22, 32]} /><meshStandardMaterial color={done ? '#a8d9c3' : color} emissive={done ? '#a8d9c3' : color} emissiveIntensity={active ? 0.85 : 0.4} transparent opacity={active ? 0.92 : 0.58} /></mesh>
        {active && <mesh><ringGeometry args={[0.43, 0.47, 32]} /><meshBasicMaterial color="#f4f5f4" transparent opacity={0.72} /></mesh>}
      </group>
    })}
  </group>
}

function CursorMarker({ position, color, inside }: { position: THREE.Vector3; color: string; inside: boolean }) {
  return <group position={[position.x, 1.27, position.z]} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh><ringGeometry args={[0.28, 0.33, 32]} /><meshBasicMaterial color={inside ? color : '#ff6a5c'} transparent opacity={0.9} /></mesh>
    <mesh><circleGeometry args={[0.05, 16]} /><meshBasicMaterial color="#f4f5f4" transparent opacity={0.95} /></mesh>
  </group>
}

function CameraRig({ zoom }: { zoom: number }) {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(8 / zoom, 6.5 / zoom, 9 / zoom)
    camera.lookAt(0, 1, 0)
    camera.updateProjectionMatrix()
  }, [camera, zoom])

  return null
}

function HandControlPad({ position, accent, onMoveTo, onAct }: { position: THREE.Vector3; accent: string; onMoveTo: (point: THREE.Vector3) => void; onAct: () => void }) {
  const padRef = useRef<HTMLDivElement>(null)

  function moveFromPointer(event: React.PointerEvent<HTMLDivElement>) {
    const rect = padRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1)
    const y = THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height, 0, 1)
    const worldX = THREE.MathUtils.lerp(-4.2, 4.2, x)
    const worldZ = THREE.MathUtils.lerp(-1.8, 1.8, y)
    onMoveTo(new THREE.Vector3(worldX, 1.5, worldZ))
  }

  const thumbX = `${THREE.MathUtils.mapLinear(position.x, -4.2, 4.2, 0, 100)}%`
  const thumbY = `${THREE.MathUtils.mapLinear(position.z, -1.8, 1.8, 0, 100)}%`

  return <div className="border-t border-[#566066] pt-3">
    <div className="mb-2 flex items-center justify-between gap-3">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#aab3b7]">Hand control</span>
      <button type="button" onClick={onAct} className="border border-[#8dc9e8] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#dcecff] hover:bg-[#3a4247]">Grab</button>
    </div>
    <div
      ref={padRef}
      role="application"
      aria-label="Hand drag control"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        moveFromPointer(event)
      }}
      onPointerMove={(event) => {
        if (event.buttons === 0 && event.pointerType !== 'touch') return
        moveFromPointer(event)
      }}
      onDoubleClick={onAct}
      className="relative h-24 touch-none overflow-hidden border border-[#566066] bg-[#202528] sm:h-32"
    >
      <div className="absolute left-1/2 top-0 h-full w-px bg-[#566066]/70" />
      <div className="absolute left-0 top-1/2 h-px w-full bg-[#566066]/70" />
      <div className="absolute inset-3 border border-[#566066]/70" />
      <div
        className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-xl"
        style={{ left: thumbX, top: thumbY, backgroundColor: accent }}
      />
    </div>
  </div>
}

function BuildMe({ scenario: initialScenario = 'welding' }: { scenario?: Scenario }) {
  const [scenario, setScenario] = useState(initialScenario)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [traineeName, setTraineeName] = useState('')
  const [toolPosition, setToolPosition] = useState(startPosition.clone())
  const [score, setScore] = useState(0)
  const [priorScore, setPriorScore] = useState(0)
  const [status, setStatus] = useState('Move to the first marker.')
  const [complete, setComplete] = useState(false)
  const [held, setHeld] = useState<Equipment | null>(null)
  const [targetIndex, setTargetIndex] = useState(0)
  const [labStep, setLabStep] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [alertState, setAlertState] = useState<AlertState>('idle')
  const [alertMessage, setAlertMessage] = useState('')
  const lastEvent = useRef<Record<string, number>>({})
  const config = scenarios[scenario]
  const target = config.target
  const inside = toolPosition.x > -3.5 && toolPosition.x < 3.5 && toolPosition.z > -1.2 && toolPosition.z < 1.4

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return

      const key = event.key.toLowerCase()
      if (key === 'enter' || key === ' ') {
        event.preventDefault()
        interact(toolPosition)
        return
      }

      const controls: Record<string, [number, number]> = {
        arrowleft: [-0.25, 0],
        a: [-0.25, 0],
        arrowright: [0.25, 0],
        d: [0.25, 0],
        arrowup: [0, -0.25],
        w: [0, -0.25],
        arrowdown: [0, 0.25],
        s: [0, 0.25],
      }

      const delta = controls[key]
      if (!delta) return
      event.preventDefault()
      moveTool(delta[0], delta[1])
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toolPosition, scenario, held, score, targetIndex, complete])

  async function notify(type: 'hazard' | 'improvement', detail: string) {
    if (!phoneNumber.trim()) {
      setAlertMessage('Add instructor phone to send SMS.')
      return
    }

    const key = `${scenario}-${type}`
    if (Date.now() - (lastEvent.current[key] || 0) < 10000) return
    lastEvent.current[key] = Date.now()
    setAlertState('sending')

    try {
      const r = await fetch('/api/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, scenario, traineeName, score, detail, phoneNumber: phoneNumber.trim() }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      setAlertState('sent')
      setAlertMessage(`${type === 'hazard' ? 'Hazard' : 'Improvement'} SMS queued.`)
    } catch (e) {
      setAlertState('error')
      setAlertMessage(e instanceof Error ? e.message : 'SMS unavailable.')
    }
  }

  function moveTool(dx: number, dz: number) {
    setToolPosition((current) => new THREE.Vector3(
      THREE.MathUtils.clamp(current.x + dx, -4.2, 4.2),
      1.5,
      THREE.MathUtils.clamp(current.z + dz, -1.8, 1.8),
    ))
  }

  function moveTo(point: THREE.Vector3) {
    setToolPosition(point.clone())
  }

  function interact(point: THREE.Vector3) {
    if (scenario === 'lab-experiment') {
      handleLabInteraction(point)
      return
    }

    const currentTarget = target[Math.min(targetIndex, target.length - 1)]
    const distance = Math.hypot(point.x - currentTarget[0], point.z - currentTarget[2])

    if (distance > 0.75) {
      setStatus('Hazard: tool outside safe zone.')
      void notify('hazard', 'Tool left the safe training path.')
      return
    }

    const nextIndex = targetIndex + 1
    const nextScore = Math.min(100, Math.round((nextIndex / target.length) * 100))
    setTargetIndex(nextIndex)
    setScore(nextScore)
    setComplete(nextIndex >= target.length)
    setStatus(nextIndex >= target.length ? 'Completed safely. Instructor can review score.' : 'Good trace. Continue to the next marker.')

    if (nextIndex >= target.length) void notify('improvement', `${config.label} completed safely.`)
  }

  function handleLabInteraction(point: THREE.Vector3) {
    if (!held && point.distanceTo(new THREE.Vector3(0, 1.5, 0)) < 1.15) {
      setHeld('flask')
      setLabStep(1)
      setTargetIndex(1)
      setStatus('Flask secured. Move it to the burner zone.')
      return
    }

    if (held === 'flask' && point.distanceTo(new THREE.Vector3(1.2, 1.5, 0)) < 1.1) {
      setHeld(null)
      setScore(50)
      setLabStep(2)
      setTargetIndex(1)
      setStatus('Flask placed safely. Pick up the burner.')
      return
    }

    if (!held && point.distanceTo(new THREE.Vector3(1.2, 1.5, 0)) < 1.0) {
      setHeld('burner')
      setLabStep(3)
      setTargetIndex(2)
      setStatus('Burner secured. Move it to the safe shutdown pad.')
      return
    }

    if (held === 'burner' && point.distanceTo(new THREE.Vector3(2.1, 1.5, 0)) < 1.0) {
      setHeld(null)
      setScore(100)
      setComplete(true)
      setLabStep(4)
      setTargetIndex(3)
      setStatus('Experiment complete. Safe handling confirmed.')
      void notify('improvement', 'Lab experiment completed safely.')
      return
    }

    setStatus('Hazard: return equipment to its marked zone.')
    void notify('hazard', 'Equipment moved outside its safe zone.')
  }

  function nextSafeStep() {
    if (complete) return

    if (scenario === 'lab-experiment') {
      const point = labSteps[Math.min(labStep, labSteps.length - 1)]
      moveTo(point)
      interact(point)
      return
    }

    const point = target[Math.min(targetIndex, target.length - 1)]
    const next = new THREE.Vector3(point[0], 1.5, point[2])
    moveTo(next)
    interact(next)
  }

  function triggerHazard() {
    const hazard = new THREE.Vector3(3.9, 1.5, 1.65)
    moveTo(hazard)
    interact(hazard)
  }

  function reset() {
    setPriorScore(Math.max(priorScore, score))
    setScore(0)
    setComplete(false)
    setHeld(null)
    setTargetIndex(0)
    setLabStep(0)
    setStatus('Move to the first marker.')
    setToolPosition(startPosition.clone())
    setAlertMessage('')
    setAlertState('idle')
  }

  function changeScenario(nextScenario: Scenario) {
    setScenario(nextScenario)
    setPriorScore(Math.max(priorScore, score))
    setScore(0)
    setComplete(false)
    setHeld(null)
    setTargetIndex(0)
    setLabStep(0)
    setStatus('Move to the first marker.')
    setToolPosition(startPosition.clone())
  }

  function adjustZoom(delta: number) {
    setZoom((current) => THREE.MathUtils.clamp(Number((current + delta).toFixed(2)), 0.75, 1.65))
  }

  return <div className="relative min-h-screen w-full overflow-hidden bg-[#252a2d] text-[#eef1f2]">
    <Canvas shadows camera={{ position: [8, 6.5, 9], fov: 42 }}>
      <CameraRig zoom={zoom} />
      <color attach="background" args={['#252a2d']} />
      <ambientLight color={config.ambient} intensity={config.ambientIntensity} />
      <rectAreaLight color="#f5f1df" intensity={5} width={5} height={1} position={[0, 6, 0]} rotation={[0, 0, 0]} />
      <directionalLight castShadow color="#fff8ee" intensity={1.3} position={[4, 7, 4]} />
      <pointLight color="#8dc9e8" intensity={1.1} distance={7} position={[-4, 3, -3]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.03, 0]}><planeGeometry args={[22, 22]} /><meshStandardMaterial color={config.floor} roughness={0.84} metalness={0.18} /></mesh>
      <gridHelper args={[22, 22, '#596166', '#353b3f']} />
      {scenario === 'lab-experiment' ? <LabLayout held={held} holding={Boolean(held)} /> : scenario === 'welding' ? <WeldingLayout /> : <AssemblyLayout accent={config.accent} />}
      <TargetPath points={target} color={config.accent} complete={complete} activeIndex={targetIndex} />
      <CursorMarker position={toolPosition} color={config.accent} inside={inside} />
      <InteractionSurface onMove={setToolPosition} onClick={interact} />
      <Tool scenario={scenario} position={toolPosition} held={held} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.42} scale={12} blur={2.6} far={5} resolution={512} color="#111416" />
      <OrbitControls makeDefault minDistance={4} maxDistance={17} target={[0, 1, 0]} enableDamping />
    </Canvas>

    <div className="pointer-events-none absolute inset-0 overflow-y-auto p-3 sm:p-6 lg:p-8">
      <div className="flex min-h-full flex-col justify-between gap-4">
      <header className="pointer-events-auto flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <img src="/comodo-logo.svg" alt="Comodo" className="h-10 w-10 shrink-0 rounded-md bg-white p-1 shadow-xl sm:h-12 sm:w-12" />
          <div>
            <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#aab3b7]">Comodo / safety trainer</div>
            <h1 className="font-mono text-xl font-medium tracking-tight text-[#f4f5f4] sm:text-3xl">Industrial safety simulation</h1>
          </div>
        </div>
        <div className="pointer-events-auto hidden items-center gap-2 border border-[#566066] bg-[#2d3337]/85 p-2 font-mono text-[10px] uppercase tracking-wider text-[#aab3b7] backdrop-blur sm:flex">
          <button type="button" aria-label="Zoom out" onClick={() => adjustZoom(-0.15)} className="h-8 w-8 bg-[#3a4247] text-base leading-none text-[#f4f5f4] hover:bg-[#465057]">-</button>
          <span className="min-w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => adjustZoom(0.15)} className="h-8 w-8 bg-[#3a4247] text-base leading-none text-[#f4f5f4] hover:bg-[#465057]">+</button>
          <button type="button" onClick={() => setZoom(1)} className="h-8 bg-[#3a4247] px-2 text-[#f4f5f4] hover:bg-[#465057]">Fit</button>
        </div>
      </header>

      <div className="pointer-events-auto flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-md border-l-2 border-[#8dc9e8] bg-[#252a2d]/80 py-2 pl-3 backdrop-blur-sm sm:pl-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#aab3b7]">{config.label} / score {score}/100</p>
          <p className="mt-1 text-base font-medium text-[#f4f5f4] sm:text-xl">{status}</p>
          <p className="mt-2 font-mono text-xs text-[#aab3b7]">{held ? `Holding ${held}` : 'Empty hand'} | {inside ? 'inside workspace' : 'outside workspace'} | best {priorScore}/100</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={nextSafeStep} className="bg-[#8dc9e8] px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#252a2d] hover:bg-[#a8d9c3]">Next safe step</button>
            <button type="button" onClick={() => interact(toolPosition)} className="border border-[#8dc9e8] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#dcecff] hover:bg-[#3a4247]">Act here</button>
            <button type="button" onClick={triggerHazard} className="border border-[#ff8a3d] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#ffb078] hover:bg-[#3a4247]">Trigger hazard</button>
            <button type="button" onClick={reset} className="border border-[#566066] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#aab3b7] hover:bg-[#3a4247]">Reset</button>
          </div>
          <div className="mt-2 flex w-fit items-center gap-2 border border-[#566066] bg-[#2d3337]/85 p-1 font-mono text-[10px] uppercase tracking-wider text-[#aab3b7] sm:hidden">
            <button type="button" aria-label="Zoom out" onClick={() => adjustZoom(-0.15)} className="h-8 w-8 bg-[#3a4247] text-base leading-none text-[#f4f5f4] hover:bg-[#465057]">-</button>
            <span className="min-w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Zoom in" onClick={() => adjustZoom(0.15)} className="h-8 w-8 bg-[#3a4247] text-base leading-none text-[#f4f5f4] hover:bg-[#465057]">+</button>
            <button type="button" onClick={() => setZoom(1)} className="h-8 bg-[#3a4247] px-2 text-[#f4f5f4] hover:bg-[#465057]">Fit</button>
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-2 border border-[#566066] bg-[#2d3337]/95 p-3 shadow-2xl backdrop-blur sm:w-80 sm:gap-3">
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#aab3b7]">Environment</span>
            <select aria-label="Change environment scenario" value={scenario} onChange={(e) => changeScenario(e.target.value as Scenario)} className="cursor-pointer bg-[#3a4247] px-3 py-2 font-mono text-sm text-[#f4f5f4] outline-none">
              <option value="welding">Welding bay</option>
              <option value="lab-experiment">Lab experiment</option>
              <option value="assembly-line">Assembly line</option>
            </select>
          </label>

          <HandControlPad position={toolPosition} accent={config.accent} onMoveTo={moveTo} onAct={() => interact(toolPosition)} />

          <div className="grid grid-cols-3 gap-2 border-t border-[#566066] pt-3">
            <button type="button" onClick={() => moveTool(0, -0.25)} className="col-start-2 bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] hover:bg-[#465057]">Up</button>
            <button type="button" onClick={() => moveTool(-0.25, 0)} className="bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] hover:bg-[#465057]">Left</button>
            <button type="button" onClick={() => interact(toolPosition)} className="bg-[#8dc9e8] px-3 py-2 font-mono text-xs font-semibold text-[#252a2d] hover:bg-[#a8d9c3]">Act</button>
            <button type="button" onClick={() => moveTool(0.25, 0)} className="bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] hover:bg-[#465057]">Right</button>
            <button type="button" onClick={() => moveTool(0, 0.25)} className="col-start-2 bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] hover:bg-[#465057]">Down</button>
          </div>

          <div className="border-t border-[#566066] pt-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ffb078]">SMS settings</p>
            <input aria-label="Trainee name" value={traineeName} onChange={(e) => setTraineeName(e.target.value)} placeholder="Trainee name" className="mt-2 w-full bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] outline-none placeholder:text-[#7f898e]" />
            <input aria-label="Instructor phone" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Instructor phone +256..." className="mt-2 w-full bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] outline-none placeholder:text-[#7f898e]" />
            <button type="button" onClick={() => void notify('hazard', 'Manual training alert test.')} disabled={alertState === 'sending'} className="mt-2 w-full bg-[#ff8a3d] px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#252a2d]">{alertState === 'sending' ? 'Sending...' : 'Send test alert'}</button>
            {alertMessage && <p role="status" className={`mt-2 font-mono text-[10px] ${alertState === 'error' ? 'text-[#ffb078]' : 'text-[#a8d9c3]'}`}>{alertMessage}</p>}
          </div>
        </div>
      </div>
      </div>
    </div>
  </div>
}

function WeldingLayout() {
  return <group>
    <mesh castShadow position={[-2, 1.1, 0]}><boxGeometry args={[3.6, 0.2, 1.7]} /><meshStandardMaterial color="#7e878a" metalness={0.65} /></mesh>
    <mesh castShadow position={[1.2, 1.25, 0.25]}><cylinderGeometry args={[0.52, 0.52, 2.5, 24]} /><meshStandardMaterial color="#60747d" metalness={0.72} /></mesh>
  </group>
}

function AssemblyLayout({ accent }: { accent: string }) {
  return <group>
    <mesh castShadow position={[0, 0.85, 0]}><boxGeometry args={[6.5, 0.3, 1.6]} /><meshStandardMaterial color="#6d767a" metalness={0.7} /></mesh>
    <mesh castShadow position={[-1.8, 1.55, 0]}><boxGeometry args={[1.3, 1.1, 1.1]} /><meshStandardMaterial color="#bd8d3b" /></mesh>
    <mesh castShadow position={[1.1, 1.42, 0]}><coneGeometry args={[0.65, 1.2, 6]} /><meshStandardMaterial color={accent} /></mesh>
  </group>
}

export default function Page() { return <BuildMe scenario="welding" /> }
export { BuildMe }
