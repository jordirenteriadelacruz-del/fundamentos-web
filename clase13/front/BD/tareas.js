"use strict";

const TAREAS_API_URL =
  window.location.port === "3000"
    ? "/api/v1/tareas"
    : "http://localhost:3000/api/v1/tareas";

const MATERIAS_FOR_TAREAS_URL =
  window.location.port === "3000"
    ? "/api/v1/materias?page=1&limit=100"
    : "http://localhost:3000/api/v1/materias?page=1&limit=100";

let tareasList = [];
let materiasDisponibles = [];

const tareaState = {
  page: 1,
  pageSize: 5,
  editingId: null,
  filterMateria: "",
  filterPrioridad: "",
  filterEstado: "Pendiente",
};

const fallbackMaterias = [
  { id: 1, nombre: "Algoritmos", codigo: "ALG-101", color: "#63C66D" },
  { id: 2, nombre: "Inteligencia Artificial", codigo: "IA-202", color: "#74A7F7" },
  { id: 3, nombre: "Bases de Datos", codigo: "BD-203", color: "#A689F5" },
  { id: 4, nombre: "Desarrollo Web", codigo: "WEB-204", color: "#FFA33A" },
  { id: 5, nombre: "Matematicas Discretas", codigo: "MAT-205", color: "#F5629D" },
];

async function loadMateriasForTareas() {
  try {
    const res = await fetch(MATERIAS_FOR_TAREAS_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : payload.data;
    materiasDisponibles = Array.isArray(list) && list.length > 0 ? list : fallbackMaterias;
  } catch {
    materiasDisponibles =
      typeof materiasList !== "undefined" && Array.isArray(materiasList) && materiasList.length > 0
        ? materiasList
        : fallbackMaterias;
  }

  const selectForm = document.getElementById("tarea-materia");
  const selectFilter = document.getElementById("tarea-filter-materia");

  if (selectForm) {
    selectForm.innerHTML = `<option value="">Selecciona materia</option>`;
    materiasDisponibles.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = String(m.id);
      opt.textContent = m.nombre;
      selectForm.append(opt);
    });
  }

  if (selectFilter) {
    selectFilter.innerHTML = `<option value="">Todas las materias</option>`;
    materiasDisponibles.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = String(m.id);
      opt.textContent = m.nombre;
      selectFilter.append(opt);
    });
  }
}

