// api/auth.js — Vercel Serverless Function
// Vérifie login/password contre la liste stockée en variable d'environnement

export default function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée' });

  const { login, password } = req.body;
  if (!login || !password) return res.status(400).json({ error: 'Identifiants manquants' });

  // La liste des comptes est stockée dans la variable d'env PRESCRIPTEURS
  // Format JSON : [{"login":"rpps_ou_email","password":"xxx","nom":"Martin","prenom":"Jean","rpps":"10003456789","specialite":"Gastro","adresse":"12 rue X","ville":"Toulouse"}]
  let comptes = [];
  try {
    comptes = JSON.parse(process.env.PRESCRIPTEURS || '[]');
  } catch {
    return res.status(500).json({ error: 'Configuration serveur invalide' });
  }

  const compte = comptes.find(c => c.login === login.trim() && c.password === password);
  if (!compte) return res.status(401).json({ error: 'Identifiants incorrects' });

  // Renvoyer les infos prescripteur (sans le mot de passe)
  const { password: _, ...profil } = compte;
  return res.status(200).json({ ok: true, profil });
}
