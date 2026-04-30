'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState, useRef } from 'react'

const amenidades = [
  { icon: '🏊', titulo: 'Piscina', desc: 'Piscina de gran tamaño rodeada de jardín tropical' },
  { icon: '🍽️', titulo: 'Restaurante Las Ballenas', desc: 'Cocina local con productos frescos del mar Caribeño' },
  { icon: '🍹', titulo: 'Sport Bar', desc: 'Bar lounge con mesa de billar, abierto de 10am a 10pm' },
  { icon: '🌴', titulo: 'A 5 min de la playa', desc: 'Ubicados en el centro de Las Galeras, cerca de todo' },
  { icon: '🎵', titulo: 'Cigarro Café', desc: 'Discoteca y club nocturno para el entretenimiento' },
]

const galeriaExterior = [
  { src: '/images/exterior/hotel-piscina.jpeg', alt: 'Hotel y piscina' },
  { src: '/images/exterior/piscina-aerea.jpeg', alt: 'Vista aérea de la piscina' },
  { src: '/images/exterior/tumbonas.jpeg', alt: 'Área de piscina' },
  { src: '/images/exterior/restaurante.jpeg', alt: 'Restaurante y jardines' },
  { src: '/images/exterior/jardin.jpeg', alt: 'Jardines tropicales' },
  { src: '/images/exterior/hotel-piscina-2.jpeg', alt: 'Hotel Da Grand' },
]

const habitaciones = [
  {
    tipo: 'doble',
    titulo: 'Apartamento Doble',
    subtitulo: '2 habitaciones · Sala · Cocina · Balcón',
    desc: 'Espacioso apartamento con dos habitaciones totalmente equipadas, sala de estar, cocina completa y balcón privado con vista a la piscina.',
    features: ['2 Habitaciones', 'Balcón + vista piscina', 'Cocina equipada', 'Sala de estar'],
    heroImg: '/images/doble/habitacion-1.jpeg',
    galeria: [
      '/images/doble/habitacion-2.jpeg',
      '/images/doble/habitacion-3.jpeg',
      '/images/doble/sala.jpeg',
      '/images/doble/balcon.jpeg',
      '/images/doble/cocina.jpeg',
    ],
  },
  {
    tipo: 'suite',
    titulo: 'Master Suite con Jacuzzi',
    subtitulo: 'Suite de lujo · Jacuzzi · Sala VIP · Cocina',
    desc: 'Nuestra suite más exclusiva. Techo de catedral, jacuzzi privado, amplia sala de estar, cocina gourmet y decoración caribeña de lujo.',
    features: ['Jacuzzi privado', 'Techo catedral', 'Sala VIP', 'Cocina gourmet'],
    heroImg: '/images/suite/habitacion-1.jpeg',
    galeria: [
      '/images/suite/habitacion-2.jpeg',
      '/images/suite/habitacion-3.jpeg',
      '/images/suite/sala.jpeg',
      '/images/suite/jacuzzi.jpeg',
      '/images/suite/cocina.jpeg',
    ],
  },
]

