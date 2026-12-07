const errorMiddleware = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("API error:", error.message);
  const status = error.statusCode || error.status || 500;
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : error.message,
  });
};

export default errorMiddleware;