export function validateCreateTarea(body) {
  const errors = [];
  const materiaId = Number(body.materiaId ?? body.materia_id);
  const titulo = typeof body.titulo === "string" ? body.titulo.trim() : "";
  const fechaEntrega = typeof (body.fechaEntrega ?? body.fecha_entrega) === "string"
    ? (body.fechaEntrega ?? body.fecha_entrega).trim()
    : "";
  const prioridad = body.prioridad ?? "Media";
  const cargaHoras = Number(body.cargaHoras ?? body.carga_horas ?? 1);
  const estado = body.estado ?? "Pendiente";

  if (!titulo || titulo.length < 2) {
    errors.push("El título de la tarea es obligatorio (mínimo 2 caracteres).");
  }
  if (!Number.isInteger(materiaId) || materiaId <= 0) {
    errors.push("Debes seleccionar una materia válida.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaEntrega)) {
    errors.push("La fecha de entrega debe tener formato YYYY-MM-DD.");
  }
  if (!["Alta", "Media", "Baja"].includes(prioridad)) {
    errors.push("La prioridad debe ser Alta, Media o Baja.");
  }
  if (!Number.isInteger(cargaHoras) || cargaHoras < 1 || cargaHoras > 100) {
    errors.push("La carga estimada debe estar entre 1 y 100 horas.");
  }
  if (!["Pendiente", "Completada"].includes(estado)) {
    errors.push("El estado debe ser Pendiente o Completada.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      usuarioId: Number(body.usuarioId ?? body.usuario_id ?? 1) || 1,
      materiaId,
      titulo,
      fechaEntrega,
      prioridad,
      cargaHoras,
      estado,
    },
  };
}

export function validateUpdateTarea(body) {
  const errors = [];
  const data = {};

  if (body.titulo !== undefined) {
    const titulo = String(body.titulo).trim();
    if (titulo.length < 2) errors.push("El título debe tener al menos 2 caracteres.");
    data.titulo = titulo;
  }

  if (body.materiaId !== undefined || body.materia_id !== undefined) {
    const materiaId = Number(body.materiaId ?? body.materia_id);
    if (!Number.isInteger(materiaId) || materiaId <= 0) {
      errors.push("La materia no es válida.");
    }
    data.materiaId = materiaId;
  }

  if (body.fechaEntrega !== undefined || body.fecha_entrega !== undefined) {
    const fecha = String(body.fechaEntrega ?? body.fecha_entrega).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      errors.push("La fecha de entrega debe tener formato YYYY-MM-DD.");
    }
    data.fechaEntrega = fecha;
  }

  if (body.prioridad !== undefined) {
    if (!["Alta", "Media", "Baja"].includes(body.prioridad)) {
      errors.push("Prioridad no válida.");
    }
    data.prioridad = body.prioridad;
  }

  if (body.cargaHoras !== undefined || body.carga_horas !== undefined) {
    const carga = Number(body.cargaHoras ?? body.carga_horas);
    if (!Number.isInteger(carga) || carga < 1 || carga > 100) {
      errors.push("La carga estimada debe estar entre 1 y 100.");
    }
    data.cargaHoras = carga;
  }

  if (body.estado !== undefined) {
    if (!["Pendiente", "Completada"].includes(body.estado)) {
      errors.push("Estado no válido.");
    }
    data.estado = body.estado;
  }

  return {
    isValid: errors.length === 0,
    errors,
    data,
  };
}