import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Reserva from '@/models/Reserva'
import Habitacion from '@/models/Habitacion'
import { handle } from '@/lib/api-handler'
import { requireSession } from '@/lib/auth-guard'
import { asEnum, asObjectId, asString, asNumber, ValidationError } from '@/lib/validate'

const ESTADOS = ['pendiente', 'activa', 'completada', 'cancelada'] as const

async function recomputarDisponibilidad(habitacionId: unknown) {
  const ahora = new Date()
  const ocupada = await Reserva.findOne({
    habitacion: habitacionId,
    estado: { $in: ['pendiente', 'activa'] },
    fecha_salida: { $gte: ahora },
  })
  await Habitacion.findByIdAndUpdate(habitacionId, { esta_disponible: !ocupada })
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireSession()
    await connectDB()
    const { id } = await params
    const validId = asObjectId(id, 'id')
    const reserva = await Reserva.findById(validId).populate('huesped').populate('habitacion')
    if (!reserva) throw new ValidationError('No encontrado', 404)
    return reserva
  })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireSession()
    const esAdmin = user.rol === 'admin'

    await connectDB()
    const { id } = await params
    const validId = asObjectId(id, 'id')
    const body = await req.json().catch(() => ({}))

    if (!esAdmin && body.estado !== undefined) {
      throw new ValidationError('Sin permisos para cambiar el estado', 403)
    }

    const reserva = await Reserva.findById(validId).populate('habitacion')
    if (!reserva) throw new ValidationError('No encontrado', 404)

    const update: Record<string, unknown> = {}
    if (body.consumos_extra !== undefined) {
      const extras = Array.isArray(body.consumos_extra) ? body.consumos_extra : []
      if (extras.length > 50) throw new ValidationError('Demasiados consumos')
      update.consumos_extra = extras.map((c: unknown) => {
        const item = (c ?? {}) as Record<string, unknown>
        return {
          descripcion: asString(item.descripcion, 'descripcion', { max: 200, min: 1 }),
          precio: asNumber(item.precio, 'precio', { min: 0, max: 100000 }),
        }
      })
    }

    let estadoCambio: string | null = null
    if (esAdmin && body.estado !== undefined) {
      const nuevoEstado = asEnum(body.estado, 'estado', ESTADOS)
      update.estado = nuevoEstado
      estadoCambio = nuevoEstado

      if (nuevoEstado === 'completada') {
        const habitacion = reserva.habitacion as any
        const noches = Math.ceil(
          (new Date(reserva.fecha_salida).getTime() - new Date(reserva.fecha_ingreso).getTime()) /
            (1000 * 60 * 60 * 24)
        )
        const subtotalHab = noches * habitacion.precio_por_noche
        const consumos =
          (update.consumos_extra as Array<{ precio: number }> | undefined) ??
          (reserva.consumos_extra as Array<{ precio: number }>)
        const subtotalExtras = consumos.reduce((acc, c) => acc + c.precio, 0)
        update.total = subtotalHab + subtotalExtras
        update.fecha_checkout = new Date()
      }
    }

    const actualizada = await Reserva.findByIdAndUpdate(validId, update, { new: true })
      .populate('huesped')
      .populate('habitacion')

    if (estadoCambio === 'completada' || estadoCambio === 'cancelada') {
      await recomputarDisponibilidad((reserva.habitacion as any)._id)
    }

    return actualizada
  })
}
