export default function handler(_req, res) {
  const now = Math.floor(Date.now() / 1000);
  res.status(200).json({
    object: 'list',
    data: [
      { id: 'techgeek-reasoning', object: 'model', created: now, owned_by: 'techgeekstudio' },
      { id: 'techgeek-fast', object: 'model', created: now, owned_by: 'techgeekstudio' }
    ]
  });
}
