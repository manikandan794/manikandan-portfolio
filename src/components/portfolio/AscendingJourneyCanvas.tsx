import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Line } from '@react-three/drei'
import * as THREE from 'three'
import type { EducationMilestone } from '@/data/education'

export interface AscendingJourneyCanvasProps {
  milestones: EducationMilestone[]
  selectedId: EducationMilestone['id'] | null
  hoveredId: EducationMilestone['id'] | null
  onSelect: (id: EducationMilestone['id'] | null) => void
  onHover: (id: EducationMilestone['id'] | null) => void
  scrollProgressRef: React.RefObject<number>
  inView: boolean
  isTablet: boolean
  onWebglError: () => void
}

const PLATFORM_COORDS: Record<EducationMilestone['id'], [number, number, number]> = {
  school: [-3.9, -1.35, 1.05],
  engineering: [-1.3, -0.45, 0.35],
  nxtwave: [1.3, 0.45, -0.35],
  qspiders: [3.9, 1.35, -1.05],
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3)
}

function useArchitecturalTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    ctx.fillStyle = '#f3f3f1'
    ctx.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 128
      const y = (i * 41) % 128
      const v = i % 2 === 0 ? 236 : 248
      ctx.fillStyle = `rgb(${v},${v},${v - 2})`
      ctx.fillRect(x, y, 1.5, 1.5)
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(2, 2)
    tex.needsUpdate = true
    return tex
  }, [])
}

function ConnectingPathway({ entered }: { entered: boolean }) {
  const pulseRef = useRef<THREE.Mesh>(null)
  const travelRef = useRef(0)

  const curve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-3.9, -1.16, 1.05),
      new THREE.Vector3(-2.6, -0.78, 0.7),
      new THREE.Vector3(-1.3, -0.26, 0.35),
      new THREE.Vector3(0.0, 0.16, 0.0),
      new THREE.Vector3(1.3, 0.62, -0.35),
      new THREE.Vector3(2.6, 1.06, -0.7),
      new THREE.Vector3(3.9, 1.52, -1.05),
    ]
    return new THREE.CatmullRomCurve3(pts)
  }, [])

  const tubeGeom = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.028, 8, false), [curve])
  const linePoints = useMemo(
    () => curve.getPoints(72).map((p) => [p.x, p.y - 0.16, p.z] as [number, number, number]),
    [curve]
  )

  const stepTreads = useMemo(
    () => [
      [-3.02, -1.04, 0.82],
      [-2.18, -0.75, 0.58],
      [-0.44, -0.15, 0.12],
      [0.44, 0.15, -0.12],
      [2.18, 0.75, -0.58],
      [3.02, 1.04, -0.82],
    ],
    []
  )

  useEffect(() => {
    return () => {
      tubeGeom.dispose()
    }
  }, [tubeGeom])

  useFrame((_, delta) => {
    if (!entered || !pulseRef.current) return
    travelRef.current = (travelRef.current + Math.min(delta, 0.05) * 0.18) % 1
    const pt = curve.getPointAt(travelRef.current)
    pulseRef.current.position.copy(pt)
  })

  return (
    <group>
      <mesh geometry={tubeGeom} castShadow>
        <meshStandardMaterial color="#0A0A0B" metalness={0.45} roughness={0.35} />
      </mesh>

      <Line points={linePoints} color="#55565B" lineWidth={1} transparent opacity={0.38} />

      {stepTreads.map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0, -0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.06, 0.82]} />
          <meshStandardMaterial color="#0A0A0B" metalness={0.3} roughness={0.45} />
        </mesh>
      ))}

      <mesh ref={pulseRef} position={[-3.9, -1.16, 1.05]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#FF4829" emissive="#FF4829" emissiveIntensity={0.9} roughness={0.25} />
      </mesh>
    </group>
  )
}

interface PlatformNodeProps {
  milestone: EducationMilestone
  index: number
  entered: boolean
  isSelected: boolean
  isHovered: boolean
  stoneTex: THREE.CanvasTexture | null
  anchorRefs: React.RefObject<Record<string, THREE.Object3D | null>>
  onSelect: (id: EducationMilestone['id']) => void
  onHover: (id: EducationMilestone['id'] | null) => void
}

