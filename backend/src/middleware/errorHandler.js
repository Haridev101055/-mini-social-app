module.exports = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be under 5 MB' : 'Upload one image only';
  }
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(status).json({ message: `That ${field} is taken`, errors: [{ field, message: `That ${field} is taken` }] });
  }
  const prod = process.env.NODE_ENV === 'production';
  if (status >= 500) process.stderr.write(`${err.stack || message}\n`);
  res.status(status).json({
    message: status >= 500 && prod ? 'Something went wrong' : message,
    ...(!prod && status >= 500 && { stack: err.stack }),
  });
};
