// A daily reminder as a calendar file. The time is "floating" (no time zone),
// so the phone's calendar keeps it at the same local time every day.
// Nothing about the person is stored; the date and time arrive in the link.

const SITE = "https://daily-giving.vercel.app";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const start = params.get("start") ?? "";
  const time = params.get("time") ?? "";
  if (!/^\d{8}$/.test(start) || !/^([01]\d|2[0-3])[0-5]\d$/.test(time)) {
    return new Response("Bad reminder link", { status: 400 });
  }

  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Daily giving//Reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@daily-giving.vercel.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}T${time}00`,
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Give today",
    `DESCRIPTION:Keep your giving streak going. ${SITE}`,
    `URL:${SITE}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Give today",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="daily-giving-reminder.ics"',
      "Cache-Control": "no-store",
    },
  });
}
