// Needs a running MongoDB. Uses its own database, which is dropped afterwards.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';

const URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/placement_tracker_test';
const api = '/api/applications';

before(() => mongoose.connect(URI, { serverSelectionTimeoutMS: 5000 }));
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('create, filter, search, update, delete', async () => {
  const { body } = await request(app).post(api).send({ company: ' Acme (India) ', role: 'SDE Intern' }).expect(201);
  assert.equal(body.company, 'Acme (India)');
  assert.equal(body.status, 'Applied');
  assert.equal((await request(app).get(`${api}?q=(india`).expect(200)).body.length, 1);
  await request(app).patch(`${api}/${body._id}`).send({ status: 'Interview', nextDate: '2027-01-15' }).expect(200);
  assert.equal((await request(app).get(`${api}?status=Interview`)).body.length, 1);
  assert.equal((await request(app).get(`${api}?status=Offer`)).body.length, 0);
  await request(app).delete(`${api}/${body._id}`).expect(204);
  await request(app).delete(`${api}/${body._id}`).expect(404);
});

test('rejects bad input', async () => {
  await request(app).post(api).send({}).expect(400);
  await request(app).post(api).send({ company: '   ', role: 'x' }).expect(400);
  await request(app).post(api).send({ company: 'A', role: 'B', status: 'Nope' }).expect(400);
  const res = await request(app).post(api).send({ company: 'A', role: 'B', nextDate: 'abc' }).expect(400);
  assert.equal(res.body.error, 'Invalid nextDate');
  await request(app).post(api).set('Content-Type', 'application/json').send('{bad').expect(400);
  await request(app).patch(`${api}/123`).send({}).expect(400);
  await request(app).get('/api/unknown').expect(404);
});
