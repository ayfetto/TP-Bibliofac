
const request = require('supertest');
const app = require('../src/app');
const { penalite } = require('../src/regles');

describe('Additional coverage tests', () => {

  test('GET /emprunts filters loans by student', async () => {
    const response = await request(app)
      .get('/emprunts')
      .query({ etudiant: 'COVERAGE-STUDENT' });

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('POST /emprunts rejects missing required fields', async () => {
    const response = await request(app)
      .post('/emprunts')
      .send({});

    expect(response.statusCode).toBe(400);
  });

  test('DELETE /emprunts/:id returns 404 for unknown loan', async () => {
    const response = await request(app)
      .delete('/emprunts/999999');

    expect(response.statusCode).toBe(404);
  });

  test('DELETE /emprunts/:id successfully deletes a loan', async () => {
    const loan = await request(app)
      .post('/emprunts')
      .send({
        etudiant: 'COVERAGE-DELETE',
        livreId: 1
      });

    expect(loan.statusCode).toBe(201);

    const response = await request(app)
      .delete(`/emprunts/${loan.body.id}`);

    expect(response.statusCode).toBe(204);
  });

  test('calculates late return penalty', () => {
    expect(penalite(5)).toBe(10);
  });

});
