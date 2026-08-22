'use client'

import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { Footer } from '@/components/footer'

type Scenario = 'welding' | 'lab-experiment' | 'assembly-line'
type Equipment = 'flask' | 'burner' | 'rack'
type AlertState = 'idle' | 'sending' | 'sent' | 'error'

const scenarios: Record<Scenario, { label: string; subtitle: string; floor: string; ambient: string; ambientIntensity: number; accent: string; target: [number, number, number][] }> = {
  welding: { label: 'Welding bay', subtitle: 'Arc station / W-04', floor: '#454b50', ambient: '#d9e5ec', ambientIntensity: 1.15, accent: '#ff8a3d', target: [[-2.9, 1.25, 0.75], [-1.2, 1.25, 0.75]] },
  'lab-experiment': { label: 'Lab experiment', subtitle: 'Materials bench / L-12', floor: '#667078', ambient: '#dcecff', ambientIntensity: 1.45, accent: '#8dc9e8', target: [[-1.7, 1.35, 0.65], [0.1, 1.35, 0.65], [0.8, 2.2, 0.1]] },
  'assembly-line': { label: 'Assembly line', subtitle: 'Precision cell / A-07', floor: '#3e4549', ambient: '#e9e1cf', ambientIntensity: 1.05, accent: '#e6bd54', target: [[-2.5, 1.35, 0.7], [0, 1.35, 0.7], [2.2, 1.35, 0.7]] },
}

function Segment({ position, rotation = [0, 0, 0], length = 0.42, radius = 0.11, material }: { position: [number, number, number]; rotation?: [number, number, number]; length?: number; radius?: number; material: THREE.Material }) {
  return <mesh castShadow position={position} rotation={rotation}><capsuleGeometry args={[radius, length, 4, 8]} /><primitive object={material} attach="material" /></mesh>
}

function HandRig({ position, held, grip }: { position: THREE.Vector3; held: Equipment | null; grip: 'flask' | 'burner' | 'rack' }) {
  const ref = useRef<THREE.Group>(null)
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c98e6e', roughness: 0.78, metalness: 0 }), [])
  useFrame(() => { if (ref.current) { ref.current.position.lerp(position, 0.18); ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, held ? -0.06 : 0, 0.12) } })
  const curl = held ? -0.9 : -0.42
  return <group ref={ref}>
    <mesh castShadow><boxGeometry args={[0.72, 0.42, 0.32]} /><primitive object={skin} attach="material" /></mesh>
    {[-0.28, -0.1, 0.08, 0.26].map((x, i) => <group key={i} position={[x, 0.23, 0]} rotation={[0, 0, curl - i * 0.04]}><Segment position={[0, 0.18, 0]} length={0.32} material={skin} /><Segment position={[0, 0.5, 0]} length={0.27} rotation={[0, 0, -0.08]} material={skin} /><mesh castShadow position={[0, 0.76, 0]}><sphereGeometry args={[0.115, 8, 6]} /><primitive object={skin} attach="material" /></mesh></group>)}
    <group position={[0.37, 0.02, 0.02]} rotation={[0, 0, held ? 0.85 : 0.35]}><Segment position={[0.18, 0, 0]} length={0.34} rotation={[0, 0, 1.2]} material={skin} /><mesh castShadow position={[0.36, 0.02, 0]}><sphereGeometry args={[0.12, 8, 6]} /><primitive object={skin} attach="material" /></mesh></group>
    {held && <mesh position={[0, 0.02, 0.25]}><ringGeometry args={[0.5, 0.55, 24]} /><meshBasicMaterial color="#8dc9e8" transparent opacity={0.5} /></mesh>}
  </group>
}

