
const bookingRepository = require("../repositories/bookingRepository");
const tourRepository = require("../repositories/tourRepository");
const httpError = require("../utils/httpError");

// Crear una reserva validando que el tour exista en MongoDB
const createBooking = async (userId, { date, people, tourId }) => {
  const when = new Date(date);

  if (!date || Number.isNaN(when.getTime())) {
    throw httpError(400, "La fecha no es válida");
  }

  if (!Number.isInteger(people) || people < 1) {
    throw httpError(400, "people debe ser un entero positivo");
  }

  if (tourId !== undefined && tourId !== null) {
    if (!tourRepository.isValidId(tourId)) {
      throw httpError(400, "Id de tour inválido");
    }

    if (!(await tourRepository.existsById(tourId))) {
      throw httpError(404, "El tour no existe");
    }
  }

  return bookingRepository.create({
    date: when,
    people,
    userId,
    tourId: tourId ?? null,
  });
};

// P4.2: Listar reservas del usuario con sus tours
const listMyBookings = async (userId) => {
  // 1. Obtener las reservas desde PostgreSQL
  const bookings = await bookingRepository.findByUser(userId);

  // 2. Obtener los IDs de los tours que no sean nulos
  const tourIds = [
    ...new Set(
      bookings
        .map((booking) => booking.tourId)
        .filter((id) => id !== null && id !== undefined)
        .map((id) => String(id))
    ),
  ];

  // 3. Consultar todos los tours en una sola consulta
  const tours = tourIds.length
    ? await tourRepository.findByIds(tourIds, "name code region")
    : [];

  // 4. Crear un Map para encontrar rápidamente cada tour
  const toursMap = new Map(
    tours.map((tour) => [String(tour._id), tour])
  );

  // 5. Asociar cada reserva con su tour
  return bookings.map((booking) => ({
    ...booking,
    tour: booking.tourId
      ? toursMap.get(String(booking.tourId)) || null
      : null,
  }));
};

module.exports = {
  createBooking,
  listMyBookings,
};
