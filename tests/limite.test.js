const request = require('supertest');
const app = require('../src/app');
const { peutEmprunter } = require('../src/regles');

describe('Limite de trois emprunts par étudiant', () => {
  test('autorise un étudiant qui possède déjà deux emprunts', () => {
    expect(peutEmprunter(2)).toBe(true);
  });

  test('refuse un étudiant qui possède déjà trois emprunts', () => {
    // Ce test échoue avec le défaut volontaire de l'énoncé.
    expect(peutEmprunter(3)).toBe(false);
  });

  test('l’API refuse le quatrième emprunt du même étudiant avec HTTP 422', async () => {
    const etudiant = `LIMITE-${Date.now()}`;
    for (const livreId of [1, 2, 3]) {
      const response = await request(app)
        .post('/emprunts')
        .send({ etudiant, livreId });
      expect(response.statusCode).toBe(201);
    }

    const fourthLoan = await request(app)
      .post('/emprunts')
      .send({ etudiant, livreId: 4 });

    expect(fourthLoan.statusCode).toBe(422);
  });
});
