import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Huesped from '@/models/Huesped'
import { handle } from '@/lib/api-handler'
import { requireSession } from '@/lib/auth-guard'
import { asString, asEmail, asPhone, asDocumento } from '@/lib/validate'

export async function GET() {
  return handle(async () => {
    await requireSession()
    await connectDB()
    return Huesped.find().sort({ nombre: 1 })
  })
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireSession()
    await connectDB()
    const body = await req.json().catch(() => ({}))

    const nombre = asString(body.nombre, 'nombre', { min: 2, max: 100 })
    const documento_identidad = asDocumento(body.documento_identidad)
    const contacto = asPhone(body.contacto)
    const email = asEmail(body.email, 'email', false)

    // Idempotent: if guest with that document already exists, return it.
    const existing = await Huesped.findOne({ documento_identidad })
    if (existing) {
      return Response.json(existing, { status: 200 })
    }

    const huesped = await Huesped.create({
      nombre,
      documento_identidad,
      contacto,
      ...(email && { email }),
    })
    return Response.json(huesped, { status: 201 })
  })
}
