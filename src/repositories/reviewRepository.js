// REPOSITORIO de reseñas · MongoDB
// Es el único archivo que usa el modelo Review.
const Review = require("../models/review");

// P2.1: Crear una reseña
const create = async (data) => {
  return await Review.create(data);
};

// P2.1: Buscar una reseña por el ID de la reserva
const findByBooking = async (bookingId) => {
  return await Review.findOne({ bookingId });
};

// P3.1: Buscar reseñas de un tour con paginación
const findPageByTour = async (
  tourId,
  { sortField, sortOrder, skip, limit }
) => {
  const sort = {
    [sortField]: sortOrder,
  };

  // Si se ordena por rating, usar _id como desempate
  if (sortField === "rating") {
    sort._id = 1;
  }

  return await Review.find({ tour: tourId })
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .select("-__v -userId");
};

// P3.2: Contar las reseñas del mismo tour
const countByTour = async (tourId) => {
  return await Review.countDocuments({ tour: tourId });
};

module.exports = {
  create,
  findByBooking,
  findPageByTour,
  countByTour,
};