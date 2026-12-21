const request = require('supertest');
const app = require('../src/app');

describe('API BiblioFac', () => {
  test('GET /health répond ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET /livres renvoie le catalogue', async () => {
    const res = await request(app).get('/livres');
    expect(res.body.length).toBe(5);
  });

  test('POST /emprunts crée un emprunt', async () => {
    const res = await request(app).post('/emprunts').send({ etudiant: 'E100', livreId: 1 });
    expect(res.statusCode).toBe(201);
    expect(res.body.dateRetour).toBeDefined();
  });

  test('un livre déjà emprunté renvoie 409', async () => {
    const res = await request(app).post('/emprunts').send({ etudiant: 'E200', livreId: 1 });
    expect(res.statusCode).toBe(409);
  });
});