function RoomCard({ hab, precios }: { hab: typeof habitaciones[0]; precios: Record<string, number> }) {
  const [foto, setFoto] = useState(0)
  const allFotos = [hab.heroImg, ...hab.galeria]

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-stone-100 hover:shadow-lg transition-shadow duration-300">
      {/* Gallery */}
      <div className="relative h-72 overflow-hidden group">
        <Image
          src={allFotos[foto]}
          alt={hab.titulo}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        {/* Thumbnail strip */}
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 px-4">
          {allFotos.map((src, i) => (
            <button
              key={i}
              onClick={() => setFoto(i)}
              className={`w-12 h-8 rounded-lg overflow-hidden border-2 transition-all ${
                i === foto ? 'border-white scale-110 shadow-md' : 'border-white/40 opacity-70 hover:opacity-100'
              }`}
            >
              <Image src={src} alt="" width={48} height={32} className="object-cover w-full h-full" />
            </button>
          ))}
        </div>
        {/* Price badge */}
        {precios[hab.tipo] && (
          <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow">
            <span className="text-[#0d1f2d] font-bold text-lg">${precios[hab.tipo]}</span>
            <span className="text-gray-400 text-xs">/noche</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-6">
        <div className="mb-3">
          <h3 className="text-xl font-bold text-[#0d1f2d]">{hab.titulo}</h3>
          <p className="text-[#c9a84c] text-xs font-semibold uppercase tracking-wide mt-0.5">{hab.subtitulo}</p>
        </div>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{hab.desc}</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {hab.features.map((f) => (
            <span key={f} className="bg-stone-50 border border-stone-200 text-stone-600 text-xs px-3 py-1 rounded-full font-medium">
              ✓ {f}
            </span>
          ))}
        </div>
        <Link
          href={`/reservar?tipo=${hab.tipo}`}
          className="block text-center bg-[#0d1f2d] text-white py-3 rounded-2xl font-semibold hover:bg-[#c9a84c] transition-colors duration-200"
        >
          Reservar ahora
        </Link>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const [precios, setPrecios] = useState<Record<string, number>>({})
  const galRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/reservas/publica')
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return
        const mapa: Record<string, number> = {}
        data.forEach((h: { tipo: string; precio_por_noche: number }) => {
          if (!mapa[h.tipo]) mapa[h.tipo] = h.precio_por_noche
        })
        setPrecios(mapa)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-[#fdf9f4]">

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image src="/images/logo.jpeg" alt="Da Grand Aparta Hotel Las Galeras" width={140} height={56}
              className="h-12 md:h-14 w-auto" priority />
          </Link>
          <div className="flex items-center gap-3">
            <a href="#habitaciones" className="text-sm text-gray-500 hover:text-[#0d1f2d] transition-colors hidden sm:block">
              Habitaciones
            </a>
            <a href="#instalaciones" className="text-sm text-gray-500 hover:text-[#0d1f2d] transition-colors hidden sm:block">
              Instalaciones
            </a>
            <a href="#galeria" className="text-sm text-gray-500 hover:text-[#0d1f2d] transition-colors hidden sm:block">
              Galería
            </a>
            <Link href="/reservar"
              className="bg-[#0d1f2d] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#c9a84c] transition-colors">
              Reservar
            </Link>
            <Link href="/login"
              className="text-gray-400 hover:text-gray-600 text-xs border border-stone-200 px-3 py-2 rounded-lg transition-colors hidden sm:block">
              Personal
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative h-[85vh] min-h-[560px] overflow-hidden">
        <Image
          src="/images/exterior/hotel-hero.jpeg"
          alt="Da Grand Aparta Hotel"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/60" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/30 rounded-full px-4 py-1.5 mb-6">
            <span className="text-xs">📍</span>
            <span className="text-white text-xs font-medium tracking-wide">Las Galeras, Samaná · República Dominicana</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-4 drop-shadow-lg">
            Da Grand<br />
            <span className="text-[#f0c96e]">Aparta Hotel</span>
          </h1>
          <p className="text-white/90 text-base md:text-xl leading-relaxed mb-8 max-w-xl drop-shadow">
            Hotel 4 estrellas en el corazón de Las Galeras. Piscina, restaurante y a solo 5 minutos del Caribe.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/reservar"
              className="bg-[#c9a84c] text-[#0d1f2d] px-8 py-4 rounded-2xl text-base font-bold hover:bg-[#f0c96e] transition-colors text-center shadow-xl">
              Ver habitaciones y reservar
            </Link>
            <a href="#galeria"
              className="bg-white/15 backdrop-blur-sm border border-white/40 text-white px-8 py-4 rounded-2xl text-base font-medium hover:bg-white/25 transition-colors text-center">
              Ver galería
            </a>
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-10">
            {[
              { num: '4★', label: 'Estrellas' },
              { num: '22', label: 'Apartamentos' },
              { num: '5min', label: 'De la playa' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-bold text-[#f0c96e]">{s.num}</p>
                <p className="text-white/70 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DONDE TE VAS A QUEDAR ── */}
      <section id="habitaciones" className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-semibold mb-2">Alojamiento</p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0d1f2d]">¿Dónde te vas a quedar?</h2>
            <p className="text-gray-500 mt-3 max-w-lg mx-auto leading-relaxed">
              Cada habitación es un apartamento completo. Elige la que mejor se adapte a lo que buscas.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {habitaciones.map((hab) => (
              <RoomCard key={hab.tipo} hab={hab} precios={precios} />
            ))}
          </div>
        </div>
      </section>

      {/* ── GALERÍA ── */}
      <section id="galeria" className="py-16 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-10">
            <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-semibold mb-2">El hotel</p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0d1f2d]">Un paraíso en Samaná</h2>
          </div>

          {/* Mosaic grid */}
          <div ref={galRef} className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {galeriaExterior.map((img, i) => {
              const isHero = i === 0
              const isLast = i === galeriaExterior.length - 1
              return (
              <div
                key={img.src}
                className={`relative overflow-hidden rounded-2xl group ${
                  isHero
                    ? 'col-span-2 md:col-span-2 row-span-2 h-72 md:h-full min-h-64'
                    : isLast
                    ? 'col-span-2 md:col-span-1 h-56 md:h-52'
                    : 'h-44 md:h-52'
                }`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
              </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── AMENIDADES ── */}
      <section id="instalaciones" className="scroll-mt-20 py-16 md:py-20 bg-[#0d1f2d]">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-10">
            <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-semibold mb-2">Instalaciones</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white">Todo lo que necesitas</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {amenidades.map((a) => (
              <div key={a.titulo} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors">
                <span className="text-3xl block mb-3">{a.icon}</span>
                <h3 className="text-white font-semibold text-sm mb-1">{a.titulo}</h3>
                <p className="text-gray-400 text-xs leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <div className="relative overflow-hidden rounded-3xl">
            <Image
              src="/images/exterior/hotel-piscina-2.jpeg"
              alt="Reserva tu estadía"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 896px"
            />
            <div className="absolute inset-0 bg-[#0d1f2d]/75" />
            <div className="relative text-center py-16 md:py-20 px-6">
              <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-semibold mb-3">Reservas</p>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">¿Listo para tu escapada?</h2>
              <p className="text-white/70 mb-8 max-w-md mx-auto">
                Reserva directamente con nosotros. Sin intermediarios, sin cargos ocultos.
              </p>
              <Link href="/reservar"
                className="inline-block bg-[#c9a84c] text-[#0d1f2d] px-10 py-4 rounded-2xl text-base font-bold hover:bg-[#f0c96e] transition-colors shadow-lg">
                Hacer una reserva
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#0d1f2d] border-t border-white/10 py-8">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl p-2">
              <Image src="/images/logo.jpeg" alt="Da Grand Aparta Hotel Las Galeras" width={120} height={48}
                className="h-10 w-auto" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Da Grand Aparta Hotel</p>
              <p className="text-gray-400 text-xs">Las Galeras, Samaná · República Dominicana</p>
            </div>
          </div>
          <p className="text-gray-500 text-xs">© {new Date().getFullYear()} Da Grand Aparta Hotel. Todos los derechos reservados.</p>
        </div>
      </footer>

    </div>
  )
}
