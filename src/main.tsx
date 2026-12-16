import { mount } from "@backticknotes/plugin-sdk"
import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import { app } from "@backticknotes/plugin-sdk"
import { Button, Card } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const startOfMonth = (date = new Date()) => {
  const month = new Date(date)
  month.setDate(1)
  return month
}

const Calendar = () => {
  const [cursor, setCursor] = useState(() => startOfMonth())
  const [days, setDays] = useState<{ date: string; titles: string[] }[]>([])
  const [error, setError] = useState("")
  const load = async (month: Date) => {
    const [notes, events, settings] = await Promise.all([
      app.notes(),
      app.db.collection<{ date: string; title: string }>("events").find(),
      app.settings
        .read<{ fallback?: boolean }>("instance")
        .catch(() => ({ fallback: false })),
    ])
    const entries = [
      ...events.map((row) => row.data),
      ...notes.flatMap((note) => {
        const dated = note.title.match(/\d{4}-\d\d-\d\d/)?.[0]
        if (dated) return [{ date: dated, title: note.title }]
        if (settings.fallback)
          return [{ date: note.updated.slice(0, 10), title: note.title }]
        return []
      }),
    ]
    const prefix =
      month.getFullYear() +
      "-" +
      String(month.getMonth() + 1).padStart(2, "0") +
      "-"
    setDays(
      [...new Set(entries.map((entry) => entry.date))]
        .filter((date) => date.startsWith(prefix))
        .sort()
        .map((date) => ({
          date,
          titles: [
            ...new Set(
              entries
                .filter((entry) => entry.date === date)
                .map((entry) => entry.title),
            ),
          ],
        })),
    )
    setError("")
  }
  useEffect(() => {
    load(cursor).catch((reason: Error) => setError(reason.message))
  }, [cursor])
  const shift = (delta: number) =>
    setCursor((current) => {
      const next = new Date(current)
      next.setMonth(next.getMonth() + delta)
      return next
    })
  return (
    <div style={{ display: "grid", gap: 12, padding: 16 }}>
      <h2>
        {cursor.toLocaleDateString(undefined, {
          month: "long",
          year: "numeric",
        })}
      </h2>
      <div style={{ display: "flex", gap: 8 }}>
        <Button variant="outline" type="button" onClick={() => shift(-1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          type="button"
          onClick={() =>
            load(cursor).catch((reason: Error) => setError(reason.message))
          }
        >
          Refresh
        </Button>
        <Button variant="outline" type="button" onClick={() => shift(1)}>
          Next
        </Button>
      </div>
      {error ? <p role="alert">{error}</p> : null}
      {days.length ? (
        days.map((day) => (
          <Card key={day.date} style={{ display: "grid", gap: 6 }}>
            <strong>{day.date}</strong>
            {day.titles.map((title) => (
              <p key={title}>{title}</p>
            ))}
          </Card>
        ))
      ) : (
        <p>No entries this month.</p>
      )}
    </div>
  )
}

mount((element) => {
  const root = createRoot(element)
  root.render(<Calendar />)
  return root
})
