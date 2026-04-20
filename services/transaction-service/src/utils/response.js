export function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

export function error(res, message, statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    message,
  });
}

export function paginated(res, data, total, limit, offset) {
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    },
  });
}