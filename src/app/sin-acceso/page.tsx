'use client'
import { useRouter } from 'next/navigation'

export default function SinAcceso() {
  const router = useRouter()
  return (
    <div className="flex flex-col items-center justify-center h-80 text-center">
      <p className="text-5xl mb-4">🔒</p>
      <h1 className="text-xl font-bold text-[#0d1f2d] mb-2">Acceso restringido</h1>
      <p className="text-gray-500 text-sm mb-6">No tienes permisos para ver esta sección.</p>
      <button onClick={() => router.push('/')}
        className="bg-[#0d1f2d] text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-[#c9a84c] transition-colors">
        Volver al Dashboard
      </button>
    </div>
  )
}
