'use client'

import Image from 'next/image'
import type * as THREE from 'three'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Mail, MapPin, Menu, Phone, Plus, RotateCcw, X } from 'lucide-react'

/* ───────────────────────── Dati verificati ───────────────────────── */

const CONTACT = {
  email: 'info@klyolab.it',
  phone: '+39 351 362 9600',
  phoneHref: 'tel:+393513629600',
  address: 'Via Santi Fabiano e Sebastiano, 4, 35143 Padova',
  maps: 'https://www.google.com/maps/search/?api=1&query=Via+Santi+Fabiano+e+Sebastiano+4+35143+Padova',
  instagram: 'https://www.instagram.com/klyolab/',
  privacy: 'https://app.legalblink.it/api/documents/6b1d61e79e8a71002349e618/privacy-policy-per-siti-web-o-e-commerce-it',
  cookie: 'https://app.legalblink.it/api/documents/6b1d61e79e8a71002349e618/cookie-policy-it',
}

const NAV = [
  { href: '#progetti', label: 'Progetti' },
  { href: '#servizi', label: 'Servizi' },
  { href: '#chi-siamo', label: 'Chi siamo' },
  { href: '#contatti', label: 'Contatti' },
]

type ShowItem =
  | { id: string; n: string; kind: 'concept'; title: string; caption: string }
  | { id: string; n: string; kind: 'photo'; title: string; caption: string; photo: string; alt: string }

const SHOWCASE: ShowItem[] = [
  { id: 'concept', n: '01', kind: 'concept', title: 'Concept 3D', caption: 'Esempio illustrativo · non è una realizzazione' },
  {
    id: 'stand-c',
    n: '02',
    kind: 'photo',
    title: 'Stand C',
    caption: 'HostMilano 2025 · Milano Rho Fiera',
    photo: '/projects/stand-c.webp',
    alt: 'Stand fieristico con copertura in listelli di legno, soffitto a vetrata retroilluminata, banco dorato e pavimento in marmo nero',
  },
  {
    id: 'stand-b',
    n: '03',
    kind: 'photo',
    title: 'Stand B',
    caption: 'HostMilano 2025 · Milano Rho Fiera',
    photo: '/projects/stand-b.webp',
    alt: 'Stand fieristico con volume bianco imbottito sospeso su struttura truss, banchi espositivi blu e linea di luce a terra',
  },
]

const SERVICES = [
  {
    title: 'Exhibition design',
    text: 'Progettazione, realizzazione e allestimento di stand e spazi espositivi, in Italia e all\u2019estero.',
    img: '/projects/stand-c.webp',
    alt: 'Stand fieristico con copertura in listelli di legno e soffitto a vetrata retroilluminata',
  },
  {
    title: 'Event management',
    text: 'Eventi aziendali, convention, meeting, eventi sportivi e culturali.',
    img: '/visuals/event.webp',
    alt: 'Sala convegni scura con platea vuota, palco e parete LED. Immagine illustrativa.',
  },
  {
    title: 'Brand experience',
    text: 'Attivazioni di marca, lanci di prodotto, marketing esperienziale.',
    img: '/visuals/brand.webp',
    alt: 'Tunnel immersivo di barre di luce bianca con una linea magenta sul pavimento. Immagine illustrativa.',
  },
  {
    title: 'Event production',
    text: 'Allestimenti, audio e luci, supporto tecnico, hostess e modelli.',
    img: '/visuals/production.webp',
    alt: 'Retropalco con flight case, travi e proiettori sopra un palco vuoto. Immagine illustrativa.',
  },
  {
    title: 'Branding & communication',
    text: 'Brand identity, grafica, strategie e materiali di comunicazione.',
    img: '/visuals/branding.webp',
    alt: 'Cartoleria e scatole nere su un tavolo, con un solido magenta. Immagine illustrativa.',
  },
  {
    title: 'Digital & social',
    text: 'Siti web, contenuti digitali, strategie social.',
    img: '/visuals/digital.webp',
    alt: 'Set per contenuti digitali con pannello LED verticale, ring light e videocamera su treppiede. Immagine illustrativa.',
  },
]

const STEPS = [
  { n: '01', title: 'Concept', text: 'Ascoltiamo obiettivi e brand, poi diamo forma all’idea.', img: '/visuals/concept.webp' },
  { n: '02', title: 'Progettazione', text: 'Trasformiamo l’idea in disegni, materiali e luci.', img: '/visuals/design.webp' },
  { n: '03', title: 'Allestimento', text: 'Montiamo lo spazio e lo consegniamo pronto per la fiera.', img: '/visuals/build.webp' },
]

const NEEDS = ['Stand fieristico', 'Evento aziendale', 'Brand experience', 'Comunicazione', 'Altro'] as const

/* ───────────────────────── Stili condivisi ───────────────────────── */

const labelCls = 'font-display text-[11px] uppercase tracking-wider sm:text-xs'
const h2Cls = 'font-display text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.15] break-normal hyphens-none'
const btnPrimary =
  'inline-flex min-h-12 items-center justify-center gap-3 whitespace-nowrap rounded-none bg-brand px-6 font-display text-xs uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink disabled:opacity-60'
const btnSecondary =
  'inline-flex min-h-12 items-center justify-center gap-3 whitespace-nowrap rounded-none border border-white/10 px-6 font-display text-xs uppercase tracking-wider text-white transition-colors hover:border-white'
