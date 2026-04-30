import { Types } from 'mongoose'

export class ValidationError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

export function asString(value: unknown, field: string, opts: { max?: number; min?: number; required?: boolean } = {}): string {
  const { max = 200, min = 0, required = true } = opts
  if (value === undefined || value === null || value === '') {
    if (required) throw new ValidationError(`${field} es requerido`)
    return ''
  }
  if (typeof value !== 'string') throw new ValidationError(`${field} debe ser texto`)
  const trimmed = value.trim()
  if (trimmed.length < min) throw new ValidationError(`${field} es muy corto`)
  if (trimmed.length > max) throw new ValidationError(`${field} es muy largo`)
  return trimmed
}

export function asNumber(value: unknown, field: string, opts: { min?: number; max?: number } = {}): number {
  const n = Number(value)
  if (!Number.isFinite(n)) throw new ValidationError(`${field} debe ser un número`)
  if (opts.min !== undefined && n < opts.min) throw new ValidationError(`${field} es muy pequeño`)
  if (opts.max !== undefined && n > opts.max) throw new ValidationError(`${field} es muy grande`)
  return n
}

export function asEnum<T extends string>(value: unknown, field: string, allowed: readonly T[]): T {
  const s = asString(value, field, { max: 50 })
  if (!allowed.includes(s as T)) throw new ValidationError(`${field} inválido`)
  return s as T
}

export function asObjectId(value: unknown, field: string): string {
  const s = asString(value, field, { max: 50 })
  if (!Types.ObjectId.isValid(s)) throw new ValidationError(`${field} inválido`)
  return s
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export function asEmail(value: unknown, field = 'email', required = false): string {
  if (value === undefined || value === null || value === '') {
    if (required) throw new ValidationError(`${field} es requerido`)
    return ''
  }
  const s = asString(value, field, { max: 200 })
  if (!EMAIL_RE.test(s)) throw new ValidationError(`${field} inválido`)
  return s.toLowerCase()
}

const PHONE_RE = /^[+\d\s\-()]{7,30}$/
export function asPhone(value: unknown, field = 'contacto'): string {
  const s = asString(value, field, { max: 30 })
  if (!PHONE_RE.test(s)) throw new ValidationError(`${field} inválido`)
  return s
}

const DOC_RE = /^[A-Za-z0-9\-]{3,30}$/
export function asDocumento(value: unknown, field = 'documento_identidad'): string {
  const s = asString(value, field, { max: 30 })
  if (!DOC_RE.test(s)) throw new ValidationError(`${field} inválido`)
  return s
}

export function asFutureDate(value: unknown, field: string): Date {
  const s = asString(value, field, { max: 50 })
  const d = new Date(s)
  if (isNaN(d.getTime())) throw new ValidationError(`${field} inválido`)
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  if (d < hoy) throw new ValidationError(`${field} no puede ser una fecha pasada`)
  return d
}
