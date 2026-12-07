// "Lägg till i kalendern" for iPhone/Outlook: a single-event .ics file.
// iOS Safari opens text/calendar straight into the Calendar add sheet.
// Times are UTC: 13:30 to 17:00 Stockholm time (CET, UTC+1 in January).

const ICS = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//steelbay.io//claras-dop//SV',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  'BEGIN:VEVENT',
  'UID:claras-dop-2027-01-23@steelbay.io',
  'DTSTAMP:20261207T000000Z',
  'DTSTART:20270123T123000Z',
  'DTEND:20270123T160000Z',
  'SUMMARY:Dop för Clara!',
  'LOCATION:Gustav Adolfskyrkan',
  'DESCRIPTION:Dop i Gustav Adolfskyrkan kl 13:30. Efter dopet fika på Villagatan 17.\\nKarta: https://maps.app.goo.gl/PgVfV6zjWJWPpJb7A\\nhttps://www.steelbay.io/claras-dop',
  'URL:https://www.steelbay.io/claras-dop',
  'BEGIN:VALARM',
  'TRIGGER:-P1D',
  'ACTION:DISPLAY',
  'DESCRIPTION:Imorgon är det Claras dop!',
  'END:VALARM',
  'END:VEVENT',
  'END:VCALENDAR',
  '',
].join('\r\n');

export function GET() {
  return new Response(ICS, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'inline; filename="claras-dop.ics"',
    },
  });
}
