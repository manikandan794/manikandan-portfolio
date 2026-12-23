import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { OrbitalLayerMeta, SkillLayerId, TechnicalSkill } from '@/data/technicalSkills'
import { ORBITAL_LAYERS } from '@/data/technicalSkills'

export interface OrbitalSkillsCanvasProps {
  skills: TechnicalSkill[]
  activeLayer: SkillLayerId | 'all'
  selectedId: string
  onSelectSkill: (skill: TechnicalSkill) => void
  paused: boolean
  onTogglePause: () => void
  reducedMotion: boolean
  resetSignal: number
}

interface NodeState {
  skill: TechnicalSkill
  ringIndex: 0 | 1 | 2
  subTrack: 0 | 1
  baseAngle: number
  radius: number
  waveOffset: number
}

interface ProjectedPos {
  x: number
  y: number
  scale: number
  z: number
  opacity: number
  zIndex: number
}

const LAYER_ORDER: Record<SkillLayerId, 0 | 1 | 2> = {
  learned: 0,
  'ai-assisted': 1,
  tools: 2,
}

const RING_BASE_CONFIG: Record<
  0 | 1 | 2,
  { radius: number; tiltX: number; tiltY: number; tiltZ: number; speed: number }
> = {
  0: { radius: 2.1, tiltX: 0.36, tiltY: 0.1, tiltZ: -0.08, speed: 0.16 },
  1: { radius: 3.72, tiltX: 0.5, tiltY: -0.12, tiltZ: 0.09, speed: -0.082 },
  2: { radius: 5.25, tiltX: 0.4, tiltY: 0.14, tiltZ: -0.11, speed: 0.058 },
}

const LAYER_META_MAP: Record<SkillLayerId, OrbitalLayerMeta> = Object.fromEntries(
  ORBITAL_LAYERS.map((l) => [l.id, l])
) as Record<SkillLayerId, OrbitalLayerMeta>

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3)
}

/**
 * Generates radial shadow texture for the floor plane below the 3D orbital assembly.
 */
function createRadialShadowTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124)
  grad.addColorStop(0, 'rgba(10, 10, 11, 0.24)')
  grad.addColorStop(0.38, 'rgba(10, 10, 11, 0.10)')
  grad.addColorStop(0.72, 'rgba(20, 20, 22, 0.03)')
  grad.addColorStop(1, 'rgba(20, 20, 22, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/**
 * Creates a smooth 3D circle LineLoop geometry in the XZ plane at given radius and Y offset.
 */
function createOrbitLine(radius: number, yOffset: number, color: number, opacity: number, segments = 128) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(theta) * radius, yOffset, Math.sin(theta) * radius))
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(pts)
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  })
  return new THREE.LineLoop(geometry, material)
}

