import type { NextApiRequest, NextApiResponse } from 'next';

const BACKEND_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://backend:3001";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const url = `${BACKEND_URL}/api/person/${id}`;

  if (req.method === 'GET') {
    const backendRes = await fetch(url);
    const data = await backendRes.json();
    res.status(backendRes.status).json(data);
  } else if (req.method === 'PUT') {
    const backendRes = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    const data = await backendRes.json();
    res.status(backendRes.status).json(data);
  } else if (req.method === 'DELETE') {
    const backendRes = await fetch(url, { method: 'DELETE' });
    const data = await backendRes.json();
    res.status(backendRes.status).json(data);
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
