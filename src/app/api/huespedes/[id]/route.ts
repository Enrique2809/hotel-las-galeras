import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Huesped from '@/models/Huesped'
import { handle } from '@/lib/api-handler'
import { requireSession, requireAdmin } from '@/lib/auth-guard'
import { asString, asEmail, asPhone, asObjectId, ValidationError } from '@/lib/validate'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireSession()
    await connectDB()
    const { id } = await params
    const validId = asObjectId(id, 'id')
    const body = await req.json().catch(() => ({}))

    const allowed: Record<string, unknown> = {}
    if (body.nombre !== undefined) allowed.nombre = asString(body.nombre, 'nombre', { min: 2, max: 100 })
    if (body.contacto !== undefined) allowed.contacto = asPhone(body.contacto)
    if (body.email !== undefined) allowed.email = asEmail(body.email, 'email', false)

    const huesped = await Huesped.findByIdAndUpdate(validId, allowed, { new: true })
    if (!huesped) throw new ValidationError('No encontrado', 404)
    return huesped
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin()
    await connectDB()
    const { id } = await params
    const validId = asObjectId(id, 'id')
    await Huesped.findByIdAndDelete(validId)
    return { ok: true }
  })
}
