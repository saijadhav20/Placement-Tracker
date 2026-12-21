import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';

const router = Router();
const FIELDS = ['company', 'role', 'status', 'nextDate', 'notes'];

// Copy only known fields, so clients cannot set _id, createdAt, etc.
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notFound = (res) => res.status(404).json({ error: 'Application not found' });

router.param('id', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ error: 'Invalid id' }));

router.get('/', async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (typeof status === 'string' && status) filter.status = status;
  if (typeof q === 'string' && q.trim()) filter.company = new RegExp(escapeRegex(q.trim()), 'i');
  res.json(await Application.find(filter).sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Application.create(pick(req.body)));
});

router.patch('/:id', async (req, res) => {
  const doc = await Application.findById(req.params.id);
  if (!doc) return notFound(res);
  doc.set(pick(req.body));
  res.json(await doc.save());
});

router.delete('/:id', async (req, res) => {
  const doc = await Application.findByIdAndDelete(req.params.id);
  if (!doc) return notFound(res);
  res.status(204).end();
});

export default router;
