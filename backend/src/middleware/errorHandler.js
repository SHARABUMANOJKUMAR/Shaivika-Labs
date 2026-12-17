export function errorHandler(err, _req, res, _next) {
  console.error('[Backend Error]', err);

  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Uploaded file exceeds the 15 MB size limit.' });
  }

  const status = err?.status || err?.statusCode || 500;
  res.status(status).json({
    error: err?.message || 'An unexpected server error occurred.',
  });
}
