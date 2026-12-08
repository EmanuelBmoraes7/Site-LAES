import type { Evento } from "../data/types";

/** Gera e baixa um .ics (Google Agenda, Outlook, iPhone) para o evento. */
export function downloadICS(ev: Evento) {
  if (!ev.data) return;
  const [y, m, d] = ev.data.split("-");
  const [hh, mm] = (ev.horario || "09:00").split(":");
  const pad = (n: number) => String(n).padStart(2, "0");
  const end = new Date(+y, +m - 1, +d, +hh + 2, +mm);
  const clean = (s?: string) => String(s ?? "").replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LAES//Site//PT-BR", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${ev.id}@laes`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART;TZID=America/Araguaina:${y}${m}${d}T${hh}${mm}00`,
    `DTEND;TZID=America/Araguaina:${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`,
    `SUMMARY:${clean(ev.titulo)}`,
    `LOCATION:${clean(ev.local)}`,
    `DESCRIPTION:${clean(ev.descricao)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `laes-${ev.id}.ics` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
