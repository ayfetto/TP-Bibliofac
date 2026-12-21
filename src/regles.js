// Règles de gestion des emprunts de la bibliothèque
const MAX_EMPRUNTS = 3;          // un étudiant peut avoir au plus 3 livres en même temps
const DUREE_EMPRUNT_JOURS = 14;  // durée d'un emprunt
const PENALITE_PAR_JOUR = 2;     // pénalité de retard en dirhams par jour

function peutEmprunter(nbEmpruntsEnCours) {
  // Défaut volontaire de l'énoncé : à corriger à l'étape 6.
  return nbEmpruntsEnCours <= MAX_EMPRUNTS;
}

function dateRetour(dateEmprunt) {
  const d = new Date(dateEmprunt);
  d.setDate(d.getDate() + DUREE_EMPRUNT_JOURS);
  return d.toISOString().slice(0, 10);
}

function penalite(joursDeRetard) {
  if (joursDeRetard <= 0) return 0;
  return joursDeRetard * PENALITE_PAR_JOUR;
}

module.exports = {
  MAX_EMPRUNTS,
  DUREE_EMPRUNT_JOURS,
  peutEmprunter,
  dateRetour,
  penalite
};