const fieldCls =
  'min-h-12 w-full rounded-none border border-white/10 bg-graphite px-4 text-base text-white placeholder:text-mute focus:border-brand'

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ───────────────────────── Header ───────────────────────── */

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])
    focusables()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab') return
      const f = focusables()
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'border-b border-white/10 bg-ink' : 'bg-transparent'
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1600px] items-center justify-between px-6 transition-all duration-300 lg:px-12 ${
          scrolled ? 'h-16' : 'h-20'
        }`}
      >
        <a href="#top" aria-label="KLYO LAB, inizio pagina" className="flex min-h-11 items-center">
          <Image src="/brand/klyo-lab-dark.png" alt="KLYO LAB" width={1810} height={729} priority className="h-9 w-auto" />
        </a>
        <nav aria-label="Principale" className="hidden items-center gap-10 lg:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className={`${labelCls} flex min-h-11 items-center text-white transition-colors hover:text-mute`}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a href="#contatti" className={`${btnPrimary} hidden sm:inline-flex`}>
            Parliamone
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="flex size-11 items-center justify-center text-white lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Chiudi il menu' : 'Apri il menu'}
            onClick={() => (open ? close() : setOpen(true))}
          >
            {open ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-mobile"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 top-16 flex flex-col overflow-y-auto bg-ink px-6 pb-10 pt-8 lg:hidden"
        >
          <nav aria-label="Menu mobile" className="flex flex-col">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="flex min-h-16 items-center border-b border-white/10 font-display text-xl text-white"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <a href="#contatti" onClick={() => setOpen(false)} className={`${btnPrimary} mt-8`}>
            Parliamone
          </a>
          <div className="mt-auto flex flex-col gap-2 pt-10 text-base text-mute">
            <a href={CONTACT.phoneHref} className="flex min-h-11 items-center gap-3 text-white">
              <Phone size={20} strokeWidth={1.5} /> {CONTACT.phone}
            </a>
            <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center gap-3 text-white">
              <Mail size={20} strokeWidth={1.5} /> {CONTACT.email}
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

/* ───────────────────────── Hero ───────────────────────── */

// Scena WebGL: foto + mappa di profondità → parallasse reale. La linea a 57° "accende" lo stand, poi segue il cursore.
const HERO_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`
const HERO_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform sampler2D uDepth;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec2 uCursor;
uniform float uCursorOn;
uniform float uSweep;
uniform float uShift;
uniform float uStrength;
uniform float uImgA;
uniform float uZoom;
const float SIN57 = 0.8386706;
const float COS57 = 0.5446390;
void main(){
  float ra = uRes.x / uRes.y;
  vec2 s = ra > uImgA ? vec2(1.0, uImgA / ra) : vec2(ra / uImgA, 1.0);
  vec2 uv = (vUv - 0.5) * s / uZoom + 0.5;
  uv.x -= uShift;
  float d = texture2D(uDepth, uv).r;
  vec2 uv2 = uv + uMouse * uStrength * (d - 0.45);
  vec3 col = texture2D(uTex, uv2).rgb;

  vec2 p = vec2(vUv.x * ra, vUv.y);
  vec2 n = vec2(SIN57, -COS57);
  float c = mix(-COS57 - 0.06, ra * SIN57 + 0.06, uSweep);
  float sp = dot(p, n);
  float done = step(0.999, uSweep);
  float lit = mix(smoothstep(c + 0.012, c - 0.012, sp), 1.0, done);
  float line = (exp(-pow((sp - c) / 0.003, 2.0)) + 0.18 * exp(-abs(sp - c) / 0.035)) * (1.0 - done);

  vec2 cp = vec2(uCursor.x * ra, uCursor.y);
  float cs = dot(cp, n);
  float cline = exp(-pow((sp - cs) / 0.0022, 2.0)) * uCursorOn * 0.6;
  float side = smoothstep(cs + 0.01, cs - 0.01, sp);
  float glow = exp(-dot(p - cp, p - cp) / 0.07) * uCursorOn;

  float amb = mix(0.14, 1.0, lit);
  col *= amb * (0.88 + 0.12 * uCursorOn * side) * (1.0 + 0.6 * glow * lit);
  col += vec3(0.961, 0.0, 0.529) * (line * 0.95 + cline);
  gl_FragColor = vec4(col, 1.0);
}`

function Hero() {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [lit, setLit] = useState(false)
  const [ready, setReady] = useState(false)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const dim = useTransform(scrollYProgress, [0, 0.9], [0, 0.75])

  useEffect(() => {
    if (reduce) {
      setLit(true)
      return
    }
    let disposed = false
    let cleanup = () => {}
    const run = async () => {
      try {
        const THREE = await import('three')
        const canvas = canvasRef.current
        const stage = stageRef.current
        const section = sectionRef.current
        if (disposed || !canvas || !stage || !section) return

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
        const loader = new THREE.TextureLoader()
        const [tex, depth] = await Promise.all([loader.loadAsync('/visuals/hero.webp'), loader.loadAsync('/visuals/hero-depth.webp')])
        for (const t of [tex, depth]) {
          t.generateMipmaps = false
          t.minFilter = THREE.LinearFilter
          t.magFilter = THREE.LinearFilter
        }
        const geo = new THREE.PlaneGeometry(2, 2)
        const mat = new THREE.ShaderMaterial({
          vertexShader: HERO_VERT,
          fragmentShader: HERO_FRAG,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uTex: { value: tex },
            uDepth: { value: depth },
            uRes: { value: new THREE.Vector2(1, 1) },
            uMouse: { value: new THREE.Vector2() },
            uCursor: { value: new THREE.Vector2(0.5, 0.5) },
            uCursorOn: { value: 0 },
            uSweep: { value: 0 },
            uShift: { value: 0 },
            uStrength: { value: 0.03 },
            uImgA: { value: 16 / 9 },
            uZoom: { value: 1.07 },
          },
        })
        const scene = new THREE.Scene()
        scene.add(new THREE.Mesh(geo, mat))
        const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
        const u = mat.uniforms

        const resize = () => {
          const w = stage.clientWidth
          const h = stage.clientHeight
          if (!w || !h) return
          renderer.setSize(w, h, false)
          u.uRes.value.set(w, h)
          const wide = w >= 1024
          u.uShift.value = wide ? 0.1 : 0
          u.uZoom.value = wide ? 1.0 : 1.07
          u.uStrength.value = wide ? 0.035 : 0.03
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(stage)

        // Stato del movimento: molle veloci, il cursore comanda; senza cursore la scena respira da sola.
        const st = { tx: 0, ty: 0, x: 0, y: 0, cx: 0.5, cy: 0.5, tcx: 0.5, tcy: 0.5, on: 0, ton: 0, pointer: false }
        const onMove = (e: PointerEvent) => {
          if (e.pointerType === 'touch') return
          const r = stage.getBoundingClientRect()
          const nx = (e.clientX - r.left) / r.width
          const ny = 1 - (e.clientY - r.top) / r.height
          st.pointer = true
          st.ton = 1
          st.tx = (nx - 0.5) * 2
          st.ty = (ny - 0.5) * 2
          st.tcx = nx
          st.tcy = ny
        }
        const onLeave = () => {
          st.pointer = false
          st.ton = 0
        }
        section.addEventListener('pointermove', onMove)
        section.addEventListener('pointerleave', onLeave)

        let raf = 0
        let last = performance.now()
        let visible = true
        let t0 = 0
        let shown = false
        const tick = (now: number) => {
          raf = 0
          const dt = Math.min(0.05, (now - last) / 1000)
          last = now
          if (!t0) t0 = now + 250
          if (!st.pointer) {
            st.tx = Math.sin(now / 1800) * 0.45
            st.ty = Math.cos(now / 2300) * 0.2
          }
          const k = 1 - Math.exp(-dt * 9)
          st.x += (st.tx - st.x) * k
          st.y += (st.ty - st.y) * k
          const kc = 1 - Math.exp(-dt * 16)
          st.cx += (st.tcx - st.cx) * kc
          st.cy += (st.tcy - st.cy) * kc
          st.on += (st.ton - st.on) * (1 - Math.exp(-dt * 6))
          const p = Math.min(1, Math.max(0, (now - t0) / 1500))
          u.uSweep.value = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
          u.uMouse.value.set(st.x, st.y)
          u.uCursor.value.set(st.cx, st.cy)
          u.uCursorOn.value = st.on * (p >= 1 ? 1 : 0)
          renderer.render(scene, cam)
          if (!shown) {
            shown = true
            setReady(true)
          }
          if (visible && !document.hidden) raf = requestAnimationFrame(tick)
        }
        const resume = () => {
          if (raf || !visible || document.hidden) return
          last = performance.now()
          raf = requestAnimationFrame(tick)
        }
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting
          resume()
        })
        io.observe(stage)
        document.addEventListener('visibilitychange', resume)
        resume()

        cleanup = () => {
          cancelAnimationFrame(raf)
          raf = 0
          visible = false
          ro.disconnect()
          io.disconnect()
          document.removeEventListener('visibilitychange', resume)
          section.removeEventListener('pointermove', onMove)
          section.removeEventListener('pointerleave', onLeave)
          geo.dispose()
          mat.dispose()
          tex.dispose()
          depth.dispose()
          renderer.dispose()
          renderer.forceContextLoss()
        }
        if (disposed) cleanup()
      } catch {
        if (!disposed) setLit(true)
      }
    }
    // La scena parte a pagina caricata: LCP e interattività restano sul poster.
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(run, 500)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      disposed = true
      window.clearTimeout(timer)
      window.removeEventListener('load', schedule)
      cleanup()
    }
  }, [reduce])

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink pt-20 lg:block lg:pt-0"
    >
      <noscript>
        <style>{'.hero-poster{filter:none!important}'}</style>
      </noscript>
      {/* Scena: sopra su mobile, a tutto schermo su desktop. Il poster è il primo frame (LCP) e il ripiego senza WebGL. */}
      <div ref={stageRef} className="relative h-[34svh] min-h-[210px] w-full overflow-hidden lg:absolute lg:inset-0 lg:h-full">
        <Image
          src="/visuals/hero.webp"
          alt="Stand fieristico scuro con soffitto a listelli retroilluminati, vetrine illuminate e una linea di luce magenta a terra. Immagine illustrativa."
          fill
          priority
          sizes="100vw"
          className={`hero-poster object-cover object-[50%_45%] transition-[filter] duration-700 lg:object-[62%_45%] ${lit ? '' : 'brightness-[0.14]'}`}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 size-full transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`}
        />
        <motion.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent lg:h-2/5" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-ink/90 to-transparent lg:block" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-end px-6 pb-10 pt-6 lg:absolute lg:bottom-[8svh] lg:left-12 lg:max-w-[40rem] lg:flex-none lg:p-0">
        <p className={`${labelCls} text-mute`}>Stand fieristici · Eventi · Brand experience</p>
        <h1
          id="hero-title"
          className="mt-4 font-display text-[clamp(1.75rem,4.4vw,4.25rem)] leading-[1.1] break-normal hyphens-none"
        >
          Diamo spazio al tuo brand.
        </h1>
        <p className="mt-5 max-w-[34rem] text-base text-mute sm:text-lg">
          Progettiamo, realizziamo e allestiamo stand ed esperienze che le persone ricordano. In Italia e all&rsquo;estero.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a href="#contatti" className={btnPrimary}>
            Raccontaci il tuo progetto <ArrowRight size={20} strokeWidth={1.5} />
          </a>
          <a href="#progetti" className={btnSecondary}>
            Guarda i progetti
          </a>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Vetrina progetti ───────────────────────── */

