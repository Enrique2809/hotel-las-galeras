import { NextResponse } from 'next/server'
import { ValidationError } from './validate'

export async function handle<T>(fn: () => Promise<T>): Promise<NextResponse> {
  try {
    const result = await fn()
    if (result instanceof NextResponse) return result
    return NextResponse.json(result)
  } catch (err: unknown) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    const e = err as { name?: string; code?: number }
    if (e?.name === 'CastError') {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }
    if (e?.name === 'ValidationError') {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
    }
    if (e?.code === 11000) {
      return NextResponse.json({ error: 'Registro duplicado' }, { status: 409 })
    }
    console.error('[api-error]', err)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