export function OrbitalSkillsCanvas({
  skills,
  activeLayer,
  selectedId,
  onSelectSkill,
  paused,
  onTogglePause,
  reducedMotion,
  resetSignal,
}: OrbitalSkillsCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const coreElRef = useRef<HTMLDivElement>(null)
  const nodeElRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [inView, setInView] = useState(false)
  const [isMobileStage, setIsMobileStage] = useState(false)
  const [webglReady, setWebglReady] = useState(true)
  const [isDragging, setIsDragging] = useState(false)

  // Live animation flags inside mutable refs so rAF runs without recreating the Three.js scene
  const pausedRef = useRef(paused)
  const hoveredIdRef = useRef<string | null>(hoveredId)
  const selectedIdRef = useRef(selectedId)
  const activeLayerRef = useRef(activeLayer)
  const reducedMotionRef = useRef(reducedMotion)
  const inViewRef = useRef(inView)
  const visibleIdsRef = useRef<Set<string>>(new Set(skills.map((s) => s.id)))

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    hoveredIdRef.current = hoveredId
  }, [hoveredId])

  useEffect(() => {
    selectedIdRef.current = selectedId
  }, [selectedId])

  useEffect(() => {
    activeLayerRef.current = activeLayer
  }, [activeLayer])

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    inViewRef.current = inView
  }, [inView])

  useEffect(() => {
    visibleIdsRef.current = new Set(skills.map((s) => s.id))
  }, [skills])

  // Build deterministic 3D orbital coordinates for the visible/filtered set of skills
  const nodeStates = useMemo<NodeState[]>(() => {
    const grouped: Record<0 | 1 | 2, TechnicalSkill[]> = { 0: [], 1: [], 2: [] }
    for (const s of skills) {
      grouped[LAYER_ORDER[s.layer]].push(s)
    }

    const result: NodeState[] = []
    ;([0, 1, 2] as const).forEach((ringIndex) => {
      const list = grouped[ringIndex]
      const count = list.length
      if (count === 0) return

      // Layer 2 splits into two subtle harmonic tracks when > 10 items so neighboring cards never overlap
      const splitLayer2 = ringIndex === 1 && count > 10

      if (!splitLayer2) {
        list.forEach((skill, idx) => {
          const baseRadius =
            ringIndex === 0
              ? activeLayer === 'learned'
                ? 2.85
                : RING_BASE_CONFIG[0].radius
              : ringIndex === 1
                ? activeLayer === 'ai-assisted'
                  ? 3.75
                  : RING_BASE_CONFIG[1].radius
                : activeLayer === 'tools'
                  ? 3.95
                  : RING_BASE_CONFIG[2].radius

          result.push({
            skill,
            ringIndex,
            subTrack: 0,
            baseAngle: (idx / count) * Math.PI * 2 + ringIndex * 0.55,
            radius: baseRadius,
            waveOffset: count > 7 ? (idx % 2 === 0 ? 0.16 : -0.16) : 0,
          })
        })
      } else {
        const innerCount = Math.floor(count / 2)
        const outerCount = count - innerCount
        let innerIdx = 0
        let outerIdx = 0

        list.forEach((skill, idx) => {
          const isOuter = idx % 2 === 0
          if (isOuter) {
            const angle = (outerIdx / outerCount) * Math.PI * 2 + 0.18
            outerIdx += 1
            result.push({
              skill,
              ringIndex,
              subTrack: 1,
              baseAngle: angle,
              radius: 4.02,
              waveOffset: 0.28,
            })
          } else {
            const angle = (innerIdx / innerCount) * Math.PI * 2 + 0.48
            innerIdx += 1
            result.push({
              skill,
              ringIndex,
              subTrack: 0,
              baseAngle: angle,
              radius: 3.36,
              waveOffset: -0.28,
            })
          }
        })
      }
    })

    return result
  }, [skills, activeLayer])

  const nodeStatesRef = useRef(nodeStates)
  useEffect(() => {
    nodeStatesRef.current = nodeStates
  }, [nodeStates])

  // Mouse parallax + drag orbit interaction refs
  const pointerTiltRef = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 })
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
    offsetYaw: 0,
    offsetPitch: 0,
    targetYaw: 0,
    targetPitch: 0,
  })
  const suppressClickRef = useRef(false)

  useEffect(() => {
    dragStateRef.current.targetYaw = 0
    dragStateRef.current.targetPitch = 0
    pointerTiltRef.current.targetX = 0
    pointerTiltRef.current.targetY = 0
  }, [resetSignal])

  // Observe when section enters viewport (gradual scroll-triggered assembly + rAF power saving)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          setInView(entry.isIntersecting)
        }
      },
      { threshold: 0.08, rootMargin: '80px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Three.js WebGL scene + projection loop
  useEffect(() => {
    const container = containerRef.current
    const host = canvasHostRef.current
    if (!container || !host) return

    const scene = new THREE.Scene()

    const initialW = Math.max(container.clientWidth, 320)
    const initialH = Math.max(container.clientHeight, 320)
    const camera = new THREE.PerspectiveCamera(36, initialW / initialH, 0.1, 100)

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(initialW, initialH)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFShadowMap
      renderer.domElement.style.display = 'block'
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      renderer.domElement.setAttribute('aria-hidden', 'true')
      host.replaceChildren(renderer.domElement)
      setWebglReady(true)
    } catch {
      setWebglReady(false)
    }

    // Lighting for subtle tactile depth & cast shadows on the #0A0A0B central medallion
    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.35)
    keyLight.position.set(4.5, 8.5, 6.2)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(512, 512)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xd9d8d4, 0.6)
    rimLight.position.set(-5.5, -2.5, -4.5)
    scene.add(rimLight)

    // Master orbital rig rotated by mouse + drag + scroll assembly
    const worldGroup = new THREE.Group()
    worldGroup.position.set(0, 0.16, 0)
    scene.add(worldGroup)

    // Central #0A0A0B machined obsidian core disc
    const coreGroup = new THREE.Group()
    const coreGeo = new THREE.CylinderGeometry(0.92, 0.98, 0.18, 64)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0b,
      roughness: 0.42,
      metalness: 0.25,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    coreMesh.rotation.x = Math.PI / 2
    coreMesh.castShadow = true
    coreMesh.receiveShadow = true
    coreGroup.add(coreMesh)

    // Crisp outer graphite bezel ring around #0A0A0B core
    const bezelGeo = new THREE.TorusGeometry(0.96, 0.022, 16, 80)
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x26262a,
      roughness: 0.35,
      metalness: 0.55,
    })
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat)
    coreGroup.add(bezelMesh)

    // Subtle hairline orbital ring tightly framing the portrait core
    const coreHalo = createOrbitLine(1.16, 0, 0x141416, 0.18, 84)
    coreHalo.rotation.x = Math.PI / 2
    coreGroup.add(coreHalo)
    worldGroup.add(coreGroup)

    // Realistic floor shadow plane beneath the orbital system
    const shadowTex = createRadialShadowTexture()
    let shadowMesh: THREE.Mesh | null = null
    if (shadowTex) {
      const shadowGeo = new THREE.PlaneGeometry(11.5, 5.2)
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
      shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
      shadowMesh.position.set(0, -3.25, -0.5)
      shadowMesh.rotation.x = -Math.PI / 2
      scene.add(shadowMesh)
    }

    // Three concentric orbital ring groups
    const ringGroups: THREE.Group[] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    const ringMaterials: THREE.LineBasicMaterial[] = []

    ;([0, 1, 2] as const).forEach((ringIdx) => {
      const cfg = RING_BASE_CONFIG[ringIdx]
      const g = ringGroups[ringIdx]
      g.rotation.set(cfg.tiltX, cfg.tiltY, cfg.tiltZ)

      if (ringIdx === 1) {
        // Middle orbital band tracks (sub-track inner & outer so all 22 items feel united in one orbital band)
        const lineA = createOrbitLine(3.36, -0.22, 0x141416, 0.2, 144)
        const lineB = createOrbitLine(4.02, 0.22, 0x141416, 0.2, 144)
        ringMaterials.push(lineA.material as THREE.LineBasicMaterial, lineB.material as THREE.LineBasicMaterial)
        g.add(lineA, lineB)
      } else {
        const line = createOrbitLine(
          cfg.radius,
          0,
          0x141416,
          ringIdx === 0 ? 0.3 : 0.17,
          128
        )
        ringMaterials.push(line.material as THREE.LineBasicMaterial)
        g.add(line)
      }

      worldGroup.add(g)
    })

    // Layout / camera sizing handler
    let stageW = initialW
    let stageH = initialH

    const updateCameraFit = () => {
      stageW = Math.max(container.clientWidth, 300)
      stageH = Math.max(container.clientHeight, 300)
      const mobile = stageW < 640
      setIsMobileStage(mobile)

      const aspect = stageW / stageH
      camera.aspect = aspect
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(36 / 2))
      const minZForWidth = (mobile ? 5.65 : 6.1) / (tanHalfFov * Math.max(aspect, 0.72))
      const minZForHeight = (mobile ? 4.4 : 4.55) / tanHalfFov
      const baseZ = Math.max(minZForWidth, minZForHeight)
      camera.position.set(0, mobile ? 2.85 : 2.6, baseZ)
      camera.lookAt(0, -0.18, 0)
      camera.updateProjectionMatrix()

      if (renderer) {
        const maxDpr = stageW < 768 ? 1.5 : 2
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
        renderer.setSize(stageW, stageH)
      }
    }

    updateCameraFit()
    const resizeObserver = new ResizeObserver(updateCameraFit)
    resizeObserver.observe(container)

    // Animation loop state
    let rafId = 0
    let lastTime = performance.now()
    let hasAssembled = reducedMotionRef.current
    let assemblyElapsed = reducedMotionRef.current ? 1.2 : 0
    let speedMultiplier = 1
    let currentCamZ = camera.position.z
    const ringSpin = [0, 0, 0]

    const tmpVec = new THREE.Vector3()
    const ringQuat = new THREE.Quaternion()
    const worldQuat = new THREE.Quaternion()

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const isReduced = reducedMotionRef.current
      const isPaused = pausedRef.current || Boolean(hoveredIdRef.current) || dragStateRef.current.active

      // Gradual scroll-triggered assembly (0 -> 1 over ~1.1s once scrolled into view)
      if (!hasAssembled && inViewRef.current) {
        assemblyElapsed += dt
        if (assemblyElapsed >= 1.15) hasAssembled = true
      }
      const assemblyT = isReduced ? 1 : easeOutCubic(assemblyElapsed / 1.15)

      // Smoothly ramp orbital speed down to 0 on hover/pause instead of abrupt freeze
      const targetSpeed = isReduced || isPaused || !inViewRef.current ? 0 : 1
      speedMultiplier += (targetSpeed - speedMultiplier) * Math.min(1, dt * 8)

      // Smooth camera zoom when isolating a single layer (keeps plenty of top/bottom clearance)
      const activeL = activeLayerRef.current
      const mobile = stageW < 640
      const aspect = stageW / stageH
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(36 / 2))
      const minZForWidth = (mobile ? 5.65 : 6.1) / (tanHalfFov * Math.max(aspect, 0.72))
      const minZForHeight = (mobile ? 4.4 : 4.55) / tanHalfFov
      const baseZ = Math.max(minZForWidth, minZForHeight)
      const targetCamZ = activeL === 'all' ? baseZ : baseZ * 0.91
      currentCamZ += (targetCamZ - currentCamZ) * Math.min(1, dt * 6)
      camera.position.z = currentCamZ
      camera.position.y = mobile ? 2.85 : 2.6
      camera.lookAt(0, -0.18, 0)

      // Smooth mouse parallax + user drag rotation
      const pt = pointerTiltRef.current
      const dg = dragStateRef.current
      pt.currentX += (pt.targetX - pt.currentX) * Math.min(1, dt * 5.5)
      pt.currentY += (pt.targetY - pt.currentY) * Math.min(1, dt * 5.5)
      dg.offsetYaw += (dg.targetYaw - dg.offsetYaw) * Math.min(1, dt * 9)
      dg.offsetPitch += (dg.targetPitch - dg.offsetPitch) * Math.min(1, dt * 9)

      // On narrow mobile viewports, open the orbital pitch slightly so nodes spread vertically too
      const mobileOpenBias = mobile ? 0.28 : 0
      worldGroup.rotation.y = pt.currentX * 0.22 + dg.offsetYaw
      worldGroup.rotation.x = pt.currentY * 0.16 + dg.offsetPitch + mobileOpenBias
      worldGroup.scale.setScalar(0.24 + 0.76 * assemblyT)
      worldGroup.updateMatrixWorld(true)

      // Keep central obsidian disc visually facing slightly toward viewer
      coreGroup.rotation.y = -worldGroup.rotation.y * 0.35
      coreGroup.rotation.x = -worldGroup.rotation.x * 0.35

      // Update each ring spin + visual ring highlight
      ;([0, 1, 2] as const).forEach((ringIdx) => {
        const cfg = RING_BASE_CONFIG[ringIdx]
        ringSpin[ringIdx] += cfg.speed * dt * speedMultiplier
        const g = ringGroups[ringIdx]
        g.rotation.set(cfg.tiltX, cfg.tiltY + ringSpin[ringIdx] * 0.12, cfg.tiltZ)
      })

      // Update ring opacities when hovered or filtered
      const hoveredSkill = hoveredIdRef.current
        ? nodeStatesRef.current.find((n) => n.skill.id === hoveredIdRef.current)
        : undefined
      ringMaterials.forEach((mat, i) => {
        const ringIdx = i === 0 ? 0 : i === 1 || i === 2 ? 1 : 2
        const matchesLayer =
          activeL === 'all' ||
          (activeL === 'learned' && ringIdx === 0) ||
          (activeL === 'ai-assisted' && ringIdx === 1) ||
          (activeL === 'tools' && ringIdx === 2)
        const boost = hoveredSkill && hoveredSkill.ringIndex === ringIdx ? 0.52 : matchesLayer ? (ringIdx === 0 ? 0.34 : 0.22) : 0.06
        mat.opacity += (boost * assemblyT - mat.opacity) * Math.min(1, dt * 8)
      })

      // Project central #0A0A0B core medallion anchor
      if (coreElRef.current) {
        tmpVec.set(0, 0, 0).applyMatrix4(coreGroup.matrixWorld)
        tmpVec.project(camera)
        const cx = (tmpVec.x * 0.5 + 0.5) * stageW
        const cy = (-tmpVec.y * 0.5 + 0.5) * stageH
        const s = clamp(0.75 + 0.25 * assemblyT, 0.75, 1)
        coreElRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`
        coreElRef.current.style.opacity = `${clamp(assemblyT * 1.15, 0, 1).toFixed(3)}`
      }

      // Project every orbiting technology node onto crisp DOM tiles
      worldGroup.getWorldQuaternion(worldQuat)
      const projectedList: Array<{ id: string; proj: ProjectedPos }> = []

      for (const node of nodeStatesRef.current) {
        const ringGroup = ringGroups[node.ringIndex]
        const theta = node.baseAngle + ringSpin[node.ringIndex]
        const localX = Math.cos(theta) * node.radius
        const localY = node.waveOffset * (0.45 + 0.55 * Math.sin(theta * 2))
        const localZ = Math.sin(theta) * node.radius

        tmpVec.set(localX, localY, localZ)
        ringGroup.getWorldQuaternion(ringQuat)
        tmpVec.applyMatrix4(ringGroup.matrixWorld)

        const worldZ = tmpVec.z
        tmpVec.project(camera)

        const xPx = (tmpVec.x * 0.5 + 0.5) * stageW
        const yPx = (-tmpVec.y * 0.5 + 0.5) * stageH

        // Depth normalization: outer rings span roughly [-5.5, +5.5] in Z
        const zNorm = clamp((worldZ + 5.2) / 10.4, 0, 1)
        const perspectiveScale = (0.76 + 0.34 * zNorm) * (0.72 + 0.28 * assemblyT)
        const depthOpacity = (0.64 + 0.36 * zNorm) * assemblyT
        const isBehindCore = worldZ < -0.15
        const zIndex = Math.round(isBehindCore ? 6 + zNorm * 12 : 24 + zNorm * 22)

        projectedList.push({
          id: node.skill.id,
          proj: {
            x: xPx,
            y: yPx,
            scale: perspectiveScale,
            z: worldZ,
            opacity: depthOpacity,
            zIndex,
          },
        })
      }

      // Write transforms directly to DOM buttons at 60 FPS without triggering React re-renders
      const activeHover = hoveredIdRef.current
      const activeSelect = selectedIdRef.current
      for (const { id, proj } of projectedList) {
        const btn = nodeElRefs.current.get(id)
        if (!btn) continue

        const isFocus = id === activeHover || id === activeSelect
        const finalScale = isFocus ? Math.max(proj.scale, 1.06) : proj.scale
        const finalOpacity = activeHover && activeHover !== id ? Math.min(proj.opacity, 0.72) : isFocus ? 1 : proj.opacity
        const finalZ = isFocus ? 52 : proj.zIndex

        btn.style.transform = `translate3d(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${finalScale.toFixed(3)})`
        btn.style.opacity = finalOpacity.toFixed(3)
        btn.style.zIndex = String(finalZ)
      }

      if (renderer) {
        renderer.render(scene, camera)
      }
    }

    let running = true
    const tick = (now: number) => {
      if (!running) return
      renderFrame(now)
      if (!document.hidden && (inViewRef.current || !hasAssembled)) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = 0
      }
    }

    const startLoop = () => {
      if (!rafId && running) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const onVisibility = () => {
      if (!document.hidden && inViewRef.current) startLoop()
    }
    const onWake = () => startLoop()

    document.addEventListener('visibilitychange', onVisibility)
    container.addEventListener('orbital-wake', onWake)
    startLoop()

    return () => {
      running = false
      if (rafId) window.cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
      container.removeEventListener('orbital-wake', onWake)
      resizeObserver.disconnect()
      if (shadowTex) shadowTex.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      bezelGeo.dispose()
      bezelMat.dispose()
      ringMaterials.forEach((m) => m.dispose())
      scene.traverse((obj) => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose()
        }
      })
      if (renderer) {
        renderer.dispose()
      }
    }
  }, [])

  // Restart rAF when section scrolls back into view or interactive filter/selection changes
  useEffect(() => {
    if (inView) {
      const el = containerRef.current
      if (el) {
        el.dispatchEvent(new Event('orbital-wake'))
      }
    }
  }, [inView, nodeStates, selectedId, paused, activeLayer, reducedMotion])

  // Pointer & touch handlers for parallax and drag orbit
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1

    pointerTiltRef.current.targetX = clamp(nx, -1, 1)
    pointerTiltRef.current.targetY = clamp(ny, -1, 1)

    const dg = dragStateRef.current
    if (dg.active) {
      const dx = e.clientX - dg.startX
      const dy = e.clientY - dg.startY
      const stepX = e.clientX - dg.lastX
      const stepY = e.clientY - dg.lastY
      dg.lastX = e.clientX
      dg.lastY = e.clientY
      if (Math.hypot(dx, dy) > 6) {
        dg.moved = true
      }
      dg.targetYaw = clamp(dg.targetYaw + stepX * 0.006, -0.85, 0.85)
      dg.targetPitch = clamp(dg.targetPitch + stepY * 0.0045, -0.45, 0.45)
    }
  }, [])

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    // Allow direct clicks on tech buttons without initiating drag capture immediately
    if ((e.target as Element).closest('[data-orbital-node="true"]')) return
    const dg = dragStateRef.current
    dg.active = true
    dg.startX = e.clientX
    dg.startY = e.clientY
    dg.lastX = e.clientX
    dg.lastY = e.clientY
    dg.moved = false
    setIsDragging(true)
  }, [])

  const handlePointerUp = useCallback(() => {
    const dg = dragStateRef.current
    if (dg.moved) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 80)
    }
    dg.active = false
    dg.moved = false
    setIsDragging(false)
  }, [])

  const handlePointerLeave = useCallback(() => {
    pointerTiltRef.current.targetX = 0
    pointerTiltRef.current.targetY = 0
    dragStateRef.current.active = false
    setIsDragging(false)
    setHoveredId(null)
  }, [])

  const hoveredSkill = hoveredId ? skills.find((s) => s.id === hoveredId) ?? null : null
  const isCompactAll = activeLayer === 'all' && skills.length > 20

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={`relative h-[430px] w-full touch-pan-y select-none overflow-hidden rounded-[6px] border border-[#141416]/14 bg-[#E9E8E4] sm:h-[540px] lg:h-[620px] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      role="region"
      aria-label="Interactive 3D technical skills orbital system"
    >
      {/* Subtle architectural reticle marks & monochrome orbital guide sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(243, 243, 241, 0.72) 0%, rgba(233, 232, 228, 0.35) 54%, rgba(220, 218, 212, 0.55) 100%)',
        }}
      />

      {/* Corner registration ticks matching editorial book language */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-3.5 sm:inset-5">
        <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-[#141416]/25" />
        <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-[#141416]/25" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#141416]/25" />
        <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#141416]/25" />
      </div>

      {/* Top HUD status row */}
      <div className="pointer-events-none absolute inset-x-4 top-3.5 z-30 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-5">
        <div className="flex items-center gap-2 font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase sm:text-[11px]">
          <span
            className={`inline-block size-1.5 rounded-full ${
              paused || hoveredId || reducedMotion ? 'bg-[#55565B]' : 'bg-[#141416]'
            }`}
          />
          <span>
            {reducedMotion
              ? 'Static 3D View (Reduced Motion)'
              : hoveredId
                ? 'Orbit Paused on Focus'
                : paused
                  ? 'Orbit Paused'
                  : '3D Orbit Active · Drag to Rotate'}
          </span>
        </div>

        <button
          type="button"
          onClick={onTogglePause}
          aria-pressed={paused}
          className="pointer-events-auto inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#141416]/18 bg-[#F3F3F1]/95 px-3 py-1 font-ea-mono text-[10px] font-medium tracking-[0.12em] text-[#141416] uppercase shadow-xs transition-colors hover:border-[#141416] hover:bg-white"
        >
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>
      </div>

      {/* SVG Fallback Orbit Lines when WebGL unavailable */}
      {!webglReady && (
        <svg
          viewBox="0 0 600 460"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <ellipse cx="300" cy="230" rx="105" ry="72" fill="none" stroke="#141416" strokeWidth="1" />
          <ellipse cx="300" cy="230" rx="188" ry="126" fill="none" stroke="#141416" strokeWidth="1" />
          <ellipse cx="300" cy="230" rx="260" ry="174" fill="none" stroke="#141416" strokeWidth="1" />
        </svg>
      )}

      {/* Three.js WebGL Layer (3D rings, shadows, machined obsidian core) */}
      <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-10" />

      {/* Central #0A0A0B Developer Medallion projected at (0, 0, 0) */}
      <div
        ref={coreElRef}
        style={{ zIndex: 20, willChange: 'transform, opacity' }}
        className="pointer-events-none absolute left-0 top-0"
      >
        <div className="relative flex flex-col items-center">
          <div className="relative flex size-[78px] items-center justify-center overflow-hidden rounded-full border border-[#2a2a2e] bg-[#0A0A0B] p-1 shadow-[0_22px_40px_-14px_rgba(10,10,11,0.65),0_0_0_6px_rgba(20,20,22,0.08)] sm:size-[102px] lg:size-[116px]">
            <img
              src="/about-portrait.webp"
              alt="Manikandan S at the center of the technical skills orbit"
              width={116}
              height={116}
              className="h-full w-full rounded-full object-cover object-top brightness-105 contrast-105"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15"
            />
          </div>
          <span className="mt-2 rounded-full border border-[#141416]/25 bg-[#0A0A0B] px-2.5 py-0.5 font-ea-mono text-[9px] font-medium tracking-[0.16em] text-[#F3F3F1] uppercase shadow-sm sm:text-[10px]">
            MANIKANDAN S
          </span>
        </div>
      </div>

      {/* Projected 3D Technology Nodes */}
      <div className="pointer-events-none absolute inset-0">
        {nodeStates.map((node) => {
          const skill = node.skill
          const isSelected = skill.id === selectedId
          const isHovered = skill.id === hoveredId
          const isLearned = skill.layer === 'learned'
          const isTool = skill.layer === 'tools'

          const showInlineLabel =
            !isMobileStage && (activeLayer !== 'all' || isLearned || isSelected || isHovered || !isCompactAll)

          return (
            <button
              key={skill.id}
              ref={(el) => {
                if (el) nodeElRefs.current.set(skill.id, el)
                else nodeElRefs.current.delete(skill.id)
              }}
              type="button"
              data-orbital-node="true"
              aria-label={`${skill.name} — ${LAYER_META_MAP[skill.layer].title}`}
              aria-pressed={isSelected}
              onPointerEnter={() => setHoveredId(skill.id)}
              onPointerLeave={() => setHoveredId((prev) => (prev === skill.id ? null : prev))}
              onFocus={() => setHoveredId(skill.id)}
              onBlur={() => setHoveredId((prev) => (prev === skill.id ? null : prev))}
              onClick={() => {
                if (suppressClickRef.current) return
                onSelectSkill(skill)
              }}
              style={{ willChange: 'transform, opacity' }}
              className={`pointer-events-auto group absolute left-0 top-0 flex items-center gap-2 rounded-[4px] border bg-[#F3F3F1] transition-[border-color,box-shadow,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416] ${
                isCompactAll
                  ? isMobileStage
                    ? 'size-[26px] justify-center p-1'
                    : showInlineLabel
                      ? 'h-8 px-2.5 py-1'
                      : 'size-9 justify-center p-1.5'
                  : isMobileStage
                    ? 'h-8 gap-1.5 px-2 py-1'
                    : 'h-9 gap-2 px-3 py-1.5'
              } ${
                isSelected
                  ? 'border-[#141416] bg-white ring-2 ring-[#141416]/25 shadow-[0_14px_26px_-10px_rgba(10,10,11,0.42)]'
                  : isHovered
                    ? 'border-[#141416]/65 bg-white shadow-[0_14px_24px_-10px_rgba(10,10,11,0.34)]'
                    : isLearned
                      ? 'border-[#141416]/35 shadow-[0_8px_18px_-10px_rgba(10,10,11,0.28)]'
                      : 'border-[#141416]/16 shadow-[0_6px_14px_-10px_rgba(10,10,11,0.22)]'
              }`}
            >
              {/* Layer indicator micro-dot */}
              <span
                aria-hidden="true"
                className={`absolute -right-1 -top-1 size-2 rounded-full border border-[#F3F3F1] ${
                  isLearned
                    ? 'bg-[#141416]'
                    : isTool
                      ? 'bg-[#55565B]'
                      : 'bg-[#FF4829]'
                }`}
              />

              <img
                src={skill.icon}
                alt=""
                width={20}
                height={20}
                loading="lazy"
                className={`shrink-0 object-contain transition-transform duration-200 group-hover:scale-110 ${
                  isMobileStage ? (isCompactAll ? 'size-3.5' : 'size-4') : 'size-[18px]'
                }`}
              />

              {showInlineLabel && (
                <span className="whitespace-nowrap font-ea-sans text-[11px] font-semibold tracking-[-0.01em] text-[#141416] sm:text-xs">
                  {skill.name}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Hover Floating Pill pinned cleanly top-center away from orbital ring apex */}
      {hoveredSkill && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute left-4 top-12 z-40 flex items-center gap-2.5 rounded-[4px] border border-[#141416]/20 bg-[#0A0A0B] px-3 py-1.5 text-[#F3F3F1] shadow-lg sm:left-6 sm:top-14"
        >
          <img
            src={hoveredSkill.icon}
            alt=""
            width={16}
            height={16}
            className="size-4 rounded-xs bg-[#F3F3F1] p-0.5 object-contain"
          />
          <span className="font-ea-sans text-xs font-semibold">{hoveredSkill.name}</span>
          <span className="font-ea-mono text-[10px] tracking-[0.1em] text-[#E9E8E4]/75 uppercase">
            · {LAYER_META_MAP[hoveredSkill.layer].badgeLabel}
          </span>
        </div>
      )}
    </div>
  )
}