async function loadTareasData() {
  await loadMateriasForTareas();
  try {
    const res = await fetch(TAREAS_API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : payload.data;
    tareasList = Array.isArray(list) ? [...list] : [];
  } catch (err) {
    console.warn("No se pudo cargar tareas desde la API, intentando respaldo local:", err.message);
    try {
      const fallbackRes = await fetch("./BD/tareas.json");
      tareasList = fallbackRes.ok ? await fallbackRes.json() : [];
    } catch {
      tareasList = [];
    }
  }
  renderTareas();
}

function getMateriaInfo(tarea) {
  const found = materiasDisponibles.find((m) => Number(m.id) === Number(tarea.materiaId));
  if (found) return found;
  return {
    nombre: tarea.materiaNombre || "General",
    color: tarea.materiaColor || "#7c3aed",
  };
}

function formatDateDisplay(isoDate) {
  if (!isoDate) return "";
  const clean = String(isoDate).slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return clean;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getFilteredTareas() {
  return tareasList.filter((t) => {
    if (tareaState.filterEstado === "Pendiente" && t.estado !== "Pendiente") return false;
    if (tareaState.filterEstado === "Completada" && t.estado !== "Completada") return false;
    if (tareaState.filterMateria && Number(t.materiaId) !== Number(tareaState.filterMateria)) return false;
    if (tareaState.filterPrioridad && t.prioridad !== tareaState.filterPrioridad) return false;
    return true;
  });
}

function renderTareas() {
  const tbody = document.getElementById("tareas-table-body");
  const countBadge = document.getElementById("tareas-pendientes-count");
  const paginationEl = document.getElementById("tareas-pagination");
  if (!tbody) return;

  const pendientesTotal = tareasList.filter((t) => t.estado === "Pendiente").length;
  if (countBadge) countBadge.textContent = String(pendientesTotal);

  const filtered = getFilteredTareas();
  const totalPages = Math.max(1, Math.ceil(filtered.length / tareaState.pageSize));
  if (tareaState.page > totalPages) tareaState.page = totalPages;

  const start = (tareaState.page - 1) * tareaState.pageSize;
  const pageItems = filtered.slice(start, start + tareaState.pageSize);

  tbody.replaceChildren();

  if (pageItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:#64748b;">No hay tareas para mostrar</td></tr>`;
  } else {
    pageItems.forEach((tarea) => {
      const mat = getMateriaInfo(tarea);
      const isDone = tarea.estado === "Completada";
      const prioClass =
        tarea.prioridad === "Alta"
          ? "prioridad-alta"
          : tarea.prioridad === "Baja"
          ? "prioridad-baja"
          : "prioridad-media";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="tarea-check-title">
            <input type="checkbox" class="tarea-toggle-check" data-id="${tarea.id}" ${isDone ? "checked" : ""} />
            <span class="${isDone ? "tarea-done-text" : ""}">${tarea.titulo}</span>
          </div>
        </td>
        <td>
          <span class="materia-chip" style="background: ${mat.color}26; color: #1e293b; border: 1px solid ${mat.color}66;">
            ${mat.nombre}
          </span>
        </td>
        <td>${formatDateDisplay(tarea.fechaEntrega)}</td>
        <td><span class="prioridad-badge ${prioClass}">${tarea.prioridad}</span></td>
        <td>
          <div class="tarea-row-actions">
            <button type="button" class="tarea-icon-btn" data-action="edit" data-id="${tarea.id}" title="Editar">✏️</button>
            <button type="button" class="tarea-icon-btn" data-action="delete" data-id="${tarea.id}" title="Eliminar">🗑</button>
          </div>
        </td>
      `;
      tbody.append(tr);
    });
  }

  if (paginationEl) {
    paginationEl.replaceChildren();
    const makePageBtn = (label, targetPage, disabled, active) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.disabled = disabled;
      if (active) btn.classList.add("is-active");
      if (!disabled) {
        btn.addEventListener("click", () => {
          tareaState.page = targetPage;
          renderTareas();
        });
      }
      return btn;
    };

    paginationEl.append(makePageBtn("<", tareaState.page - 1, tareaState.page <= 1, false));
    for (let p = 1; p <= totalPages; p++) {
      paginationEl.append(makePageBtn(String(p), p, false, p === tareaState.page));
    }
    paginationEl.append(makePageBtn(">", tareaState.page + 1, tareaState.page >= totalPages, false));
  }
}

function resetTareaForm() {
  const form = document.getElementById("tarea-form");
  if (form) form.reset();
  tareaState.editingId = null;
  const heading = document.getElementById("tarea-form-heading");
  const submitBtn = document.getElementById("tarea-submit-btn");
  if (heading) heading.textContent = "Nueva tarea";
  if (submitBtn) submitBtn.textContent = "Agregar tarea";
}

function startEditTarea(id) {
  const tarea = tareasList.find((t) => Number(t.id) === Number(id));
  if (!tarea) return;

  tareaState.editingId = tarea.id;
  document.getElementById("tarea-titulo").value = tarea.titulo;
  document.getElementById("tarea-materia").value = String(tarea.materiaId);
  document.getElementById("tarea-fecha").value = String(tarea.fechaEntrega).slice(0, 10);
  document.getElementById("tarea-prioridad").value = tarea.prioridad;
  document.getElementById("tarea-carga").value = tarea.cargaHoras ?? "";
  document.getElementById("tarea-estado").value = tarea.estado;

  document.getElementById("tarea-form-heading").textContent = "Editar tarea";
  document.getElementById("tarea-submit-btn").textContent = "Actualizar tarea";
  document.getElementById("tarea-titulo").focus();
}

async function deleteTarea(id) {
  const tarea = tareasList.find((t) => Number(t.id) === Number(id));
  if (!tarea) return;
  if (!window.confirm(`¿Deseas eliminar la tarea "${tarea.titulo}"?`)) return;

  try {
    const res = await fetch(`${TAREAS_API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    tareasList = tareasList.filter((t) => Number(t.id) !== Number(id));
    if (tareaState.editingId === id) resetTareaForm();
    renderTareas();
  } catch (err) {
    console.error("Error eliminando tarea:", err);
    alert("No se pudo eliminar la tarea en el servidor.");
  }
}

function initTareasEvents() {
  const form = document.getElementById("tarea-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const titulo = document.getElementById("tarea-titulo").value.trim();
      const materiaId = Number(document.getElementById("tarea-materia").value);
      const fechaEntrega = document.getElementById("tarea-fecha").value;
      const prioridad = document.getElementById("tarea-prioridad").value;
      const cargaHoras = Number(document.getElementById("tarea-carga").value) || 1;
      const estado = document.getElementById("tarea-estado").value;

      if (!titulo || !materiaId || !fechaEntrega) return;

      const payloadBody = {
        usuarioId: 1,
        materiaId,
        titulo,
        fechaEntrega,
        prioridad,
        cargaHoras,
        estado,
      };

      try {
        if (tareaState.editingId !== null) {
          const res = await fetch(`${TAREAS_API_URL}/${tareaState.editingId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadBody),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = await res.json();
          const updated = json.data ?? { id: tareaState.editingId, ...payloadBody };

          tareasList = tareasList.map((t) =>
            Number(t.id) === Number(tareaState.editingId) ? { ...t, ...updated } : t
          );
        } else {
          const res = await fetch(TAREAS_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadBody),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = await res.json();
          if (json.data) tareasList.unshift(json.data);
        }

        resetTareaForm();
        renderTareas();
      } catch (err) {
        console.error("Error guardando tarea:", err);
        alert("No se pudo guardar la tarea en el servidor.");
      }
    });
  }

  document.getElementById("tarea-clear-btn")?.addEventListener("click", resetTareaForm);

  document.getElementById("tarea-toggle-filter-btn")?.addEventListener("click", (e) => {
    const bar = document.getElementById("tarea-filter-bar");
    if (!bar) return;
    bar.classList.toggle("is-open");
    e.currentTarget.classList.toggle("is-active");
  });

  document.getElementById("tarea-filter-materia")?.addEventListener("change", (e) => {
    tareaState.filterMateria = e.target.value;
    tareaState.page = 1;
    renderTareas();
  });

  document.getElementById("tarea-filter-prioridad")?.addEventListener("change", (e) => {
    tareaState.filterPrioridad = e.target.value;
    tareaState.page = 1;
    renderTareas();
  });

  document.getElementById("tarea-filter-estado")?.addEventListener("change", (e) => {
    tareaState.filterEstado = e.target.value;
    tareaState.page = 1;
    renderTareas();
  });

  document.getElementById("tarea-page-size")?.addEventListener("change", (e) => {
    tareaState.pageSize = Number(e.target.value);
    tareaState.page = 1;
    renderTareas();
  });

  const tbody = document.getElementById("tareas-table-body");
  if (tbody) {
    tbody.addEventListener("change", async (e) => {
      const chk = e.target.closest(".tarea-toggle-check");
      if (!chk) return;
      const id = Number(chk.dataset.id);
      const nuevoEstado = chk.checked ? "Completada" : "Pendiente";

      try {
        const res = await fetch(`${TAREAS_API_URL}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        tareasList = tareasList.map((t) =>
          Number(t.id) === id ? { ...t, estado: nuevoEstado } : t
        );
        renderTareas();
      } catch (err) {
        console.error("Error actualizando estado:", err);
        chk.checked = !chk.checked;
        alert("No se pudo actualizar el estado de la tarea.");
      }
    });

    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === "edit") startEditTarea(id);
      if (btn.dataset.action === "delete") deleteTarea(id);
    });
  }

  loadTareasData();
}