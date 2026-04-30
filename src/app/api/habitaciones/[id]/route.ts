import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Habitacion from '@/models/Habitacion'
import { handle } from '@/lib/api-handler'
import { requireAdmin } from '@/lib/auth-guard'
import { asEnum, asNumber, asObjectId, ValidationError } from '@/lib/validate'

const TIPOS = ['doble', 'suite'] as const

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin()
    await connectDB()
    const { id } = await params
    const validId = asObjectId(id, 'id')
    const body = await req.json().catch(() => ({}))

    const allowed: Record<string, unknown> = {}
    if (body.precio_por_noche !== undefined) {
      allowed.precio_por_noche = asNumber(body.precio_por_noche, 'precio_por_noche', { min: 0, max: 100000 })
    }
    if (body.esta_disponible !== undefined) allowed.esta_disponible = Boolean(body.esta_disponible)
    if (body.tipo !== undefined) allowed.tipo = asEnum(body.tipo, 'tipo', TIPOS)

    const habitacion = await Habitacion.findByIdAndUpdate(validId, allowed, { new: true })
    if (!habitacion) throw new ValidationError('No encontrado', 404)
    return habitacion
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin()
    await connectDB()
    const { id } = await params
    const validId = asObjectId(id, 'id')
    await Habitacion.findByIdAndDelete(validId)
    return { ok: true }
  })
}
