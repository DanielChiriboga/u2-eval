// REPOSITORIO de tours · MongoDB. Único archivo que usa el modelo Tour.
const { isObjectIdOrHexString } = require("mongoose");
const Tour = require("../models/tour");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Buscar tours por nombre
const search = (q) => {
  const filter = q
    ? { name: { $regex: escapeRegex(String(q)), $options: "i" } }
    : {};

  return Tour.find(filter).sort({ code: 1 }).select("-__v");
};

// Buscar un tour por ID
const findById = (id) => Tour.findById(id).select("-__v");

// Validar el formato del ID de MongoDB
const isValidId = (id) => isObjectIdOrHexString(id);

// Comprobar si existe un tour
const existsById = async (id) =>
  isValidId(id) && Boolean(await Tour.exists({ _id: id }));

// P4.1: Buscar varios tours en una sola consulta
const findByIds = async (ids, fields) => {
  return await Tour.find({
    _id: { $in: ids },
  }).select(fields);
};

module.exports = {
  search,
  findById,
  isValidId,
  existsById,
  findByIds,
};