function PlatformNode({
  milestone,
  index,
  entered,
  isSelected,
  isHovered,
  stoneTex,
  anchorRefs,
  onSelect,
  onHover,
}: PlatformNodeProps) {
  const groupRef = useRef<THREE.Group>(null)
  const trimMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const progressRef = useRef(0)
  const hoverLiftRef = useRef(0)

  const [baseX, baseY, baseZ] = PLATFORM_COORDS[milestone.id]

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (entered && progressRef.current < 1) {
      const speed = 1 / (0.75 + index * 0.24)
      progressRef.current = Math.min(1, progressRef.current + dt * speed)
    }
    const assembleT = easeOutCubic(progressRef.current)
    const targetHover = isHovered || isSelected ? 0.22 : 0
    hoverLiftRef.current += (targetHover - hoverLiftRef.current) * Math.min(1, dt * 10)

    if (groupRef.current) {
      const riseOffset = (1 - assembleT) * -1.1
      groupRef.current.position.set(baseX, baseY + riseOffset + hoverLiftRef.current, baseZ)
      const s = 0.78 + 0.22 * assembleT
      groupRef.current.scale.setScalar(s)
    }

    if (trimMatRef.current) {
      const targetIntensity = isSelected ? 0.85 : isHovered ? 0.45 : 0
      trimMatRef.current.emissiveIntensity +=
        (targetIntensity - trimMatRef.current.emissiveIntensity) * Math.min(1, dt * 8)
    }
  })

  return (
    <group
      ref={groupRef}
      position={[baseX, baseY - 1.1, baseZ]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(milestone.id)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
        onHover(milestone.id)
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
        onHover(null)
      }}
    >
      {/* Lower machined obsidian architectural plinth (#0A0A0B) */}
      <mesh position={[0, -0.17, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.22, 1.76]} />
        <meshStandardMaterial color="#0A0A0B" roughness={0.42} metalness={0.35} />
      </mesh>

      {/* Main upper architectural stone terrace (#F3F3F1) */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.16, 0.14, 1.92]} />
        <meshStandardMaterial color="#F3F3F1" map={stoneTex} roughness={0.72} metalness={0.05} />
      </mesh>

      {/* Metallic rim trim glowing subtle orange on selection/hover */}
      <mesh position={[0, 0.075, 0]} receiveShadow>
        <boxGeometry args={[2.18, 0.03, 1.94]} />
        <meshStandardMaterial
          ref={trimMatRef}
          color={isSelected ? '#FF4829' : isHovered ? '#141416' : '#55565B'}
          emissive="#FF4829"
          emissiveIntensity={0}
          metalness={0.55}
          roughness={0.3}
        />
      </mesh>

      {/* Vertical exhibition column rising behind platform */}
      <mesh position={[0, 0.56, -0.7]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.98, 0.14]} />
        <meshStandardMaterial color="#0A0A0B" metalness={0.45} roughness={0.35} />
      </mesh>

      {/* Projection anchor mounted cleanly above column for deterministic DOM card placement */}
      <group
        position={[0, 1.16, -0.18]}
        ref={(obj) => {
          anchorRefs.current[milestone.id] = obj
        }}
      />
    </group>
  )
}

interface SceneControllerProps {
  milestones: EducationMilestone[]
  selectedId: EducationMilestone['id'] | null
  scrollProgressRef: React.RefObject<number>
  isTablet: boolean
  entered: boolean
  anchorRefs: React.RefObject<Record<string, THREE.Object3D | null>>
  cardRefs: React.RefObject<Record<string, HTMLButtonElement | null>>
}