const SCENE = { ink: 0x0d0d0d, deep: 0x151515, panel: 0x1d1d1d, counter: 0x2a2a2a, paper: 0xe8e0d4, warm: 0xf3dcb4, glow: 0xffd9a3, brand: 0xf50087 }

// Concept 3D procedurale: volumi neri, soffitto a listelli retroilluminati, vetrine, parete LED, linea magenta.
function Concept3D() {
  const reduce = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctl = useRef<{ rotate: (d: number) => void; reset: () => void } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    ;(async () => {
      try {
        const THREE = await import('three')
        const canvas = canvasRef.current
        if (disposed || !canvas) return
        const wrap = canvas.parentElement as HTMLElement

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        const scene = new THREE.Scene()
        scene.background = new THREE.Color(SCENE.ink)
        scene.fog = new THREE.Fog(SCENE.ink, 20, 46)
        const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 90)

        const stdMat = (color: number, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
        const basic = (color: number) => new THREE.MeshBasicMaterial({ color })
        const matte = stdMat(SCENE.deep, 0.85)
        const panel = stdMat(SCENE.panel, 0.6)
        const counterTop = stdMat(SCENE.counter, 0.35, 0.3)
        const paper = stdMat(SCENE.paper, 0.9)
        const warm = basic(SCENE.warm)
        const glow = basic(SCENE.glow)
        const brand = basic(SCENE.brand)

        // Parete LED: texture animata a bassa risoluzione, solo bande astratte (nessun testo).
        const led = document.createElement('canvas')
        led.width = 320
        led.height = 128
        const lctx = led.getContext('2d')!
        const ledTex = new THREE.CanvasTexture(led)
        ledTex.colorSpace = THREE.SRGBColorSpace
        const drawLed = (t: number) => {
          lctx.fillStyle = '#0d0d0d'
          lctx.fillRect(0, 0, led.width, led.height)
          lctx.save()
          lctx.translate(led.width / 2, led.height / 2)
          lctx.rotate((-57 * Math.PI) / 180)
          for (let i = -8; i < 9; i++) {
            const x = i * 44 + ((t * 40) % 44)
            lctx.fillStyle = i % 4 === 0 ? 'rgba(245,0,135,0.95)' : 'rgba(255,255,255,0.12)'
            lctx.fillRect(x, -260, i % 4 === 0 ? 5 : 22, 520)
          }
          lctx.restore()
          ledTex.needsUpdate = true
        }
        drawLed(0)

        const stand = new THREE.Group()
        const box = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
          mesh.position.set(x, y, z)
          stand.add(mesh)
          return mesh
        }
        box(9.2, 0.14, 5.8, 0, 0.07, 0, panel)
        box(6.2, 3.2, 0.2, 0, 1.74, -2.5, matte)
        for (const sx of [-1, 1]) {
          box(1.7, 3.2, 3.2, sx * 3.55, 1.74, -0.9, matte)
          // vetrine: fronte e lato interno
          for (const [w, x, z, ry] of [
            [1.2, sx * 3.55, 0.72, 0],
            [1.7, sx * 2.68, -0.9, Math.PI / 2],
          ] as const) {
            const g = new THREE.Group()
            g.position.set(x, 1.3, z)
            g.rotation.y = ry
            const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 1.02, 0.05), panel)
            const pane = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, 0.05), glow)
            pane.position.z = 0.03
            g.add(frame, pane)
            for (let k = 0; k < 2; k++) {
              const item = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3 + k * 0.18, 0.16), paper)
              item.position.set((k - 0.5) * (w * 0.4), -0.18 + (0.3 + k * 0.18) / 2 - 0.1, 0.12)
              g.add(item)
            }
            stand.add(g)
          }
        }
        // Soffitto: trave nera + listelli retroilluminati
        box(9.0, 0.28, 5.6, 0, 3.62, 0, matte)
        for (let i = 0; i < 40; i++) box(0.07, 0.4, 5.2, -4.2 + i * 0.215, 3.4, 0, warm)
        // Schermo LED, banco, sedute
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.5), new THREE.MeshBasicMaterial({ map: ledTex }))
        screen.position.set(0, 1.95, -2.38)
        stand.add(screen)
        box(1.9, 1.0, 0.6, 1.0, 0.64, -1.5, panel)
        box(2.0, 0.05, 0.7, 1.0, 1.165, -1.5, counterTop)
        const table = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 24), counterTop)
        table.position.set(-0.9, 0.7, 0.5)
        stand.add(table, box(0.06, 0.56, 0.06, -0.9, 0.42, 0.5, panel))
        for (const [cx, cz, r] of [[-1.5, 0.5, Math.PI / 2], [-0.3, 0.5, -Math.PI / 2], [-0.9, 1.1, Math.PI], [-0.9, -0.1, 0]] as const) {
          const chair = new THREE.Group()
          chair.position.set(cx, 0, cz)
          chair.rotation.y = r
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), panel)
          seat.position.y = 0.46
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.05), panel)
          back.position.set(0, 0.7, -0.2)
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), panel)
          leg.position.y = 0.22
          chair.add(seat, back, leg)
          stand.add(chair)
        }
        // Linee magenta: bordo del podio e diagonale a 57° sul pavimento
        box(9.2, 0.03, 0.03, 0, 0.16, 2.9, brand)
        const diag = box(3.6, 0.02, 0.045, 1.3, 0.155, 1.3, brand)
        diag.rotation.y = (-57 * Math.PI) / 180
        scene.add(stand)

        // Riflesso economico: copia speculare sotto un pavimento semitrasparente
        const mirror = stand.clone()
        mirror.scale.y = -1
        scene.add(mirror)
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(120, 120),
          new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4, transparent: true, opacity: 0.9 }),
        )
        floor.rotation.x = -Math.PI / 2
        floor.position.y = -0.002
        scene.add(floor)

        scene.add(new THREE.AmbientLight(0xffffff, 0.4))
        const key = new THREE.PointLight(SCENE.glow, 12, 14, 1.6)
        key.position.set(0, 3.0, 0.5)
        scene.add(key)
        const side = new THREE.PointLight(0xffffff, 30, 36, 2)
        side.position.set(0, 4, 9)
        scene.add(side)

        // Orbita: solo angoli limitati, nessuno zoom
        const AZ = 1.25
        const o = { az: -0.5, el: 0.12, azT: -0.5, elT: 0.12, auto: !reduce, dirty: true }
        const clampAz = (v: number) => Math.min(AZ, Math.max(-AZ, v))
        const clampEl = (v: number) => Math.min(0.4, Math.max(0.03, v))
        ctl.current = {
          rotate: (d) => {
            o.auto = false
            o.azT = clampAz(o.azT + d)
            o.dirty = true
          },
          reset: () => {
            o.auto = !reduce
            o.azT = -0.5
            o.elT = 0.12
            o.dirty = true
          },
        }
        let drag: { x: number; y: number } | null = null
        const down = (e: PointerEvent) => {
          drag = { x: e.clientX, y: e.clientY }
          canvas.setPointerCapture(e.pointerId)
          o.auto = false
        }
        const move = (e: PointerEvent) => {
          if (!drag) return
          o.azT = clampAz(o.azT - (e.clientX - drag.x) * 0.006)
          o.elT = clampEl(o.elT + (e.clientY - drag.y) * 0.004)
          drag = { x: e.clientX, y: e.clientY }
          o.dirty = true
        }
        const up = () => {
          drag = null
        }
        canvas.addEventListener('pointerdown', down)
        canvas.addEventListener('pointermove', move)
        canvas.addEventListener('pointerup', up)
        canvas.addEventListener('pointercancel', up)

        let radius = 12
        const resize = () => {
          const w = wrap.clientWidth
          const h = wrap.clientHeight
          if (!w || !h) return
          renderer.setSize(w, h, false)
          cam.aspect = w / h
          cam.updateProjectionMatrix()
          radius = Math.max(14, 23 / cam.aspect)
          o.dirty = true
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(wrap)

        let raf = 0
        let last = performance.now()
        let visible = true
        let frame = 0
        const tick = (now: number) => {
          raf = 0
          const dt = Math.min(0.05, (now - last) / 1000)
          last = now
          if (o.auto) o.azT = -0.5 + Math.sin(now / 3200) * 0.7
          const k = 1 - Math.exp(-dt * 6)
          const dAz = o.azT - o.az
          const dEl = o.elT - o.el
          o.az += dAz * k
          o.el += dEl * k
          const moving = Math.abs(dAz) > 0.0004 || Math.abs(dEl) > 0.0004
          if (!reduce && ++frame % 3 === 0) {
            drawLed(now / 1000)
            o.dirty = true
          }
          if (moving || o.dirty) {
            o.dirty = false
            cam.position.set(radius * Math.sin(o.az) * Math.cos(o.el), 1.6 + radius * Math.sin(o.el), radius * Math.cos(o.az) * Math.cos(o.el))
            cam.lookAt(0, 1.6, 0)
            renderer.render(scene, cam)
          }
          if (visible && !document.hidden) raf = requestAnimationFrame(tick)
        }
        const resume = () => {
          if (raf || !visible || document.hidden) return
          last = performance.now()
          raf = requestAnimationFrame(tick)
        }
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting
          resume()
        })
        io.observe(wrap)
        document.addEventListener('visibilitychange', resume)
        resume()

        cleanup = () => {
          cancelAnimationFrame(raf)
          raf = 0
          visible = false
          ctl.current = null
          ro.disconnect()
          io.disconnect()
          document.removeEventListener('visibilitychange', resume)
          canvas.removeEventListener('pointerdown', down)
          canvas.removeEventListener('pointermove', move)
          canvas.removeEventListener('pointerup', up)
          canvas.removeEventListener('pointercancel', up)
          scene.traverse((obj) => {
            const m = obj as THREE.Mesh
            if (m.geometry) m.geometry.dispose()
          })
          for (const mt of [matte, panel, counterTop, paper, warm, glow, brand]) mt.dispose()
          ledTex.dispose()
          renderer.dispose()
          renderer.forceContextLoss()
        }
        if (disposed) cleanup()
      } catch {
        if (!disposed) setFailed(true)
      }
    })()
    return () => {
      disposed = true
      cleanup()
    }
  }, [reduce])

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') ctl.current?.rotate(-0.15)
    else if (e.key === 'ArrowRight') ctl.current?.rotate(0.15)
    else if (e.key === 'Home') ctl.current?.reset()
    else return
    e.preventDefault()
  }

  if (failed) {
    return (
      <div className="relative size-full">
        <Image src="/visuals/hero.webp" alt="Concept di stand fieristico scuro con soffitto a listelli retroilluminati. Immagine illustrativa." fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" />
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label="Concept 3D di uno stand: usa le frecce sinistra e destra per girare intorno al progetto"
      tabIndex={0}
      onKeyDown={onKey}
      className="relative size-full touch-pan-y bg-ink"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="size-full cursor-grab touch-pan-y active:cursor-grabbing" />
      <span className={`${labelCls} pointer-events-none absolute left-0 top-0 bg-ink px-3 py-2 text-white`}>Concept 3D</span>
      <span className={`${labelCls} pointer-events-none absolute bottom-0 left-0 bg-ink px-3 py-2 text-mute`}>Trascina per girare</span>
      <div className="absolute bottom-0 right-0 flex bg-ink">
        <button type="button" aria-label="Ruota a sinistra" onClick={() => ctl.current?.rotate(-0.3)} className="flex size-12 items-center justify-center text-white hover:text-brand">
          <ChevronLeft size={24} strokeWidth={1.5} />
        </button>
        <button type="button" aria-label="Ruota a destra" onClick={() => ctl.current?.rotate(0.3)} className="flex size-12 items-center justify-center text-white hover:text-brand">
          <ChevronRight size={24} strokeWidth={1.5} />
        </button>
        <button type="button" aria-label="Ripristina la vista" onClick={() => ctl.current?.reset()} className="flex size-12 items-center justify-center text-white hover:text-brand">
          <RotateCcw size={24} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}

function Showcase() {
  const [idx, setIdx] = useState(0)
  const item = SHOWCASE[idx]
  return (
    <section id="progetti" aria-labelledby="progetti-title" className="scroll-mt-16 bg-ink px-6 py-24 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1600px]">
        <Reveal className="max-w-2xl">
          <h2 id="progetti-title" className={h2Cls}>
            Entra nello stand.
          </h2>
          <p className="mt-5 text-base text-mute sm:text-lg">Un concept 3D da esplorare, poi due stand realizzati. Trascina per girare intorno al progetto.</p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-9">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink lg:aspect-[16/10]">
              {item.kind === 'concept' ? (
                <Concept3D key={item.id} />
              ) : (
                <Image key={item.id} src={item.photo} alt={item.alt} fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" />
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p className="font-display text-base">{item.title}</p>
              <p className={`${labelCls} text-mute`}>{item.caption}</p>
            </div>
          </div>
          <div className="lg:col-span-3">
            <p className={`${labelCls} mb-4 text-mute`}>Progetti</p>
            <div role="group" aria-label="Scegli cosa vedere" className="flex gap-3 lg:flex-col lg:gap-0">
              {SHOWCASE.map((pr, i) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-pressed={i === idx}
                  className={`flex min-h-14 flex-1 items-center gap-4 border-t px-0 font-display text-sm transition-colors lg:flex-none ${
                    i === idx ? 'border-white text-white' : 'border-white/10 text-mute hover:text-white'
                  }`}
                >
                  <span className="text-xs">{pr.n}</span>
                  {pr.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Servizi ───────────────────────── */

function Services() {
  const [open, setOpen] = useState(0)
  const hoverable = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches
  const active = open < 0 ? 0 : open
  return (
    <section id="servizi" aria-labelledby="servizi-title" className="scroll-mt-16 border-t border-white/10 bg-ink px-6 py-24 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1600px]">
        <Reveal className="max-w-3xl">
          <h2 id="servizi-title" className={h2Cls}>
            Tutto quello che serve per esserci.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="hidden lg:col-span-5 lg:block">
            <div className="lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-graphite">
                {SERVICES.map((s, i) => (
                  <Image
                    key={s.title}
                    src={s.img}
                    alt={s.alt}
                    fill
                    sizes="40vw"
                    aria-hidden={i !== active}
                    className={`object-cover transition-[opacity,transform] duration-700 ease-out ${i === active ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
                  />
                ))}
              </div>
              <p className={`${labelCls} mt-4 text-mute`}>{SERVICES[active].title}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ul className="border-b border-white/10">
              {SERVICES.map((s, i) => {
                const isOpen = open === i
                return (
                  <li key={s.title} className="border-t border-white/10" onMouseEnter={() => hoverable() && setOpen(i)}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`srv-${i}`}
                        onClick={() => setOpen(isOpen && !hoverable() ? -1 : i)}
                        onFocus={() => hoverable() && setOpen(i)}
                        className="flex min-h-20 w-full items-center justify-between gap-6 py-4 text-left font-display text-[clamp(1.125rem,2vw,1.75rem)] leading-[1.2] transition-colors hover:text-white"
                      >
                        <span className={isOpen ? 'text-white' : 'text-mute'}>{s.title}</span>
                        <Plus size={24} strokeWidth={1.5} className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} />
                      </button>
                    </h3>
                    <div
                      id={`srv-${i}`}
                      role="region"
                      aria-label={s.title}
                      className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <div className="relative mb-4 aspect-[4/3] w-full overflow-hidden bg-graphite lg:hidden">
                          <Image src={s.img} alt={s.alt} fill sizes="100vw" className="object-cover" />
                        </div>
                        <p className="max-w-xl pb-6 text-base text-mute sm:text-lg">{s.text}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="mt-8 max-w-xl text-base text-mute">
              Condividiamo quello che sappiamo: teniamo docenze e project work sull&rsquo;event management.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Chi siamo (sezione chiara) ───────────────────────── */

function About() {
  return (
    <section id="chi-siamo" aria-labelledby="chi-title" className="scroll-mt-16 bg-white px-6 py-24 text-ink lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1600px]">
        <Reveal className="max-w-3xl">
          <h2 id="chi-title" className={h2Cls}>
            Un&rsquo;agenzia indipendente, a Padova.
          </h2>
          <p className="mt-5 max-w-2xl text-base text-graphite sm:text-lg">
            Uniamo eventi, comunicazione e design, dalla strategia alla produzione. Lavoriamo con multinazionali e grandi aziende del Nord Est.
          </p>
        </Reveal>

        <ol className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20">
          {STEPS.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 0.08} className="h-full">
                <div className="relative flex min-h-[24rem] flex-col justify-end overflow-hidden bg-ink p-8 text-white lg:min-h-[30rem]">
                  <Image src={s.img} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover opacity-80" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
                  <div className="relative">
                    <p className={`${labelCls} text-white`}>{s.n}</p>
                    <h3 className="mt-3 font-display text-xl">{s.title}.</h3>
                    <p className="mt-3 max-w-xs text-base text-white">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-6 lg:mt-24 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="h-full bg-ink p-8 text-white lg:p-12">
              <h3 className="font-display text-[clamp(1.25rem,2.2vw,1.875rem)] leading-[1.2]">Qui trovi i progetti, non i nomi.</h3>
              <p className="mt-4 max-w-md text-base text-mute sm:text-lg">I nostri clienti tengono alla riservatezza. Noi anche.</p>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <address className="h-full border border-ink/15 p-8 not-italic lg:p-12">
              <p className={`${labelCls} text-graphite`}>Dove siamo</p>
              <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-11 items-start gap-3 text-base text-ink underline underline-offset-4">
                <MapPin size={20} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                <span>
                  {CONTACT.address}
                  <span className="sr-only"> (si apre in Google Maps)</span>
                </span>
              </a>
              <a href={CONTACT.phoneHref} className="flex min-h-11 items-center gap-3 text-base text-ink underline underline-offset-4">
                <Phone size={20} strokeWidth={1.5} /> {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center gap-3 text-base text-ink underline underline-offset-4">
                <Mail size={20} strokeWidth={1.5} /> {CONTACT.email}
              </a>
            </address>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Contatti ───────────────────────── */

type Values = {
  name: string
  company: string
  email: string
  phone: string
  need: string
  event: string
  message: string
  consent: boolean
  website: string // honeypot
}
type Errors = Partial<Record<keyof Values, string>>
type Status = 'idle' | 'sending' | 'error' | 'success' | 'mailto'

const EMPTY: Values = { name: '', company: '', email: '', phone: '', need: '', event: '', message: '', consent: false, website: '' }

function validate(v: Values): Errors {
  const e: Errors = {}
  if (v.name.trim().length < 2) e.name = 'Scrivi nome e cognome.'
  if (v.company.trim().length < 2) e.company = 'Scrivi il nome dell’azienda.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Controlla l’indirizzo email.'
  if (v.phone.trim() && !/^[+\d][\d\s().-]{5,}$/.test(v.phone.trim())) e.phone = 'Controlla il numero di telefono.'
  if (!v.need) e.need = 'Scegli di cosa hai bisogno.'
  if (v.message.trim().length < 10) e.message = 'Scrivi qualche riga in più, almeno 10 caratteri.'
  if (!v.consent) e.consent = 'Serve il consenso per inviare la richiesta.'
  return e
}

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={`${labelCls} mb-2 block text-white`}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : <span className="text-mute"> (facoltativo)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-white">
          <span className="text-brand" aria-hidden="true">
            ■{' '}
          </span>
          {error}
        </p>
      )}
    </div>
  )
}

function Contact() {
  const uid = useId()
  const [v, setV] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const utm = useRef<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const out: Record<string, string> = {}
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      const val = q.get(k)
      if (val) out[k] = val
    }
    utm.current = out
  }, [])

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((p) => ({ ...p, [k]: val }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }
  const id = (k: string) => `${uid}-${k}`
  const ariaFor = (k: keyof Values) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `${id(k)}-err` : undefined })

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (status === 'sending') return
    if (v.website) return // honeypot: un bot ha compilato il campo nascosto
    const errs = validate(v)
    setErrors(errs)
    const first = (Object.keys(errs) as (keyof Values)[])[0]
    if (first) {
      setStatus('idle')
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
      return
    }

    const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT
    if (!endpoint) {
      // Nessun endpoint configurato: apriamo l'email precompilata, senza dichiarare l'invio.
      const body = [
        `Nome e cognome: ${v.name}`,
        `Azienda: ${v.company}`,
        `Email: ${v.email}`,
        `Telefono: ${v.phone || '-'}`,
        `Di cosa ha bisogno: ${v.need}`,
        `Fiera o evento e data: ${v.event || '-'}`,
        '',
        v.message,
      ].join('\n')
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Richiesta dal sito KLYO LAB')}&body=${encodeURIComponent(body)}`
      setStatus('mailto')
      return
    }

    setStatus('sending')
    try {
      const { website: _hp, consent, ...data } = v
      void _hp
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, privacy_consent: consent, page: window.location.href, ...utm.current }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('success')
      setV(EMPTY)
    } catch {
      setStatus('error') // i dati restano nei campi
    }
  }

  return (
    <section id="contatti" aria-labelledby="contatti-title" className="scroll-mt-16 bg-ink px-6 py-24 lg:px-12 lg:py-40">
      <div className="mx-auto grid max-w-[1600px] gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 id="contatti-title" className={h2Cls}>
              Hai una fiera o un evento in arrivo?
            </h2>
            <p className="mt-5 max-w-md text-base text-mute sm:text-lg">Raccontaci cosa hai in mente. Bastano poche righe per cominciare.</p>
            <ul className="mt-10 flex flex-col border-t border-white/10">
              <li className="border-b border-white/10">
                <a href={CONTACT.phoneHref} className="flex min-h-14 items-center gap-4 text-base text-white">
                  <Phone size={20} strokeWidth={1.5} /> {CONTACT.phone}
                </a>
              </li>
              <li className="border-b border-white/10">
                <a href={`mailto:${CONTACT.email}`} className="flex min-h-14 items-center gap-4 text-base text-white">
                  <Mail size={20} strokeWidth={1.5} /> {CONTACT.email}
                </a>
              </li>
              <li className="border-b border-white/10">
                <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-start gap-4 py-4 text-base text-white">
                  <MapPin size={20} strokeWidth={1.5} className="mt-0.5 shrink-0" /> {CONTACT.address}
                </a>
              </li>
            </ul>
          </Reveal>
        </div>

        <div className="relative lg:col-span-8">
          {status === 'success' ? (
            <div role="status" className="relative flex min-h-[28rem] flex-col justify-center overflow-hidden bg-graphite p-8 lg:p-16">
              <motion.div
                aria-hidden="true"
                className="absolute -top-1/2 h-[200%] w-[2px] rotate-[33deg] bg-brand"
                initial={{ left: '-10%' }}
                animate={{ left: '110%' }}
                transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
              />
              <p className="font-display text-[clamp(1.25rem,2.6vw,2rem)] leading-[1.2]">Richiesta ricevuta. Ti ricontattiamo noi.</p>
              <button type="button" onClick={() => setStatus('idle')} className={`${btnSecondary} mt-8 self-start`}>
                Invia un&rsquo;altra richiesta
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6 sm:grid-cols-2">
              <Field id={id('name')} label="Nome e cognome" required error={errors.name}>
                <input id={id('name')} data-field="name" className={fieldCls} autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} {...ariaFor('name')} />
              </Field>
              <Field id={id('company')} label="Azienda" required error={errors.company}>
                <input id={id('company')} data-field="company" className={fieldCls} autoComplete="organization" value={v.company} onChange={(e) => set('company', e.target.value)} {...ariaFor('company')} />
              </Field>
              <Field id={id('email')} label="Email" required error={errors.email}>
                <input id={id('email')} data-field="email" type="email" className={fieldCls} autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} {...ariaFor('email')} />
              </Field>
              <Field id={id('phone')} label="Telefono" error={errors.phone}>
                <input id={id('phone')} data-field="phone" type="tel" className={fieldCls} autoComplete="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} {...ariaFor('phone')} />
              </Field>

              <fieldset className="sm:col-span-2" aria-describedby={errors.need ? id('need-err') : undefined}>
                <legend className={`${labelCls} mb-3 text-white`}>
                  Di cosa hai bisogno? <span aria-hidden="true">*</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {NEEDS.map((n, i) => (
                    <label
                      key={n}
                      className={`flex min-h-11 cursor-pointer items-center border px-4 text-base transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                        v.need === n ? 'border-white bg-white text-ink' : 'border-white/10 bg-graphite text-white hover:border-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name={id('need')}
                        value={n}
                        checked={v.need === n}
                        data-field={i === 0 ? 'need' : undefined}
                        onChange={() => set('need', n)}
                        className="sr-only"
                      />
                      {n}
                    </label>
                  ))}
                </div>
                {errors.need && (
                  <p id={id('need-err')} className="mt-2 text-sm text-white">
                    <span className="text-brand" aria-hidden="true">■ </span>
                    {errors.need}
                  </p>
                )}
              </fieldset>

              <div className="sm:col-span-2">
                <Field id={id('event')} label="Fiera o evento e data">
                  <input id={id('event')} data-field="event" className={fieldCls} value={v.event} onChange={(e) => set('event', e.target.value)} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field id={id('message')} label="Messaggio" required error={errors.message}>
                  <textarea id={id('message')} data-field="message" rows={5} className={`${fieldCls} py-3`} value={v.message} onChange={(e) => set('message', e.target.value)} {...ariaFor('message')} />
                </Field>
              </div>

              {/* Honeypot antispam: invisibile e fuori dal flusso di tastiera */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Non compilare
                  <input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} />
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base text-mute">
                  <input
                    type="checkbox"
                    data-field="consent"
                    checked={v.consent}
                    onChange={(e) => set('consent', e.target.checked)}
                    className="mt-1 size-5 shrink-0 rounded-none accent-brand"
                    {...ariaFor('consent')}
                  />
                  <span>
                    Ho letto l&rsquo;
                    <a href={CONTACT.privacy} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">
                      informativa privacy
                    </a>{' '}
                    e acconsento al trattamento dei miei dati. <span aria-hidden="true">*</span>
                  </span>
                </label>
                {errors.consent && (
                  <p id={id('consent-err')} className="mt-2 text-sm text-white">
                    <span className="text-brand" aria-hidden="true">■ </span>
                    {errors.consent}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-4 sm:col-span-2">
                <div aria-live="polite" className="text-base">
                  {Object.values(errors).some(Boolean) && <p className="text-white">Controlla i campi segnati e riprova.</p>}
                  {status === 'error' && (
                    <p role="alert" className="text-white">
                      Invio non riuscito. I tuoi dati sono ancora qui: riprova, oppure scrivici a{' '}
                      <a href={`mailto:${CONTACT.email}`} className="underline underline-offset-4">
                        {CONTACT.email}
                      </a>
                      .
                    </p>
                  )}
                  {status === 'mailto' && (
                    <p className="text-mute">
                      Abbiamo aperto la tua email con il messaggio gi&agrave; scritto. La richiesta parte quando premi Invia l&igrave;. Se non si &egrave; aperta, scrivici a{' '}
                      <a href={`mailto:${CONTACT.email}`} className="text-white underline underline-offset-4">
                        {CONTACT.email}
                      </a>
                      .
                    </p>
                  )}
                </div>
                <button type="submit" disabled={status === 'sending'} className={`${btnPrimary} self-start`}>
                  {status === 'sending' ? 'Invio in corso…' : 'Invia la richiesta'} <ArrowUpRight size={20} strokeWidth={1.5} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Footer ───────────────────────── */

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink px-6 pb-10 pt-20 lg:px-12">
      <div className="mx-auto max-w-[1600px]">
        <Image src="/brand/klyo-lab-mono-white.png" alt="KLYO LAB" width={1810} height={729} className="h-auto w-[min(100%,26rem)]" />
        <p className={`${labelCls} mt-6 text-mute`}>Events. Experiences. Emotions.</p>

        <div className="mt-16 grid gap-10 border-t border-white/10 pt-10 md:grid-cols-3">
          <div className="flex flex-col">
            <p className={`${labelCls} mb-3 text-mute`}>Contatti</p>
            <a href={CONTACT.phoneHref} className="flex min-h-11 items-center text-base text-white">{CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center text-base text-white">{CONTACT.email}</a>
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 text-base text-white">
              Instagram <ArrowUpRight size={20} strokeWidth={1.5} />
            </a>
          </div>
          <div>
            <p className={`${labelCls} mb-3 text-mute`}>Sede</p>
            <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-start text-base text-white">
              {CONTACT.address}
            </a>
          </div>
          <div>
            <p className={`${labelCls} mb-3 text-mute`}>Dati societari</p>
            <p className="text-base text-mute">KLYO LAB SRL</p>
            <p className="text-base text-mute">P. IVA 05445170284</p>
            <p className="text-base text-mute">Capitale sociale &euro; 2.500,00 i.v.</p>
          </div>
        </div>

        <p className="mt-12 max-w-2xl text-sm text-mute">
          Le immagini del sito sono illustrazioni generate con intelligenza artificiale, tranne le fotografie degli stand. Il concept 3D è un esempio di progetto.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-8 text-sm text-mute">
          <a href={CONTACT.privacy} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center underline underline-offset-4">Privacy policy</a>
          <a href={CONTACT.cookie} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center underline underline-offset-4">Cookie policy</a>
        </div>
      </div>
    </footer>
  )
}

/* ───────────────────────── Pagina ───────────────────────── */

const ORG_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'KLYO LAB',
  legalName: 'KLYO LAB SRL',
  vatID: '05445170284',
  email: CONTACT.email,
  telephone: CONTACT.phone,
  url: 'https://www.klyolab.it/',
  sameAs: [CONTACT.instagram],
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Via Santi Fabiano e Sebastiano, 4',
    postalCode: '35143',
    addressLocality: 'Padova',
    addressCountry: 'IT',
  },
}

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="absolute left-4 top-4 z-[60] -translate-y-24 bg-brand px-4 py-3 font-display text-xs uppercase tracking-wider text-white focus:translate-y-0"
      >
        Vai al contenuto
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Showcase />
        <Services />
        <About />
        <Contact />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_LD) }} />
    </>
  )
}
