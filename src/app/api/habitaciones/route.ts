import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Habitacion from '@/models/Habitacion'
import { handle } from '@/lib/api-handler'
import { requireSession, requireAdmin } from '@/lib/auth-guard'
import { asEnum, asNumber } from '@/lib/validate'

const TIPOS = ['doble', 'suite'] as const

export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireSession()
    await connectDB()
    const { searchParams } = new URL(req.url)
    const tipo = searchParams.get('tipo')
    const disponible = searchParams.get('disponible')

    const filtro: Record<string, unknown> = {}
    if (tipo && (TIPOS as readonly string[]).includes(tipo)) filtro.tipo = tipo
    if (disponible === 'true' || disponible === 'false') filtro.esta_disponible = disponible === 'true'

    return Habitacion.find(filtro).sort({ numero: 1 })
  })
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin()
    await connectDB()
    const body = await req.json().catch(() => ({}))

    const numero = asNumber(body.numero, 'numero', { min: 1, max: 9999 })
    const tipo = asEnum(body.tipo, 'tipo', TIPOS)
    const precio_por_noche = asNumber(body.precio_por_noche, 'precio_por_noche', { min: 0, max: 100000 })

    const habitacion = await Habitacion.create({ numero, tipo, precio_por_noche })
    return Response.json(habitacion, { status: 201 })
  })
}