function Flask({ held }: { held: boolean }) { return <group position={[0, held ? 0.32 : 1.48, 0]}><mesh castShadow><coneGeometry args={[0.4, 0.82, 8]} /><meshPhysicalMaterial color="#b9e0e2" transparent opacity={0.58} roughness={0.08} metalness={0.04} transmission={0.15} emissive={held ? '#4d9ba7' : '#000000'} emissiveIntensity={held ? 0.18 : 0} /></mesh><mesh castShadow position={[0, 0.62, 0]}><cylinderGeometry args={[0.13, 0.13, 0.62, 12]} /><meshPhysicalMaterial color="#d8f2f0" transparent opacity={0.5} roughness={0.06} transmission={0.18} /></mesh><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.31, 0.31, 0.04, 16]} /><meshStandardMaterial color="#58a9ab" emissive="#2c8587" emissiveIntensity={0.4} /></mesh></group> }
function Burner() { return <group position={[1.2, 1.38, 0]}><mesh castShadow><cylinderGeometry args={[0.34, 0.42, 0.28, 16]} /><meshStandardMaterial color="#59636a" roughness={0.42} metalness={0.8} /></mesh><mesh castShadow position={[0, 0.35, 0]}><cylinderGeometry args={[0.14, 0.18, 0.5, 12]} /><meshStandardMaterial color="#67737a" metalness={0.72} roughness={0.32} /></mesh><mesh position={[0, 0.76, 0]}><coneGeometry args={[0.18, 0.5, 8]} /><meshStandardMaterial color="#ffb24a" emissive="#ff6a2c" emissiveIntensity={1.5} transparent opacity={0.86} /></mesh><pointLight color="#ff7c34" intensity={1.2} distance={2} position={[0, 0.8, 0]} /></group> }
function Rack() { return <group position={[-1.7, 1.42, 0]}><mesh castShadow><boxGeometry args={[1.45, 0.42, 0.62]} /><meshStandardMaterial color="#59666c" roughness={0.65} metalness={0.5} /></mesh>{[-0.48, -0.16, 0.16, 0.48].map((x) => <mesh key={x} castShadow position={[x, 0.42, 0]}><cylinderGeometry args={[0.09, 0.09, 0.9, 12]} /><meshPhysicalMaterial color="#c4e9ed" transparent opacity={0.48} roughness={0.05} transmission={0.2} /></mesh>)}</group> }
function LabLayout({ held, holding }: { held: Equipment | null; holding: boolean }) { return <group><mesh receiveShadow castShadow position={[0, 1.05, 0]}><boxGeometry args={[6, 0.24, 2.8]} /><meshStandardMaterial color="#d9ddd9" roughness={0.52} metalness={0.02} /></mesh><mesh castShadow position={[0, 2.45, -1.12]}><boxGeometry args={[6.2, 2.6, 0.14]} /><meshStandardMaterial color="#839096" roughness={0.82} /></mesh>{[-2.3, -1.2, -0.1, 1, 2.1].map((x) => <mesh key={x} position={[x, 2.25, -1.02]}><boxGeometry args={[0.04, 2.2, 0.03]} /><meshStandardMaterial color="#aeb9bc" /></mesh>)}<mesh castShadow position={[2.05, 1.23, -0.18]}><boxGeometry args={[1.05, 0.16, 0.95]} /><meshStandardMaterial color="#b2bcc0" roughness={0.3} metalness={0.35} /></mesh><mesh position={[2.05, 1.34, -0.18]}><boxGeometry args={[0.72, 0.04, 0.62]} /><meshStandardMaterial color="#5b7e87" roughness={0.12} metalness={0.12} /></mesh><Rack />{!holding && <Flask held={false} />}{holding && held === 'flask' && <Flask held />}{held !== 'burner' && <Burner />}</group> }

function Tool({ scenario, position, held, grip }: { scenario: Scenario; position: THREE.Vector3; held: Equipment | null; grip: 'flask' | 'burner' | 'rack' }) { return <>{scenario === 'lab-experiment' ? <HandRig position={position} held={held} grip={grip} /> : <group position={position}><mesh castShadow rotation={[0, 0, -0.65]}><cylinderGeometry args={[0.08, 0.08, 0.95, 12]} /><meshStandardMaterial color="#cf7f48" metalness={0.45} /></mesh><mesh castShadow position={[0, -0.48, 0]}><sphereGeometry args={[0.18, 12, 8]} /><meshStandardMaterial color="#343a3d" roughness={0.8} /></mesh></group>}</> }

function InteractionSurface({ onMove, onClick }: { onMove: (p: THREE.Vector3) => void; onClick: (p: THREE.Vector3) => void }) { const { camera, raycaster, pointer } = useThree(); const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.25), []); const point = useMemo(() => new THREE.Vector3(), []); return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.25, 0]} onPointerMove={() => { raycaster.setFromCamera(pointer, camera); raycaster.ray.intersectPlane(plane, point); onMove(point.clone()) }} onClick={() => onClick(point.clone())} visible={false}><planeGeometry args={[22, 22]} /></mesh> }
function TargetPath({ points, color, complete }: { points: [number, number, number][]; color: string; complete: boolean }) { return <group>{points.map((p, i) => <mesh key={i} position={p} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[i === 0 ? 0.27 : 0.18, 24]} /><meshStandardMaterial color={complete ? '#a8d9c3' : color} emissive={complete ? '#a8d9c3' : color} emissiveIntensity={0.45} transparent opacity={0.82} /></mesh>)}</group> }

