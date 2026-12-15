import {
  app,
  definePlugin,
  el,
  type Element,
} from "@dddashxd/backtick-plugin-sdk"
const month = new Date()
month.setDate(1)
definePlugin(async ({ action }) => {
  if (action === "previous") month.setMonth(month.getMonth() - 1)
  if (action === "next") month.setMonth(month.getMonth() + 1)
  const [notes, events] = await Promise.all([
    app.notes(),
    app.db.collection<{ date: string; title: string }>("events").find(),
  ])
  const entries = [
    ...events.map((r) => r.data),
    ...notes.map((n) => ({
      date: n.title.match(/\d{4}-\d\d-\d\d/)?.[0] ?? n.updated.slice(0, 10),
      title: n.title,
    })),
  ]
  const prefix =
    month.getFullYear() +
    "-" +
    String(month.getMonth() + 1).padStart(2, "0") +
    "-"
  const days: Element[] = []
  for (const date of [...new Set(entries.map((e) => e.date))]
    .filter((date) => date.startsWith(prefix))
    .sort()) {
    days.push({
      tag: "article",
      children: [
        el("strong", date),
        ...[
          ...new Set(
            entries.filter((e) => e.date === date).map((e) => e.title),
          ),
        ].map((t) => el("p", t)),
      ],
    })
  }
  app.render({
    tag: "section",
    children: [
      el(
        "h2",
        month.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
      ),
      {
        tag: "main",
        children: ["previous", "refresh", "next"].map((id) =>
          el("button", id, { action: id }),
        ),
      },
      ...(days.length ? days : [el("p", "No entries this month.")]),
    ],
  })
})
