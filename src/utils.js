export function formatDate(date) {
  return new Intl.DateTimeFormat("zh-TW", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function nextDate(date) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

export function readDay(search, count) {
  const raw = new URLSearchParams(search).get("day");
  const value = /^\d+$/.test(raw || "") ? Number(raw) : 1;
  return value >= 1 && value <= count ? value : 1;
}

export function mapURL(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function directionsURL(from, to) {
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&travelmode=transit`;
}

export function makeCalendar(days) {
  const escape = (value) =>
    value
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  const compact = (date) => date.replaceAll("-", "");
  // RFC 5545: fold long lines at 75 UTF-8 octets without splitting characters.
  const fold = (line) => {
    const lines = [];
    let part = "";
    let bytes = 0;
    for (const char of line) {
      const size = new TextEncoder().encode(char).length;
      if (bytes + size > 75) {
        lines.push(part);
        part = " ";
        bytes = 1;
      }
      part += char;
      bytes += size;
    }
    lines.push(part);
    return lines.join("\r\n");
  };
  const events = days.flatMap((day, i) => [
    "BEGIN:VEVENT",
    `UID:kansai-2027-day-${i + 1}@kansai-trip.local`,
    "DTSTAMP:20261215T000000Z",
    `DTSTART;VALUE=DATE:${compact(day.date)}`,
    `DTEND;VALUE=DATE:${compact(nextDate(day.date))}`,
    `SUMMARY:${escape(`京都大阪 Day ${i + 1}｜${day.title}`)}`,
    `LOCATION:${escape(day.region)}`,
    `DESCRIPTION:${escape(`已提供資訊與行程提案（行程為日本時間，航班採各機場當地時間；非預約憑證）\n${day.events.map((event) => `${event.time} ${event.title}：${event.text}`).join("\n")}`)}`,
    "STATUS:TENTATIVE",
    "END:VEVENT",
  ]);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Kansai Trip//2027//ZH-TW",
      "CALSCALE:GREGORIAN",
      ...events,
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}