function BuildMe({ scenario: initialScenario = 'welding' }: { scenario?: Scenario }) {
  const [scenario, setScenario] = useState(initialScenario); const [phoneNumber, setPhoneNumber] = useState(''); const [traineeName, setTraineeName] = useState(''); const [toolPosition, setToolPosition] = useState(new THREE.Vector3(0, 1.5, 0)); const [score, setScore] = useState(0); const [priorScore, setPriorScore] = useState(0); const [status, setStatus] = useState('Move the hand to begin.'); const [complete, setComplete] = useState(false); const [held, setHeld] = useState<Equipment | null>(null); const [alertState, setAlertState] = useState<AlertState>('idle'); const [alertMessage, setAlertMessage] = useState(''); const lastEvent = useRef<Record<string, number>>({}); const config = scenarios[scenario]
  const inside = toolPosition.x > -3.5 && toolPosition.x < 3.5 && toolPosition.z > -1.2 && toolPosition.z < 1.4
  const target = config.target
  async function notify(type: 'hazard' | 'improvement', detail: string) { if (!phoneNumber.trim()) return; const key = `${scenario}-${type}`; if (Date.now() - (lastEvent.current[key] || 0) < 10000) return; lastEvent.current[key] = Date.now(); setAlertState('sending'); try { const r = await fetch('/api/alert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, scenario, traineeName, score, detail, phoneNumber: phoneNumber.trim() }) }); const data = await r.json(); if (!r.ok) throw new Error(data.error); setAlertState('sent'); setAlertMessage(`${type === 'hazard' ? 'Hazard' : 'Improvement'} SMS queued.`) } catch (e) { setAlertState('error'); setAlertMessage(e instanceof Error ? e.message : 'SMS unavailable.') } }
  function interact(point: THREE.Vector3) { if (scenario === 'lab-experiment') { if (!held && point.distanceTo(new THREE.Vector3(0, 1.5, 0)) < 1.15) { setHeld('flask'); setStatus('Flask secured. Move it to the burner zone.'); return } if (held === 'flask' && point.distanceTo(new THREE.Vector3(1.2, 1.5, 0)) < 1.1) { setHeld(null); setScore((v) => v + 50); setStatus('Flask placed safely. Now pick up the burner.'); return } if (!held && point.distanceTo(new THREE.Vector3(1.2, 1.5, 0)) < 1.0) { setHeld('burner'); setStatus('Burner secured. Keep the flame away from the flask.'); return } if (held === 'burner' && point.distanceTo(new THREE.Vector3(2.1, 1.5, 0)) < 1.0) { setHeld(null); setScore(100); setComplete(true); setStatus('Experiment complete. Safe handling confirmed.'); void notify('improvement', 'Lab experiment completed safely.') ; return } if (held) { setStatus('Hazard: return equipment to its marked zone.'); void notify('hazard', 'Equipment moved outside its safe zone.') } } else { const nearest = Math.min(...target.map((p) => Math.hypot(point.x - p[0], point.z - p[2]))); if (nearest > .75) { setStatus('Hazard: tool outside safe zone.'); void notify('hazard', 'Tool left the safe zone.') } else { const next = Math.min(100, score + 25); setScore(next); setStatus(next >= 100 ? 'Completed safely.' : 'Good trace — continue along the path.'); if (next >= 100) setComplete(true) } } }
  function reset() { setPriorScore(Math.max(priorScore, score)); setScore(0); setComplete(false); setHeld(null); setStatus('Move the hand to begin.'); setToolPosition(new THREE.Vector3(0, 1.5, 0)) }
  return (
    <div className="min-h-screen w-full bg-[#252a2d] text-[#eef1f2] flex flex-col">
      <div className="relative h-screen w-full overflow-hidden shrink-0">
        <Canvas shadows camera={{ position: [8, 6.5, 9], fov: 42 }}>
          <color attach="background" args={['#252a2d']} />
          <ambientLight color={config.ambient} intensity={config.ambientIntensity} />
          <rectAreaLight color="#f5f1df" intensity={5} width={5} height={1} position={[0, 6, 0]} rotation={[0, 0, 0]} />
          <directionalLight castShadow color="#fff8ee" intensity={1.3} position={[4, 7, 4]} />
          <pointLight color="#8dc9e8" intensity={1.1} distance={7} position={[-4, 3, -3]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.03, 0]}>
            <planeGeometry args={[22, 22]} />
            <meshStandardMaterial color={config.floor} roughness={0.84} metalness={0.18} />
          </mesh>
          <gridHelper args={[22, 22, '#596166', '#353b3f']} />
          {scenario === 'lab-experiment' ? <LabLayout held={held} holding={Boolean(held)} /> : scenario === 'welding' ? <WeldingLayout /> : <AssemblyLayout accent={config.accent} />}
          <TargetPath points={target} color={config.accent} complete={complete} />
          <InteractionSurface onMove={setToolPosition} onClick={interact} />
          <Tool scenario={scenario} position={toolPosition} held={held} grip={held === 'burner' ? 'burner' : held === 'rack' ? 'rack' : 'flask'} />
          <ContactShadows position={[0, 0.01, 0]} opacity={0.42} scale={12} blur={2.6} far={5} resolution={512} color="#111416" />
          <OrbitControls makeDefault minDistance={4} maxDistance={17} target={[0, 1, 0]} enableDamping />
        </Canvas>

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-8">
          <header className="pointer-events-auto flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#aab3b7]">
                <span className="h-2 w-2 rounded-full bg-[#8dc9e8]" />
                BuildMe / spatial prototype
              </div>
              <h1 className="font-mono text-2xl font-medium tracking-tight text-[#f4f5f4] sm:text-3xl">
                Industrial environment builder
              </h1>
            </div>
            <div className="hidden border border-[#566066] bg-[#2d3337]/85 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#aab3b7] backdrop-blur sm:block">
              Live training <span className="ml-2 text-[#a8d9c3]">●</span>
            </div>
          </header>

          <div className="pointer-events-auto flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-md border-l-2 border-[#8dc9e8] bg-[#252a2d]/80 py-2 pl-4 backdrop-blur-sm">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#aab3b7]">{config.label} / score {score}/100</p>
              <p className="mt-1 text-xl font-medium text-[#f4f5f4]">{status}</p>
              <p className="mt-2 font-mono text-xs text-[#aab3b7]">{held ? `Holding ${held}` : 'Empty hand'} · {inside ? 'inside workspace' : 'outside workspace'} · best {priorScore}/100</p>
              <button type="button" onClick={reset} className="mt-3 border border-[#566066] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#aab3b7] hover:bg-[#3a4247]">Reset attempt</button>
            </div>

            <div className="flex w-full max-w-sm flex-col gap-3 border border-[#566066] bg-[#2d3337]/95 p-3 shadow-2xl backdrop-blur sm:w-72">
              <label className="flex flex-col gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#aab3b7]">Change environment</span>
                <select aria-label="Change environment scenario" value={scenario} onChange={(e) => { setScenario(e.target.value as Scenario); reset() }} className="cursor-pointer bg-[#3a4247] px-3 py-2 font-mono text-sm text-[#f4f5f4] outline-none">
                  <option value="welding">Welding bay</option>
                  <option value="lab-experiment">Lab experiment</option>
                  <option value="assembly-line">Assembly line</option>
                </select>
              </label>
              <div className="border-t border-[#566066] pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ffb078]">SMS settings</p>
                <input aria-label="Trainee name" value={traineeName} onChange={(e) => setTraineeName(e.target.value)} placeholder="Trainee name" className="mt-2 w-full bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] outline-none placeholder:text-[#7f898e]" />
                <input aria-label="Instructor phone" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Instructor phone +256…" className="mt-2 w-full bg-[#3a4247] px-3 py-2 font-mono text-xs text-[#f4f5f4] outline-none placeholder:text-[#7f898e]" />
                <button type="button" onClick={() => void notify('hazard', 'Manual lab alert test.')} disabled={alertState === 'sending'} className="mt-2 w-full bg-[#ff8a3d] px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#252a2d]">{alertState === 'sending' ? 'Sending…' : 'Send test alert'}</button>
                {alertMessage && <p role="status" className="mt-2 font-mono text-[10px] text-[#a8d9c3]">{alertMessage}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
function WeldingLayout() { return <group><mesh castShadow position={[-2, 1.1, 0]}><boxGeometry args={[3.6, .2, 1.7]} /><meshStandardMaterial color="#7e878a" metalness={.65} /></mesh><mesh castShadow position={[1.2, 1.25, .25]}><cylinderGeometry args={[.52, .52, 2.5, 24]} /><meshStandardMaterial color="#60747d" metalness={.72} /></mesh></group> }
function AssemblyLayout({ accent }: { accent: string }) { return <group><mesh castShadow position={[0, .85, 0]}><boxGeometry args={[6.5, .3, 1.6]} /><meshStandardMaterial color="#6d767a" metalness={.7} /></mesh><mesh castShadow position={[-1.8, 1.55, 0]}><boxGeometry args={[1.3, 1.1, 1.1]} /><meshStandardMaterial color="#bd8d3b" /></mesh><mesh castShadow position={[1.1, 1.42, 0]}><coneGeometry args={[.65, 1.2, 6]} /><meshStandardMaterial color={accent} /></mesh></group> }
export default function Page() { return <BuildMe scenario="welding" /> }
export { BuildMe }
