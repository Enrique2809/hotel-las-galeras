'use client'
import { useState, useEffect } from 'react'
import { DayPicker, type DateRange } from 'react-day-picker'
import 'react-day-picker/src/style.css'

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const DIAS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa']

interface Props {
  habitacionId: string
  value: { from: string; to: string }
  onChange: (dates: { from: string; to: string }) => void
}

export default function DateRangePicker({ habitacionId, value, onChange }: Props) {
  const [booked, setBooked] = useState<{ from: Date; to: Date }[]>([])
  const [range, setRange] = useState<DateRange | undefined>()

  useEffect(() => {
    if (!habitacionId) return setBooked([])
    fetch(`/api/disponibilidad?habitacion_id=${habitacionId}`)
      .then((r) => r.json())
      .then((data: { from: string; to: string }[]) => {
        setBooked(
          data.map((r) => ({
            from: new Date(r.from + 'T12:00:00'),
            to: new Date(r.to + 'T12:00:00'),
          }))
        )
      })
      .catch(() => {})
  }, [habitacionId])

  useEffect(() => {
    if (value.from) {
      setRange({
        from: new Date(value.from + 'T12:00:00'),
        to: value.to ? new Date(value.to + 'T12:00:00') : undefined,
      })
    } else {
      setRange(undefined)
    }
  }, [value.from, value.to])

  const handleSelect = (r: DateRange | undefined) => {
    setRange(r)
    onChange({
      from: r?.from ? r.from.toISOString().split('T')[0] : '',
      to: r?.to ? r.to.toISOString().split('T')[0] : '',
    })
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <div className="rdp-hotel">
      <DayPicker
        mode="range"
        selected={range}
        onSelect={handleSelect}
        disabled={[{ before: today }, ...booked]}
        modifiers={{ booked }}
        modifiersClassNames={{ booked: 'day-booked' }}
        showOutsideDays={false}
        formatters={{
          formatCaption: (month) =>
            `${MESES[month.getMonth()]} ${month.getFullYear()}`,
          formatWeekdayName: (weekday) => DIAS[weekday.getDay()],
        }}
      />
    </div>
  )
}
