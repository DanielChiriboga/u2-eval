const bookingRepository = require("../repositories/bookingRepository");
const reviewRepository = require("../repositories/reviewRepository");
const tourRepository = require("../repositories/tourRepository");
const httpError = require("../utils/httpError");

const createReview = async (userId, { bookingId, rating, comment, tags } = {}) => {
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

// GET /api/tours/:id/reviews?page=1&limit=10&sort=-createdAt
const SORTABLE_FIELDS = ["createdAt", "rating"];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// "2" -> 2; vacío -> valor por defecto; "0", "-1", "abc" -> 400
const toPositiveInt = (value, name, fallback) => {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw httpError(400, `${name} debe ser un entero positivo`);
  return n;
};

const listTourReviews = async (tourId, query = {}) => {
  // P3 se completará en la siguiente parte
  throw httpError(501, "Pendiente: P3 · listar reseñas");
};

module.exports = { createReview, listTourReviews };