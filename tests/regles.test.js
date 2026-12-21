const { dateRetour, penalite } = require('../src/regles');

describe('Règles de gestion', () => {
  test("la date de retour est 14 jours après l'emprunt", () => {
    expect(dateRetour('2027-01-01')).toBe('2027-01-15');
  });

  test('pas de pénalité sans retard', () => {
    expect(penalite(0)).toBe(0);
  });
});
