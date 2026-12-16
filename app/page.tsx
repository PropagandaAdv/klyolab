'use client'

import Image from 'next/image'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowRight, ArrowUpRight, Mail, MapPin, Menu, MoveHorizontal, Phone, Plus, X } from 'lucide-react'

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

type Project = {
  id: string
  n: string
  title: string
  caption: string
  photo: string
  line: string
  alt: string
}

const PROJECTS: Project[] = [
  {
    id: 'stand-c',
    n: '01',
    title: 'Stand C',
    caption: 'HostMilano 2025 · Milano Rho Fiera',
    photo: '/projects/stand-c.webp',
    line: '/projects/stand-c-line.webp',
    alt: 'Stand fieristico con copertura in listelli di legno, soffitto a vetrata retroilluminata, banco dorato e pavimento in marmo nero',
  },
  {
    id: 'stand-b',
    n: '02',
    title: 'Stand B',
    caption: 'HostMilano 2025 · Milano Rho Fiera',
    photo: '/projects/stand-b.webp',
    line: '/projects/stand-b-line.webp',
    alt: 'Stand fieristico con volume bianco imbottito sospeso su struttura truss, banchi espositivi blu e linea di luce a terra',
  },
]

const SERVICES = [
  { title: 'Event management', text: 'Eventi aziendali, convention, meeting, eventi sportivi e culturali.' },
  { title: 'Brand experience', text: 'Attivazioni di marca, lanci di prodotto, marketing esperienziale.' },
  { title: 'Event production', text: 'Allestimenti, audio e luci, supporto tecnico, hostess e modelli.' },
  { title: 'Branding & communication', text: 'Brand identity, grafica, strategie e materiali di comunicazione.' },
  { title: 'Digital & social', text: 'Siti web, contenuti digitali, strategie social.' },
]

const STEPS = [
  { n: '01', title: 'Concept', text: 'Ascoltiamo obiettivi e brand, poi diamo forma all’idea.' },
  { n: '02', title: 'Progettazione', text: 'Trasformiamo l’idea in disegni, materiali e luci.' },
  { n: '03', title: 'Allestimento', text: 'Montiamo lo spazio e lo consegniamo pronto per la fiera.' },
]

const NEEDS = ['Stand fieristico', 'Evento aziendale', 'Brand experience', 'Comunicazione', 'Altro'] as const

/* ───────────────────────── Stili condivisi ───────────────────────── */

const labelCls = 'font-display text-[11px] uppercase tracking-wider sm:text-xs'
const h2Cls = 'font-display text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.15] break-normal hyphens-none'
const btnPrimary =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-none bg-brand px-6 font-display text-xs uppercase tracking-wider text-ink transition-colors hover:bg-white disabled:opacity-60'
const btnSecondary =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-none border border-white/10 px-6 font-display text-xs uppercase tracking-wider text-white transition-colors hover:border-white'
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

