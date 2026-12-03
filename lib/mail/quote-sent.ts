import nodemailer from "nodemailer"

export const transporter = nodemailer.createTransport({
     host: process.env.SMTP_HOST,
     port: Number(process.env.SMTP_PORT),
     secure: true,
     auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
     },
})

export interface QuoteSentEmailInput {
     issuerName: string // "Gaël Tournier"
     issuerEmail: string // reply-to shown in the footer
     clientName: string
     quoteNumber: string // "D-2026-015"
     quoteTitle: string
     totalCents: number
     validUntil: string | Date
     signUrl: string
     isReminder?: boolean // true when you click "Relancer"
}

// Site palette
const C = {
     text: "#050c0d",
     bg: "#f7fbfc",
     surface: "#ffffff",
     primary: "#4da3b6",
     secondary: "#daa4bf",
     accent: "#c58672",
     muted: "#3d4a4d",
}
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

// Client names, titles... come from user input: never put them in HTML unescaped.
const esc = (s: string) =>
     s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

const money = (cents: number) =>
     new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100)

const date = (d: string | Date) =>
     new Intl.DateTimeFormat("fr-FR", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "Europe/Paris",
     }).format(new Date(d))

export function quoteSentEmail(input: QuoteSentEmailInput) {
     const { issuerName, issuerEmail, clientName, quoteNumber, quoteTitle, totalCents, validUntil, signUrl } = input
     const total = money(totalCents)
     const until = date(validUntil)

     const subject = input.isReminder
          ? `Rappel : votre devis ${quoteNumber} attend votre signature`
          : `Votre devis ${quoteNumber} de ${issuerName}`

     const intro = input.isReminder
          ? `Petit rappel : le devis ci-dessous attend toujours votre réponse.`
          : `${esc(issuerName)} vous a envoyé un devis. Vous pouvez le consulter et le signer en ligne, en quelques secondes.`

     const row = (label: string, value: string, last = false) => `
    <tr>
      <td style="padding:12px 16px;${last ? "" : `border-bottom:2px solid ${C.text};`}font-size:14px;color:${C.muted};">${label}</td>
      <td align="right" style="padding:12px 16px;${last ? "" : `border-bottom:2px solid ${C.text};`}font-size:15px;font-weight:700;color:${C.text};">${value}</td>
    </tr>`

     const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};font-family:${FONT};color:${C.text};">
  <!-- Preview text shown in the inbox -->
  <div style="display:none;max-height:0;overflow:hidden;">Devis ${esc(quoteNumber)} · ${total} · à signer avant le ${until}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

          <!-- Header -->
          <tr>
            <td style="padding:0 0 16px 0;">
              <span style="display:inline-block;background:${C.secondary};border:2px solid ${C.text};padding:6px 12px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:${C.text};">
                ${input.isReminder ? "Rappel · " : ""}Devis à signer
              </span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:${C.surface};border:2px solid ${C.text};box-shadow:6px 6px 0 ${C.text};padding:32px 28px;">
              <h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.3;font-weight:800;color:${C.text};">
                Bonjour ${esc(clientName)},
              </h1>
              <p style="margin:0 0 24px 0;font-size:16px;line-height:1.6;color:${C.text};">${intro}</p>

              <!-- Summary -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid ${C.text};background:${C.bg};margin:0 0 28px 0;">
                ${row("Devis", esc(quoteNumber))}
                ${row("Objet", esc(quoteTitle))}
                ${row("Montant TTC", total)}
                ${row("Valable jusqu’au", until, true)}
              </table>

              <!-- Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;">
                <tr>
                  <td style="background:${C.primary};border:2px solid ${C.text};box-shadow:4px 4px 0 ${C.text};">
                    <a href="${esc(signUrl)}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:800;color:${C.text};text-decoration:none;">
                      Consulter et signer le devis &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 6px 0;font-size:13px;line-height:1.5;color:${C.muted};">
                Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :
              </p>
              <p style="margin:0;font-size:13px;line-height:1.5;word-break:break-all;">
                <a href="${esc(signUrl)}" style="color:${C.text};text-decoration:underline;">${esc(signUrl)}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 4px 0 4px;font-size:13px;line-height:1.6;color:${C.muted};">
              Ce lien est personnel : ne le transférez pas.<br>
              Une question sur ce devis ? Répondez à cet e-mail ou écrivez à
              <a href="mailto:${esc(issuerEmail)}" style="color:${C.text};">${esc(issuerEmail)}</a>.<br>
              <strong style="color:${C.text};">${esc(issuerName)}</strong>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

     // Plain-text version: some clients show it, and it helps avoid spam filters.
     const text = [
          `Bonjour ${clientName},`,
          "",
          input.isReminder
               ? "Petit rappel : le devis ci-dessous attend toujours votre réponse."
               : `${issuerName} vous a envoyé un devis. Vous pouvez le consulter et le signer en ligne.`,
          "",
          `Devis : ${quoteNumber}`,
          `Objet : ${quoteTitle}`,
          `Montant TTC : ${total}`,
          `Valable jusqu’au : ${until}`,
          "",
          `Consulter et signer le devis : ${signUrl}`,
          "",
          "Ce lien est personnel : ne le transférez pas.",
          `Une question ? Répondez à cet e-mail ou écrivez à ${issuerEmail}.`,
          issuerName,
     ].join("\n")

     return { subject, html, text }
}
