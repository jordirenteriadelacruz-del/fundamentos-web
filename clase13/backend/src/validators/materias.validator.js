import { HttpError } from '../utils/http-error.js';

function requiredText(value, fieldName, maxLength = 120) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' es obligatorio.`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' no puede superar ${maxLength} caracteres.`);
  }
  return normalized;
}

function optionalText(value, fieldName, maxLength = 120) {
  if (value === undefined) return undefined;
  return requiredText(value, fieldName, maxLength);
}

function requiredInt(value, fieldName, min = 0, max = 999) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' debe ser un entero entre ${min} y ${max}.`);
  }
  return parsed;
}

function optionalInt(value, fieldName, min = 0, max = 999) {
  if (value === undefined) return undefined;
  return requiredInt(value, fieldName, min, max);
}

export function validateMateriaId(id) {
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId < 1) {
    throw new HttpError(400, 'INVALID_ID', 'El identificador no es válido.');
  }
  return parsedId;
}

export function validateMateriaListQuery(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 50);
  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El parámetro 'page' debe ser un entero mayor o igual a 1.");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El parámetro 'limit' debe ser un entero entre 1 y 100.");
  }
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  return {
    page,
    limit,
    search,
    sort: query.sort,
    order: query.order,
  };
}

export function validateCreateMateria(body = {}) {
  return {
    usuarioId: body.usuarioId !== undefined ? requiredInt(body.usuarioId, 'usuarioId', 1, 999999) : 1,
    nombre: requiredText(body.nombre, 'nombre', 120),
    codigo: requiredText(body.codigo, 'codigo', 30),
    color: body.color !== undefined ? requiredText(body.color, 'color', 20) : '#7C3AED',
    creditos: body.creditos !== undefined ? requiredInt(body.creditos, 'creditos', 1, 20) : 3,
    activa: body.activa !== undefined ? (Boolean(body.activa) ? 1 : 0) : 1,
  };
}

export function validatePatchMateria(body = {}) {
  const payload = {
    nombre: optionalText(body.nombre, 'nombre', 120),
    codigo: optionalText(body.codigo, 'codigo', 30),
    color: optionalText(body.color, 'color', 20),
    creditos: optionalInt(body.creditos, 'creditos', 1, 20),
    activa: body.activa !== undefined ? (Boolean(body.activa) ? 1 : 0) : undefined,
  };
  const hasAny = Object.values(payload).some((v) => v !== undefined);
  if (!hasAny) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Debe enviar al menos un campo para actualizar.');
  }
  return payload;
}