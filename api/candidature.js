export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Méthode non autorisée");

  const { title, text } = req.body || {};
  if (!title || !text) return res.status(400).send("Données manquantes");

  const isWhitelist = /whitelist/i.test(title);
  const url = isWhitelist ? process.env.WEBHOOK_WHITELIST : process.env.WEBHOOK_STAFF;
  if (!url) return res.status(500).send("Webhook non configuré");

  const age = String(text).match(/\*\*Âge\*\*\s*:\s*(\d+)/);
  if (age && Number(age[1]) < 14) return res.status(400).send("Âge minimum : 14 ans");

  const morceaux = [];
  for (let i = 0; i < text.length; i += 3900) morceaux.push(text.slice(i, i + 3900));

  for (let i = 0; i < morceaux.length; i++) {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Candidatures Shinsei RP",
        allowed_mentions: { parse: [] },
        embeds: [{
          title: i === 0 ? String(title).slice(0, 250) : `${String(title).slice(0, 230)} (suite ${i + 1})`,
          description: morceaux[i],
          color: 0xb983ff,
        }],
      }),
    });
    if (!r.ok) return res.status(502).send("Erreur Discord");
  }

  res.status(200).send("OK");
}
