// REPOSITORIO de reseñas · MongoDB
// Es el único archivo que usa el modelo Review.
const Review = require("../models/review");

// Crear una reseña
const create = async (data) => {
  return await Review.create(data);
};

// Buscar una reseña por el ID de la reserva
const findByBooking = async (bookingId) => {
  return await Review.findOne({ bookingId });
};

// P3: se completará en la siguiente parte
const findPageByTour = async (tourId, options) => [];
const countByTour = async (tourId) => 0;

module.exports = { create, findByBooking, findPageByTour, countByTour };