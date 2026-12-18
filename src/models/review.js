const mongoose = require("mongoose");

// Reseña de una reserva: vive en MongoDB, pero apunta a datos de PostgreSQL
const reviewSchema = new mongoose.Schema(
  {
    // P1.1: Una reserva solo puede tener una reseña
    bookingId: {
      type: Number,
      required: [true, "La reserva es obligatoria"],
      unique: true,
    },

    // P1.2: Datos del usuario
    userId: {
      type: Number,
      required: true,
    },

    travelerName: {
      type: String,
      required: true,
    },

    // P1.3: Referencia al modelo Tour de MongoDB
    tour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tour",
      required: true,
    },

    // P1.4: Calificación entre 1 y 5, únicamente enteros
    rating: {
      type: Number,
      required: [true, "La calificación es obligatoria"],
      min: [1, "La calificación mínima es 1"],
      max: [5, "La calificación máxima es 5"],
      validate: {
        validator: Number.isInteger,
        message: "La calificación debe ser un número entero",
      },
    },

    // P1.5: Comentario de máximo 300 caracteres
    comment: {
      type: String,
      maxlength: [300, "El comentario no puede superar 300 caracteres"],
    },

    // P1.6: Etiquetas permitidas
    tags: [
      {
        type: String,
        enum: {
          values: ["guia-experto", "puntual", "paisajes", "seguro", "caro"],
          message: "La etiqueta {VALUE} no es válida",
        },
      },
    ],
  },
  { timestamps: true },
);

// P1.7: Índice para consultar las reseñas más recientes de un tour
reviewSchema.index({ tour: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);