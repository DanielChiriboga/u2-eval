
const bookingRepository = require("../repositories/bookingRepository");
const reviewRepository = require("../repositories/reviewRepository");
const tourRepository = require("../repositories/tourRepository");
const httpError = require("../utils/httpError");

// P2: Crear una reseña
const createReview = async (
  userId,
  { bookingId, rating, comment, tags } = {}
) => {
  // 1. Buscar la reserva en PostgreSQL
  const booking = await bookingRepository.findByIdWithUser(bookingId);

  // 2. Verificar que la reserva exista
  if (!booking) {
    throw httpError(404, "La reserva no existe");
  }

  // 3. Verificar que la reserva pertenezca al usuario autenticado
  if (Number(booking.userId) !== Number(userId)) {
    throw httpError(403, "La reserva no es tuya");
  }

  // 4. Verificar que la reserva tenga un tour
  if (!booking.tourId) {
    throw httpError(409, "La reserva no tiene tour");
  }

  // 5. Verificar que la reserva no tenga una reseña
  const existingReview = await reviewRepository.findByBooking(bookingId);

  if (existingReview) {
    throw httpError(409, "Esta reserva ya tiene una reseña");
  }

  // 6. Crear la reseña en MongoDB
  return await reviewRepository.create({
    bookingId: Number(bookingId),
    userId: Number(userId),
    travelerName: booking.user.name,
    tour: booking.tourId,
    rating,
    comment,
    tags,
  });
};

// P3: Configuración de paginación y ordenamiento
const SORTABLE_FIELDS = ["createdAt", "rating"];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// Convertir un valor a entero positivo
const toPositiveInt = (value, name, fallback) => {
  if (value === undefined) return fallback;

  const n = Number(value);

  if (!Number.isInteger(n) || n < 1) {
    throw httpError(400, `${name} debe ser un entero positivo`);
  }

  return n;
};

// P3: Listar reseñas de un tour
const listTourReviews = async (tourId, query = {}) => {
  // 1. Validar el formato del ID del tour
  if (!tourRepository.isValidId(tourId)) {
    throw httpError(400, "Id de tour inválido");
  }

  // 2. Comprobar que el tour exista
  const tourExists = await tourRepository.existsById(tourId);

  if (!tourExists) {
    throw httpError(404, "El tour no existe");
  }

  // 3. Validar página y límite
  const page = toPositiveInt(query.page, "page", 1);
  const requestedLimit = toPositiveInt(
    query.limit,
    "limit",
    DEFAULT_LIMIT
  );

  // No permitir más de 50 reseñas por página
  const limit = Math.min(requestedLimit, MAX_LIMIT);

  // 4. Determinar el orden
  const sort = query.sort || "-createdAt";
  const sortOrder = sort.startsWith("-") ? -1 : 1;
  const sortField = sort.startsWith("-")
    ? sort.slice(1)
    : sort;

  // 5. Validar el campo de ordenamiento
  if (!SORTABLE_FIELDS.includes(sortField)) {
    throw httpError(
      400,
      `Solo se puede ordenar por: ${SORTABLE_FIELDS.join(", ")}`
    );
  }

  // 6. Calcular cuántos documentos saltar
  const skip = (page - 1) * limit;

  // 7. Consultar reseñas y total en paralelo
  const [data, total] = await Promise.all([
    reviewRepository.findPageByTour(tourId, {
      sortField,
      sortOrder,
      skip,
      limit,
    }),
    reviewRepository.countByTour(tourId),
  ]);

  // 8. Devolver los resultados
  return {
    data,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  };
};

module.exports = {
  createReview,
  listTourReviews,
};
