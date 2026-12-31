import express from 'express';
import { BumpResponseSchema, ItemsQuerySchema, ItemsResponseSchema } from '@lab/contracts';

const APP_PORT = 4000;
const ALLOWED_ORIGINS = ["http://localhost:5173", "http://localhost:4173", "http://localhost:3000", "http://localhost:3001"];

const app = express()

app.use(express.json());

app.use((_req, res, next) => {
  const origin = _req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  next();
});

let version = 0 // not the api version, just a version number that increments on POST /bump

// Health check endpoint
app.get('/health', (_req,res)=>{
    res.json({ status: 'ok', message: 'mock-api server is running' });
})

// GET : /items - Returns a list of items

app.get('/items', async (req, res)=>{
  const parsed = ItemsQuerySchema.safeParse(req.query);
  if(!parsed.success){
    return res.status(400).json({ error: 'Invalid query', issues: parsed.error.issues});
  }
  const { count, delay } = parsed.data;
  await new Promise((resolve) => setTimeout(resolve, delay));
  const body = ItemsResponseSchema.parse({
    items: Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: `Item ${i + 1} (v${version})`,
    })),
    version,
    generatedAt: new Date().toISOString(),
  });
  res.json(body);
})

// POST: /bump - Increments the version number
app.post('/bump', (_req,res)=> {
  const body = BumpResponseSchema.parse({version: ++version, generatedAt: new Date().toISOString()});
  res.json(body);
})


// Start the server
app.listen(APP_PORT, () => {
  console.log(`mock-api listening on http://localhost:${APP_PORT}`);
});