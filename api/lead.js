// Vercel serverless function: emails each form lead.
// Set in Vercel > Project > Settings > Environment Variables:
//   RESEND_API_KEY  - free key from resend.com
//   LEAD_EMAIL      - where leads go (comma-separate for multiple)
//   FROM_EMAIL      - optional, e.g. "Leads <leads@yourdomain.com>" (domain verified in Resend)

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  if (b.company) return res.status(200).json({ ok: true }); // honeypot: bots fill this
  if (!b.name || !b.phone || !b.address) return res.status(400).json({ error: "Missing fields" });

  const esc = (s) => String(s || "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
  const urgent = /leak/i.test(b.damage || "");
  const subject = `${urgent ? "🚨 URGENT LEAK - " : ""}New hail lead: ${b.name} - ${b.address}`;
  const html = `
    <h2>${urgent ? "🚨 ACTIVE LEAK - call now" : "New inspection request"}</h2>
    <p><b>Name:</b> ${esc(b.name)}<br>
    <b>Phone:</b> <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a><br>
    <b>Address:</b> ${esc(b.address)}<br>
    <b>Claim filed:</b> ${esc(b.claim)}<br>
    <b>Damage:</b> ${esc(b.damage) || "not specified"}<br>
    <b>Source:</b> ${esc(b.source)}<br>
    <b>Time:</b> ${new Date().toLocaleString("en-US", { timeZone: "America/Chicago" })}</p>`;

  if (!process.env.RESEND_API_KEY || !process.env.LEAD_EMAIL) {
    console.log("LEAD (email not configured):", JSON.stringify(b));
    return res.status(200).json({ ok: true, note: "logged only" });
  }

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.FROM_EMAIL || "Hail Leads <onboarding@resend.dev>",
        to: process.env.LEAD_EMAIL.split(",").map((s) => s.trim()),
        subject,
        html,
      }),
    });
    if (!r.ok) throw new Error(await r.text());
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Lead email failed:", err, JSON.stringify(b));
    return res.status(200).json({ ok: true, note: "logged; email failed" });
  }
}
