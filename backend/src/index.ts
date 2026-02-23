import express from 'express';
import { Request, Response } from 'express';
import personRouter from './routes/person';

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());


// Sample endpoint
app.get('/api/hello', (req: Request, res: Response) => {
  res.json({ message: 'Hello from Node.js API backend!' });
});


// Use /api/person route
app.use('/api/person', personRouter);

app.listen(port, () => {
  console.log(`API backend listening on port ${port}`);
});
