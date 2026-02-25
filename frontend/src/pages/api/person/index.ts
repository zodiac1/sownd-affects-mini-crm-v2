import type { NextApiRequest, NextApiResponse } from 'next';

const BACKEND_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://backend:3001";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Build backend URL with query params if present
  let url = `${BACKEND_URL}/api/person`;
  if (req.method === 'GET' && Object.keys(req.query).length > 0) {
    const params = new URLSearchParams();
    if (typeof req.query.q === 'string') params.append('q', req.query.q);
    if (typeof req.query.sort === 'string') params.append('sort', req.query.sort);
    if (typeof req.query.page === 'string') params.append('page', req.query.page);
    if (typeof req.query.pageSize === 'string') params.append('pageSize', req.query.pageSize);
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  if (req.method === 'GET') {
    const backendRes = await fetch(url);
    const data = await backendRes.json();
    res.status(backendRes.status).json(data);
  } else if (req.method === 'POST') {
    const backendRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    const data = await backendRes.json();
    res.status(backendRes.status).json(data);
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
