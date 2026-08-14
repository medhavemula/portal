import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      service: 'PORTAL API',
      database: 'CONNECTED (PostgreSQL)',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({
      status: 'error',
      service: 'PORTAL API',
      database: 'DISCONNECTED',
      error: err?.message || 'Database unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

// Auth 1: Register User
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const user = await prisma.user.create({
      data: { name: name || email.split('@')[0], email, password },
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      token: 'portal_session_token_' + user.id,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Database error: ' + (err?.message || 'Failed to register user') });
  }
});

// Auth 2: Login User
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      token: 'portal_session_token_' + user.id,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Database error: ' + (err?.message || 'Failed to login user') });
  }
});

// GET all countries
app.get('/api/countries', async (req: Request, res: Response) => {
  try {
    const countries = await prisma.country.findMany({
      include: { destinations: { orderBy: { order: 'asc' } } },
      orderBy: { name: 'asc' },
    });
    res.json(countries);
  } catch (error: any) {
    res.status(500).json({ error: 'Database error: ' + (error?.message || 'Failed to fetch countries') });
  }
});

// GET single country by slug
app.get('/api/countries/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug);
    const country = await prisma.country.findUnique({
      where: { slug },
      include: { destinations: { orderBy: { order: 'asc' } } },
    });

    if (!country) {
      return res.status(404).json({ error: 'Country not found' });
    }

    res.json(country);
  } catch (error: any) {
    res.status(500).json({ error: 'Database error: ' + (error?.message || 'Failed to fetch country') });
  }
});

// GET all destinations
app.get('/api/destinations', async (req: Request, res: Response) => {
  try {
    const countrySlug = req.query.countrySlug ? String(req.query.countrySlug) : undefined;
    const where = countrySlug ? { country: { slug: countrySlug } } : {};
    const destinations = await prisma.destination.findMany({
      where,
      include: { country: true },
      orderBy: { order: 'asc' },
    });
    res.json(destinations);
  } catch (error: any) {
    res.status(500).json({ error: 'Database error: ' + (error?.message || 'Failed to fetch destinations') });
  }
});

// GET latest saved journey route from PostgreSQL
app.get('/api/journeys/latest', async (req: Request, res: Response) => {
  try {
    const dbJourney = await prisma.journey.findFirst({
      orderBy: { createdAt: 'desc' },
      include: {
        journeyDestinations: {
          include: { destination: { include: { country: true } } },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!dbJourney) {
      return res.status(404).json({ error: 'No saved journeys found in database' });
    }

    res.json(dbJourney);
  } catch (error: any) {
    res.status(500).json({ error: 'Database error: ' + (error?.message || 'Failed to fetch latest journey') });
  }
});

// GET all saved journeys from PostgreSQL
app.get('/api/journeys', async (req: Request, res: Response) => {
  try {
    const dbJourneys = await prisma.journey.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        journeyDestinations: {
          include: { destination: { include: { country: true } } },
          orderBy: { order: 'asc' },
        },
      },
    });
    res.json(dbJourneys);
  } catch (error: any) {
    res.status(500).json({ error: 'Database error: ' + (error?.message || 'Failed to fetch journeys') });
  }
});

// POST save journey route directly to PostgreSQL via Prisma
app.post('/api/journeys', async (req: Request, res: Response) => {
  try {
    const { destinationIds, destinations, title, userId } = req.body;

    const rawIds = Array.isArray(destinationIds)
      ? destinationIds
      : Array.isArray(destinations)
      ? destinations.map((d: any) => d.id || d.slug)
      : [];

    if (rawIds.length === 0) {
      return res.status(400).json({ error: 'destinationIds must be a non-empty array' });
    }

    // Resolve raw IDs/slugs to actual PostgreSQL Destination IDs
    const allDbDestinations = await prisma.destination.findMany();
    const resolvedDestinationIds: string[] = [];

    for (const rawId of rawIds) {
      const match = allDbDestinations.find(
        (d) => d.id === rawId || d.slug === rawId || d.slug === String(rawId).replace(/^dest-/, '')
      );
      if (match) {
        resolvedDestinationIds.push(match.id);
      }
    }

    const idsToCreate = resolvedDestinationIds.length > 0 ? resolvedDestinationIds : rawIds;

    const journey = await prisma.journey.create({
      data: {
        title: title || 'My Portal Journey',
        userId: userId || undefined,
        journeyDestinations: {
          create: idsToCreate.map((id: string, index: number) => ({
            destinationId: id,
            order: index + 1,
          })),
        },
      },
      include: {
        journeyDestinations: {
          include: { destination: { include: { country: true } } },
          orderBy: { order: 'asc' },
        },
      },
    });

    return res.status(201).json(journey);
  } catch (error: any) {
    res.status(500).json({ error: 'Database Error: ' + (error?.message || 'Failed to save journey to PostgreSQL') });
  }
});

// Serve compiled static React app if client/dist exists (for single Render web service deployments)
const clientDistPath = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req: Request, res: Response) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    }
  });
}

app.listen(PORT, () => {
  console.log(`PORTAL Express API running on http://localhost:${PORT}`);
});
