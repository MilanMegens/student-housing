import path from 'node:path'
import { fileURLToPath } from 'node:url'

const map = path.dirname(fileURLToPath(import.meta.url))

const veilig = (tekst) =>
  String(tekst).replace(/[&<>"']/g, (t) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[t])

export function reviewVerzoekMail({ voornaam, token }) {
  const siteUrl = process.env.SITE_URL
  const begroeting = voornaam ? `Hoe bevalt je kamer, ${veilig(voornaam)}?` : 'Hoe bevalt je kamer?'

  const sterren = [1, 2, 3, 4, 5]
    .map(
      (n) =>
        `<a href="${siteUrl}/review/${token}?sterren=${n}" title="${n} ${n === 1 ? 'ster' : 'sterren'}" style="text-decoration:none;font-size:40px;line-height:1;color:#F2B53A;padding:0 4px;">&#9734;</a>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#F3F6FA;padding:32px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:16px;border:1px solid #E1E8F0;">
  <tr><td style="padding:28px 40px 22px;border-bottom:3px solid #FF8500;">
    <img src="cid:logo" width="178" alt="Student Housing BV" style="display:block;">
  </td></tr>
  <tr><td style="padding:36px 40px 8px;font-family:Arial,sans-serif;">
    <div style="font-size:11px;font-weight:bold;letter-spacing:1.6px;color:#06336C;text-transform:uppercase;">Jouw mening</div>
    <div style="font-size:26px;font-weight:bold;color:#03285A;line-height:1.25;margin:8px 0 14px;">${begroeting}</div>
    <div style="font-size:16px;color:#65758B;line-height:1.6;">Je woont bij Student Housing BV. We horen graag hoe dat bevalt, zodat we kunnen zien wat goed gaat en wat beter kan. Het invullen duurt maar twee minuten.</div>
  </td></tr>
  <tr><td style="padding:20px 40px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EAF1F9;border-radius:12px;"><tr><td align="center" style="padding:26px 20px 22px;font-family:Arial,sans-serif;">
      <div style="font-size:15px;font-weight:bold;color:#03285A;margin-bottom:6px;">Hoeveel sterren geef je je woning?</div>
      <div>${sterren}</div>
    </td></tr></table>
  </td></tr>
  <tr><td style="padding:16px 40px 36px;font-family:Arial,sans-serif;font-size:16px;color:#65758B;line-height:1.6;">
    Klik op een ster. Je komt dan op een pagina waar je kort kunt invullen wat je positief en wat je negatief vindt.<br><br>
    Bedankt!<br><b style="color:#03285A;">Team Student Housing BV</b>
  </td></tr>
</table>
</td></tr></table>
</body></html>`

  const tekst = `${voornaam ? `Hoi ${voornaam},` : 'Hoi,'}

We horen graag hoe je woning bij Student Housing BV bevalt.
Geef je review via deze link: ${siteUrl}/review/${token}

Bedankt!
Team Student Housing BV`

  return {
    onderwerp: 'Hoe bevalt je kamer?',
    html,
    tekst,
    bijlagen: [{ filename: 'logo.png', path: path.join(map, 'logo.png'), cid: 'logo' }],
  }
}