function SceneController({
  milestones,
  selectedId,
  scrollProgressRef,
  isTablet,
  entered,
  anchorRefs,
  cardRefs,
}: SceneControllerProps) {
  const { camera, pointer, size } = useThree()
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.15, 0))
  const goalPosRef = useRef(new THREE.Vector3())
  const goalLookRef = useRef(new THREE.Vector3())
  const worldVec = useRef(new THREE.Vector3())
  const camVec = useRef(new THREE.Vector3())
  const appearRef = useRef(0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const scrollT = clamp(scrollProgressRef.current ?? 0.4, 0, 1)

    if (entered && appearRef.current < 1) {
      appearRef.current = Math.min(1, appearRef.current + dt * 1.4)
    }
    const cardAppear = easeOutCubic(appearRef.current)

    const px = clamp(pointer.x, -1, 1) * 0.42
    const py = clamp(pointer.y, -1, 1) * 0.2

    if (selectedId) {
      const [tx, ty, tz] = PLATFORM_COORDS[selectedId]
      const dist = isTablet ? 7.2 : 6.1
      goalPosRef.current.set(tx + 0.25 + px * 0.45, ty + 2.0 + py * 0.35, tz + dist)
      goalLookRef.current.set(tx, ty + 0.55, tz)
    } else {
      // Smooth bidirectional scroll-driven camera tour keeping ALL 4 platforms comfortably visible
      const tourX = THREE.MathUtils.lerp(-1.05, 1.05, scrollT)
      const tourY = THREE.MathUtils.lerp(1.55, 3.15, scrollT)
      const tourZ = isTablet ? 13.8 : 11.4
      goalPosRef.current.set(tourX + px, tourY + py, tourZ)
      goalLookRef.current.set(THREE.MathUtils.lerp(-0.45, 0.45, scrollT), THREE.MathUtils.lerp(0.05, 0.45, scrollT), 0)
    }

    const damp = 1 - Math.exp(-dt * 4.5)
    camera.position.lerp(goalPosRef.current, damp)
    lookTargetRef.current.lerp(goalLookRef.current, damp)
    camera.lookAt(lookTargetRef.current)
    camera.updateMatrixWorld()

    // Project all 4 platform card buttons cleanly at 60 FPS (guaranteed never hidden or dropped)
    for (let i = 0; i < milestones.length; i++) {
      const m = milestones[i]
      const anchor = anchorRefs.current[m.id]
      const card = cardRefs.current[m.id]
      if (!anchor || !card) continue

      anchor.updateWorldMatrix(true, false)
      anchor.getWorldPosition(worldVec.current)
      camVec.current.copy(worldVec.current)
      worldVec.current.project(camera)

      const xPx = (worldVec.current.x * 0.5 + 0.5) * size.width
      const yPx = (-worldVec.current.y * 0.5 + 0.5) * size.height
      const dist = camVec.current.distanceTo(camera.position)
      const depthScale = clamp(11.6 / Math.max(dist, 5), 0.78, 1.24)
      const isFocused = selectedId === m.id
      const zIdx = isFocused ? 40 : Math.round(30 - dist)

      card.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`
      card.style.zIndex = String(Math.max(10, zIdx))
      card.style.opacity = String(entered ? clamp(0.2 + cardAppear * 0.85, 0.2, 1) : 0.2)
    }
  })

  return null
}

export default function AscendingJourneyCanvas({
  milestones,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  scrollProgressRef,
  inView,
  isTablet,
  onWebglError,
}: AscendingJourneyCanvasProps) {
  const [entered, setEntered] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)
  const anchorRefs = useRef<Record<string, THREE.Object3D | null>>({})
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const stoneTex = useArchitecturalTexture()

  useEffect(() => {
    if (inView) setEntered(true)
  }, [inView])

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    return () => {
      stoneTex?.dispose()
    }
  }, [stoneTex])

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={isTablet ? [1, 1.5] : [1, 2]}
        frameloop={inView && !tabHidden ? 'always' : 'demand'}
        camera={{ position: [-0.8, 2.0, isTablet ? 13.8 : 11.4], fov: 37, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true
          gl.shadowMap.type = THREE.PCFShadowMap
          gl.domElement.addEventListener('webglcontextlost', () => onWebglError())
        }}
        onPointerMissed={() => onSelect(null)}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.95} color="#ffffff" />
        <directionalLight
          position={[6, 11, 8]}
          intensity={1.35}
          color="#fffaf2"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        <directionalLight position={[-6, 3, -5]} intensity={0.55} color="#dcdad4" />

        <SceneController
          milestones={milestones}
          selectedId={selectedId}
          scrollProgressRef={scrollProgressRef}
          isTablet={isTablet}
          entered={entered}
          anchorRefs={anchorRefs}
          cardRefs={cardRefs}
        />

        <ConnectingPathway entered={entered} />

        {milestones.map((m, idx) => (
          <PlatformNode
            key={m.id}
            milestone={m}
            index={idx}
            entered={entered}
            isSelected={selectedId === m.id}
            isHovered={hoveredId === m.id}
            stoneTex={stoneTex}
            anchorRefs={anchorRefs}
            onSelect={(id) => onSelect(id)}
            onHover={onHover}
          />
        ))}

        <ContactShadows
          position={[0, -2.4, 0]}
          opacity={0.34}
          scale={18}
          blur={2.5}
          far={7.5}
          frames={2}
          color="#0A0A0B"
        />
      </Canvas>

      {/* Projected Platform Cards — uniform design across Steps 01–04, synced at 60 FPS with 3D anchors */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {milestones.map((milestone) => {
          const isSelected = selectedId === milestone.id
          const isHovered = hoveredId === milestone.id
          const isDarkBg = milestone.id === 'engineering' || milestone.id === 'nxtwave'
          const isPhoto = milestone.asset.kind === 'framed-photo'

          return (
            <button
              key={milestone.id}
              ref={(el) => {
                cardRefs.current[milestone.id] = el
              }}
              type="button"
              onClick={() => onSelect(milestone.id)}
              onMouseEnter={() => onHover(milestone.id)}
              onMouseLeave={() => onHover(null)}
              aria-label={`Inspect ${milestone.institution} — ${milestone.qualification}`}
              aria-pressed={isSelected}
              style={{ width: 168, willChange: 'transform, opacity' }}
              className={`pointer-events-auto group absolute left-0 top-0 flex flex-col items-center rounded-[5px] border bg-[#F3F3F1] p-2.5 text-left transition-[border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4829] ${
                isSelected
                  ? 'border-[#FF4829] ring-2 ring-[#FF4829]/30 shadow-[0_20px_38px_-14px_rgba(10,10,11,0.48)]'
                  : isHovered
                    ? 'border-[#141416] shadow-[0_18px_32px_-14px_rgba(10,10,11,0.38)]'
                    : 'border-[#141416]/24 shadow-[0_12px_24px_-12px_rgba(10,10,11,0.28)]'
              }`}
            >
              {/* Uniform Step Badge Header */}
              <div className="mb-1.5 flex w-full items-center justify-between gap-2 px-0.5">
                <span className="font-ea-mono text-[9.5px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
                  STEP {milestone.step}
                </span>
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full transition-colors ${
                    isSelected ? 'bg-[#FF4829]' : isHovered ? 'bg-[#FF4829]/80' : 'bg-[#0A0A0B]'
                  }`}
                />
              </div>

              {/* Uniform Media Frame Window */}
              <div
                className={`flex h-[88px] w-full items-center justify-center overflow-hidden rounded-[3px] border border-[#141416]/14 ${
                  isDarkBg ? 'bg-[#0A0A0B] p-2' : isPhoto ? 'border-[#0A0A0B] bg-[#0A0A0B] p-1' : 'bg-white p-2'
                }`}
              >
                <img
                  src={milestone.asset.src}
                  alt={milestone.asset.alt}
                  className={
                    isPhoto
                      ? 'h-full w-full rounded-[1.5px] object-cover'
                      : 'max-h-full max-w-full object-contain'
                  }
                />
              </div>

              {/* Uniform Footer Title + Subtitle */}
              <div className="mt-2 w-full px-0.5">
                <p className="truncate font-ea-display text-[11.5px] font-extrabold tracking-[-0.02em] text-[#141416]">
                  {milestone.shortTitle}
                </p>
                <p
                  className={`truncate font-ea-mono text-[9px] ${
                    isSelected ? 'font-medium text-[#FF4829]' : 'text-[#55565B]'
                  }`}
                >
                  {milestone.platformSubtitle}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
