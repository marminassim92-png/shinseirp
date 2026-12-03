export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Méthode non autorisée");

  const data = { ...req.body };
  const type = data.type === "staff" ? "staff" : "whitelist";
  delete data.type;

  const url = type === "staff" ? process.env.WEBHOOK_STAFF : process.env.WEBHOOK_WHITELIST;
  if (!url) return res.status(500).send("Webhook non configuré");

  if (type === "whitelist" && Number(data["Âge"]) < 14) {
    return res.status(400).send("Âge minimum : 14 ans");
  }

  let texte = "";
  for (const [label, valeur] of Object.entries(data)) {
    texte += `**${label}**\n${String(valeur).trim() || "—"}\n\n`;
  }

  const morceaux = [];
  for (let i = 0; i < texte.length; i += 3900) morceaux.push(texte.slice(i, i + 3900));

  const titre = type === "staff" ? "Candidature staff" : "Candidature whitelist";

  for (let i = 0; i < morceaux.length; i++) {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [{
          title: i === 0 ? titre : `${titre} (suite ${i + 1})`,
          description: morceaux[i],
          color: type === "staff" ? 0x5865f2 : 0xe67e22,
        }],
      }),
    });
    if (!r.ok) return res.status(502).send("Erreur Discord");
  }

  res.status(200).send("OK");
}
