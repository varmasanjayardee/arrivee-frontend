import type { EmailBrandType, EmailTemplateInput } from "@/lib/types";
import { fillText } from "../../_components/message";
import { isColor } from "../../branding/_components/brand";

const FALLBACK_COLOR = "#0E2346";
const FONT = "font-family:Arial,'Helvetica Neue',sans-serif;";
const GAP = "&nbsp;&nbsp;";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (letter) => ESCAPES[letter]);

const getLink = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="color:#1d2b45;text-decoration:none;">${escapeHtml(label)}</a>`;

// The same layout as render_email in keyed-backend (arrivee/serializers.py),
// which writes the real email. Change one, change the other.
export function getEmailHtml(
  email: EmailTemplateInput,
  brand: EmailBrandType,
  values: Record<string, string>,
) {
  const fill = (value: string) => escapeHtml(fillText(value, values));
  const accent = isColor(brand.accent) ? brand.accent : FALLBACK_COLOR;
  const buttonColor = isColor(brand.button) ? brand.button : FALLBACK_COLOR;
  const label = [brand.portal, email.section]
    .filter((value) => value.trim())
    .map(escapeHtml)
    .join(`${GAP}/${GAP}`);

  const paragraphs = email.body
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph) => {
      const text = fill(paragraph.trim())
        .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
        .replace(/\n/g, "<br>");
      return `<p style="margin:0 0 16px;${FONT}font-size:15px;line-height:26px;color:#2d3748;">${text}</p>`;
    })
    .join("");

  const rows = email.rows
    .filter((row) => row.trim())
    .map((row, index) => {
      const [name, ...value] = row.split("|");
      const line = index > 0 ? "border-top:1px solid #e3e7ec;" : "";
      return `<tr><td style="padding:20px 22px;${line}${FONT}font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#5b6675;">${fill(name.trim())}</td><td align="right" style="padding:20px 22px;${line}${FONT}font-size:17px;font-weight:700;color:#1d2b45;word-break:break-word;">${fill(value.join("|").trim())}</td></tr>`;
    })
    .join("");
  const summary =
    rows &&
    `<table border="0" cellpadding="0" cellspacing="0" width="100%" role="presentation" bgcolor="#f4f6f8" style="border:1px solid #e3e7ec;background:#f4f6f8;margin:0 0 32px;">${rows}</table>`;

  const button =
    email.button.trim() &&
    `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 40px;"><tr><td bgcolor="${buttonColor}"><a href="#" style="display:inline-block;padding:18px 56px;${FONT}font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;white-space:nowrap;">${fill(email.button)}${GAP}&rarr;</a></td></tr></table>`;

  const contact =
    [
      brand.phone &&
        getLink(`tel:${brand.phone.replace(/\s/g, "")}`, brand.phone),
      brand.website &&
        getLink(brand.website, brand.website.replace(/^https?:\/\/|\/$/g, "")),
    ]
      .filter(Boolean)
      .join(`${GAP}<span style="color:#b6bdc7;">|</span>${GAP}`) ||
    "Reply to this email";
  const signoff = [email.signoff, email.team, values.campus]
    .filter(Boolean)
    .map(escapeHtml)
    .join("<br>");
  const year = `<br>${escapeHtml(values["academic year"])}`;

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${fill(email.subject)}</title>
<style>body{margin:0;padding:0;background:#eef0f4}@media only screen and (max-width:640px){.wrap{width:100% !important}.px{padding-left:24px !important;padding-right:24px !important}.h1{font-size:28px !important}}</style></head>
<body style="margin:0;padding:0;background:#eef0f4;">
<table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" bgcolor="#eef0f4"><tr><td align="center" style="padding:32px 8px;">
<table class="wrap" width="640" border="0" cellpadding="0" cellspacing="0" role="presentation" bgcolor="#ffffff" style="width:640px;max-width:100%;background:#ffffff;border:1px solid #e1e4e9;border-collapse:collapse;text-align:left;">
<tr><td bgcolor="${accent}" height="4" style="height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>
<tr><td class="px" style="padding:28px 40px;border-bottom:1px solid #eef0f3;"><table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation"><tr>
<td valign="middle"><span style="${FONT}font-size:18px;font-weight:700;color:#1d2b45;">${escapeHtml(values.school)}</span></td>
<td align="right" valign="middle" style="${FONT}font-size:11px;line-height:18px;letter-spacing:1.5px;color:#6b7685;">ADMISSIONS${year}</td></tr></table></td></tr>
<tr><td class="px" style="padding:40px 40px 0;">
${label ? `<p style="margin:0 0 14px;${FONT}font-size:11px;line-height:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${accent};">${label}</p>` : ""}
<h1 class="h1" style="margin:0;padding:0 0 26px;border-bottom:1px solid #eef0f3;${FONT}font-size:34px;line-height:1.15;font-weight:700;color:#1d2b45;">${fill(email.title)}</h1>
<p style="margin:26px 0 16px;${FONT}font-size:15px;line-height:26px;color:#2d3748;">Dear ${escapeHtml(values["parent name"])},</p>
${paragraphs}
${signoff ? `<p style="margin:24px 0 24px;${FONT}font-size:14.5px;line-height:25px;color:#2d3748;">${signoff}</p>` : ""}
${summary}${button}
</td></tr>
<tr><td class="px" bgcolor="#f7f8fa" style="padding:28px 40px 30px;border-top:1px solid #eef0f3;">
<p style="margin:0 0 12px;${FONT}font-size:11px;font-weight:700;letter-spacing:1.5px;color:#5b6675;">NEED ASSISTANCE?</p>
<p style="margin:0 0 18px;${FONT}font-size:15px;line-height:22px;color:#1d2b45;">${contact}</p>
<p style="margin:0;${FONT}font-size:11px;font-weight:700;letter-spacing:1.5px;color:#8a94a3;">${escapeHtml((brand.tagline || values.school).toUpperCase())}</p>
</td></tr></table></td></tr></table></body></html>`;
}
