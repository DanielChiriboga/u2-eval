// Traduce los errores del servicio y de Mongoose a respuestas HTTP
const handleError = (res, error) => {
  // Errores HTTP generados por el servicio
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      error: error.message,
    });
  }

  // Errores de validación de Mongoose
  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map(
      (item) => item.message
    );

    return res.status(400).json({
      error: "Datos inválidos",
      errors,
    });
  }

  // Error por índice único duplicado
  if (error.code === 11000) {
    return res.status(409).json({
      error: "Esta reserva ya tiene una reseña",
    });
  }

  // Otros errores
  console.error(error);

  return res.status(500).json({
    error: "Error interno del servidor",
  });
};

module.exports = handleError;