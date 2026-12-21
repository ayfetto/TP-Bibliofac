const express = require('express');
const { peutEmprunter, dateRetour } = require('./regles');

const app = express();
app.use(express.json());

const livres = [
  { id: 1, titre: 'Clean Code', auteur: 'Robert C. Martin', disponible: true },
  { id: 2, titre: 'The DevOps Handbook', auteur: 'Gene Kim', disponible: true },
  { id: 3, titre: 'Accelerate', auteur: 'Nicole Forsgren', disponible: true },
  { id: 4, titre: 'Continuous Delivery', auteur: 'Jez Humble', disponible: true },
  { id: 5, titre: 'Team Topologies', auteur: 'Matthew Skelton', disponible: true }
];

let emprunts = [];
let prochainId = 1;

app.get('/health', (req, res) =>
  res.json({ status: 'ok', version: process.env.APP_VERSION || 'dev' })
);

app.get('/livres', (req, res) => res.json(livres));

app.get('/emprunts', (req, res) => {
  const { etudiant } = req.query;
  res.json(etudiant ? emprunts.filter((e) => e.etudiant === etudiant) : emprunts);
});

app.post('/emprunts', (req, res) => {
  const { etudiant, livreId } = req.body || {};
  if (!etudiant || !livreId) {
    return res.status(400).json({ erreur: 'etudiant et livreId sont obligatoires' });
  }

  const livre = livres.find((l) => l.id === Number(livreId));
  if (!livre) return res.status(404).json({ erreur: 'livre introuvable' });
  if (!livre.disponible) return res.status(409).json({ erreur: 'livre déjà emprunté' });

  const enCours = emprunts.filter((e) => e.etudiant === etudiant).length;
  if (!peutEmprunter(enCours)) {
    return res.status(422).json({ erreur: "nombre maximal d'emprunts atteint" });
  }

  const aujourdHui = new Date().toISOString().slice(0, 10);
  const emprunt = {
    id: prochainId++,
    etudiant,
    livreId: livre.id,
    dateEmprunt: aujourdHui,
    dateRetour: dateRetour(aujourdHui)
  };

  livre.disponible = false;
  emprunts.push(emprunt);
  return res.status(201).json(emprunt);
});

app.delete('/emprunts/:id', (req, res) => {
  const emprunt = emprunts.find((e) => e.id === Number(req.params.id));
  if (!emprunt) return res.status(404).json({ erreur: 'emprunt introuvable' });

  livres.find((l) => l.id === emprunt.livreId).disponible = true;
  emprunts = emprunts.filter((e) => e.id !== emprunt.id);
  return res.status(204).end();
});

module.exports = app;