function Hero() {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 16, mass: 0.8 })
  const sy = useSpring(my, { stiffness: 50, damping: 16, mass: 0.8 })
  const x = useTransform(sx, (v) => v * -22)
  const y = useTransform(sy, (v) => v * -8)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const dim = useTransform(scrollYProgress, [0, 0.9], [0, 0.75])

  // Touch: oscillazione lenta (circa ±6° su ±14°, 18 s). Mouse: segue il cursore.
  useEffect(() => {
    if (reduce) return
    if (!window.matchMedia('(pointer: coarse)').matches) return
    const a = animate(mx, [-0.43, 0.43, -0.43], { duration: 18, ease: 'easeInOut', repeat: Infinity })
    return () => a.stop()
  }, [reduce, mx])

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2)
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2)
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={onMove}
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink pt-20 lg:block lg:pt-0"
    >
      {/* Stand: sopra su mobile, a destra e oltre il margine su desktop */}
      <div className="relative h-[34svh] min-h-[210px] w-full overflow-hidden lg:absolute lg:right-[-7%] lg:top-0 lg:h-full lg:w-[72%]">
        <motion.div style={{ x, y, scale }} className="absolute inset-0 touch-pan-y">
          <div className="absolute inset-0">
            <Image
              src="/projects/stand-c.webp"
              alt="Stand fieristico con copertura in listelli di legno, soffitto a vetrata retroilluminata e banco dorato"
              fill
              priority
              sizes="(min-width: 1024px) 72vw, 100vw"
              className="object-cover object-[50%_40%]"
            />
            {/* Apertura: la linea a 57° trasforma il disegno in realtà, una sola volta */}
            <div aria-hidden="true" className="absolute inset-0 animate-sweep-mask bg-ink motion-reduce:hidden">
              <Image
                src="/projects/stand-c-line.webp"
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 72vw, 100vw"
                className="object-cover object-[50%_40%] opacity-80"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute -top-1/2 h-[200%] w-[2px] -translate-x-1/2 rotate-[33deg] animate-sweep-line bg-brand motion-reduce:hidden"
            />
          </div>
        </motion.div>
        <motion.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
        {/* Zona calma per il testo */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent lg:hidden" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-ink to-transparent lg:block" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden h-1/4 bg-gradient-to-b from-ink to-transparent lg:block" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/5 bg-gradient-to-t from-ink to-transparent lg:block" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-end px-6 pb-10 pt-6 lg:absolute lg:bottom-[9svh] lg:left-12 lg:max-w-[40rem] lg:flex-none lg:p-0">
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

const TAN57 = Math.tan((57 * Math.PI) / 180)

function Compare({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(62)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const dragging = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const setFromPointer = (clientX: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    setFromPointer(e.clientX)
  }
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromPointer(e.clientX)
  }
  const onUp = () => {
    dragging.current = false
  }
  const onKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 10 : 4
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setPos((p) => Math.max(0, p - step))
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setPos((p) => Math.min(100, p + step))
    else if (e.key === 'Home') setPos(0)
    else if (e.key === 'End') setPos(100)
    else return
    e.preventDefault()
  }

  const { w, h } = size
  const cx = (pos / 100) * w
  const dx = h / 2 / TAN57
  const xt = cx + dx // la linea sale verso destra: 57° sull'orizzontale
  const xb = cx - dx

  return (
    <div
      ref={ref}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className="relative aspect-[6/5] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-ink"
    >
      <Image src={project.line} alt="" fill sizes="(min-width: 1024px) 70vw, 100vw" className="pointer-events-none object-cover opacity-85" draggable={false} />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ clipPath: w ? `polygon(${xt}px 0, ${w}px 0, ${w}px ${h}px, ${xb}px ${h}px)` : undefined }}
      >
        <Image src={project.photo} alt={project.alt} fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" draggable={false} />
      </div>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <line x1={xb} y1={h} x2={xt} y2={0} className="stroke-brand" strokeWidth={2} />
      </svg>
      <span className={`${labelCls} pointer-events-none absolute left-0 top-0 bg-ink px-3 py-2 text-white`}>Disegno</span>
      <span className={`${labelCls} pointer-events-none absolute right-0 top-0 bg-ink px-3 py-2 text-white`}>Realizzato</span>
      <button
        type="button"
        role="slider"
        aria-label={`Confronto tra disegno e realizzato, ${project.title}`}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`Linea al ${Math.round(pos)} per cento`}
        onKeyDown={onKey}
        style={{ left: cx, top: h / 2 }}
        className="absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-none bg-ink text-white"
      >
        <MoveHorizontal size={24} strokeWidth={1.5} />
      </button>
    </div>
  )
}

function Showcase() {
  const [idx, setIdx] = useState(0)
  const p = PROJECTS[idx]
  return (
    <section id="progetti" aria-labelledby="progetti-title" className="scroll-mt-16 bg-ink px-6 py-24 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1600px]">
        <Reveal className="max-w-2xl">
          <h2 id="progetti-title" className={h2Cls}>
            Dal disegno al padiglione.
          </h2>
          <p className="mt-5 text-base text-mute sm:text-lg">Trascina la linea: da una parte il progetto, dall&rsquo;altra lo stand finito.</p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-9">
            <Compare key={p.id} project={p} />
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p className="font-display text-base">{p.title}</p>
              <p className={`${labelCls} text-mute`}>{p.caption}</p>
            </div>
          </div>
          <div className="lg:col-span-3">
            <p className={`${labelCls} mb-4 text-mute`}>Progetti</p>
            <div role="group" aria-label="Scegli il progetto" className="flex gap-3 lg:flex-col lg:gap-0">
              {PROJECTS.map((pr, i) => (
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
  return (
    <section id="servizi" aria-labelledby="servizi-title" className="scroll-mt-16 border-t border-white/10 bg-ink px-6 py-24 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1600px]">
        <Reveal className="max-w-3xl">
          <h2 id="servizi-title" className={h2Cls}>
            Tutto quello che serve per esserci.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-graphite">
              <Image
                src="/projects/stand-b.webp"
                alt="Banchi espositivi blu con linea di luce a terra sotto un volume bianco sospeso"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover object-[55%_70%]"
              />
            </div>
            <p className={`${labelCls} mt-6 text-mute`}>Servizio guida</p>
            <h3 className="mt-2 font-display text-2xl leading-[1.2]">Exhibition design</h3>
            <p className="mt-3 max-w-md text-base text-mute sm:text-lg">
              Progettazione, realizzazione e allestimento di stand e spazi espositivi, in Italia e all&rsquo;estero.
            </p>
          </Reveal>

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

        <ol className="mt-14 grid gap-10 border-t border-ink/10 pt-10 md:grid-cols-3 lg:mt-20">
          {STEPS.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 0.08}>
                <p className={`${labelCls} text-graphite`}>{s.n}</p>
                <h3 className="mt-3 font-display text-xl">{s.title}.</h3>
                <p className="mt-3 max-w-xs text-base text-graphite">{s.text}</p>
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

        <div className="mt-12 flex flex-wrap gap-x-8 text-sm text-mute">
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
        className="absolute left-4 top-4 z-[60] -translate-y-24 bg-brand px-4 py-3 font-display text-xs uppercase tracking-wider text-ink focus:translate-y-0"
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
