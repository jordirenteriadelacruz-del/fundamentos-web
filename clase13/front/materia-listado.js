const MATERIAS_API_URL = "/api/v1/materias";
window.location.port === "3000"
    ? "/api/v1/materias"
    : "http://localhost:3000/api/v1/materias";

if (typeof materiasList === "undefined") {
  var materiasList = [];
}

if (typeof materiaState === "undefined") {
  var materiaState = {
    query: "",
    sortKey: "nombre",
    sortOrder: "asc",
    page: 1,
    pageSize: 5,
    editingId: null,
  };
}

if (typeof normalizeText === "undefined") {
  var normalizeText = (value) =>
    String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
}

async function loadMateriasData() {
  try {
    const response = await fetch(`${MATERIAS_API_URL}?page=1&limit=100`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const list = Array.isArray(payload) ? payload : payload.data;
    materiasList = Array.isArray(list) ? [...list] : [];
  } catch (error) {
    console.warn("Fallo al cargar desde la API, usando respaldo local:", error.message);
    try {
      const fallbackResponse = await fetch("./BD/Materia.json");
      const fallbackData = await fallbackResponse.json();
      materiasList = Array.isArray(fallbackData) ? [...fallbackData] : [];
    } catch {
      materiasList = typeof materiasData !== "undefined" ? [...materiasData] : [];
    }
  }
  renderMateriasTable();
}

function getProcessedMaterias() {
  const term = normalizeText(materiaState.query).trim();

  // 1. Filtrar
  const filtered = term
    ? materiasList.filter((m) =>
        normalizeText(`${m.nombre} ${m.codigo}`).includes(term)
      )
    : [...materiasList];

  // 2. Ordenar
  filtered.sort((a, b) => {
    const valA = normalizeText(a[materiaState.sortKey] ?? "");
    const valB = normalizeText(b[materiaState.sortKey] ?? "");
    if (valA < valB) return materiaState.sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return materiaState.sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // 3. Paginar
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / materiaState.pageSize));
  if (materiaState.page > pages) materiaState.page = pages;

  const start = (materiaState.page - 1) * materiaState.pageSize;
  const paginated = filtered.slice(start, start + materiaState.pageSize);

  return { paginated, total, pages, start };
}

function renderMateriasTable() {
  const tbody = document.getElementById("materias-table-body");
  if (!tbody) return;

  const { paginated, total, pages, start } = getProcessedMaterias();
  tbody.replaceChildren();

  if (paginated.length === 0) {
    const emptyRow = document.createElement("tr");
    emptyRow.innerHTML = `<td colspan="4" style="text-align:center; padding: 20px;">No se encontraron materias</td>`;
    tbody.append(emptyRow);
  } else {
    paginated.forEach((materia) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="materia-name-cell">
            <span class="color-bar-indicator" style="background-color: ${materia.color}"></span>
            <span>${materia.nombre}</span>
          </div>
        </td>
        <td>${materia.codigo}</td>
        <td>
          <span class="color-dot" style="background-color: ${materia.color}"></span>
        </td>
        <td style="text-align: center;">
          <div class="action-buttons">
            <button type="button" class="btn-action btn-edit" data-action="edit" data-id="${materia.id}" title="Editar">✏️</button>
            <button type="button" class="btn-action btn-delete" data-action="delete" data-id="${materia.id}" title="Eliminar">🗑</button>
          </div>
        </td>
      `;
      tbody.append(tr);
    });
  }

  renderMateriasPagination(total, pages, start);
}

function renderMateriasPagination(total, pages, start) {
  const info = document.getElementById("materia-table-info");
  const nav = document.getElementById("materia-pagination");
  if (!info || !nav) return;

  const first = total === 0 ? 0 : start + 1;
  const last = Math.min(start + materiaState.pageSize, total);
  info.textContent = `Mostrando ${first} a ${last} de ${total} registros`;

  nav.replaceChildren();

  const createBtn = (label, page, disabled = false, active = false) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.disabled = disabled;
    btn.style.cssText = `
      padding: 6px 12px;
      border-radius: 8px;
      border: 1px solid ${active ? "#7c3aed" : "#cbd5e1"};
      background: ${active ? "#7c3aed" : "#ffffff"};
      color: ${active ? "#ffffff" : "#1e293b"};
      cursor: ${disabled ? "not-allowed" : "pointer"};
      opacity: ${disabled ? "0.5" : "1"};
      font-weight: 600;
    `;
    if (!disabled) {
      btn.addEventListener("click", () => {
        materiaState.page = page;
        renderMateriasTable();
      });
    }
    return btn;
  };

  nav.append(createBtn("Anterior", materiaState.page - 1, materiaState.page <= 1));
  for (let p = 1; p <= pages; p++) {
    nav.append(createBtn(String(p), p, false, p === materiaState.page));
  }
  nav.append(createBtn("Siguiente", materiaState.page + 1, materiaState.page >= pages));
}

function resetMateriaForm() {
  const form = document.getElementById("materia-form");
  const title = document.getElementById("materia-form-title");
  const submitBtn = document.getElementById("materia-submit-btn");
  const colorInput = document.getElementById("color");
  const colorHex = document.getElementById("color-hex");

  if (form) form.reset();
  materiaState.editingId = null;
  if (title) title.textContent = "Nueva materia";
  if (submitBtn) submitBtn.textContent = "Guardar";
  if (colorInput) colorInput.value = "#7C3AED";
  if (colorHex) colorHex.value = "#7C3AED";
}

function startEditMateria(id) {
  const materia = materiasList.find((m) => m.id === id);
  if (!materia) return;

  materiaState.editingId = id;
  document.getElementById("nombre").value = materia.nombre;
  document.getElementById("codigo").value = materia.codigo;
  document.getElementById("color").value = materia.color;
  document.getElementById("color-hex").value = materia.color.toUpperCase();
  document.getElementById("materia-form-title").textContent = "Editar materia";
  document.getElementById("materia-submit-btn").textContent = "Actualizar";
  document.getElementById("nombre").focus();
}

async function deleteMateria(id) {
  const materia = materiasList.find((m) => m.id === id);
  if (!materia) return;
  if (!window.confirm(`¿Deseas eliminar la materia "${materia.nombre}"?`)) return;

  try {
    const response = await fetch(`${MATERIAS_API_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    materiasList = materiasList.filter((m) => m.id !== id);
    if (materiaState.editingId === id) resetMateriaForm();
    renderMateriasTable();
  } catch (error) {
    console.error("Error al eliminar materia:", error);
    alert("No se pudo eliminar la materia en el servidor.");
  }
}

function initMateriaListEvents() {
  // Buscador
  const searchInput = document.getElementById("materia-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      materiaState.query = e.target.value;
      materiaState.page = 1;
      renderMateriasTable();
    });
  }

  // Selector de registros por página
  const pageSizeSelect = document.getElementById("materia-page-size");
  if (pageSizeSelect) {
    pageSizeSelect.addEventListener("change", (e) => {
      materiaState.pageSize = Number(e.target.value);
      materiaState.page = 1;
      renderMateriasTable();
    });
  }

  // Ordenar columnas
  document.querySelectorAll(".materias-table th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      if (materiaState.sortKey === key) {
        materiaState.sortOrder = materiaState.sortOrder === "asc" ? "desc" : "asc";
      } else {
        materiaState.sortKey = key;
        materiaState.sortOrder = "asc";
      }
      renderMateriasTable();
    });
  });

  // Sincronizar color picker con input hex
  const colorInput = document.getElementById("color");
  const colorHex = document.getElementById("color-hex");
  if (colorInput && colorHex) {
    colorInput.addEventListener("input", (e) => {
      colorHex.value = e.target.value.toUpperCase();
    });
  }

  // Botón "+ Nueva materia" y "Cancelar"
  const newBtn = document.getElementById("btn-nueva-materia");
  if (newBtn) {
    newBtn.addEventListener("click", () => {
      resetMateriaForm();
      document.getElementById("nombre")?.focus();
    });
  }

  const cancelBtn = document.getElementById("materia-cancel-btn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", resetMateriaForm);
  }

  // Guardar / Actualizar formulario contra la API
  const form = document.getElementById("materia-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nombre = document.getElementById("nombre").value.trim();
      const codigo = document.getElementById("codigo").value.trim().toUpperCase();
      const color = document.getElementById("color").value.toUpperCase();

      if (!nombre || !codigo) return;

      try {
        if (materiaState.editingId !== null) {
          const response = await fetch(`${MATERIAS_API_URL}/${materiaState.editingId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, codigo, color }),
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const payload = await response.json();
          const updated = payload.data ?? { id: materiaState.editingId, nombre, codigo, color };

          materiasList = materiasList.map((m) =>
            m.id === materiaState.editingId ? { ...m, ...updated } : m
          );
        } else {
          const response = await fetch(MATERIAS_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              usuarioId: 1,
              nombre,
              codigo,
              color,
              creditos: 3,
              activa: true,
            }),
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const payload = await response.json();
          const created = payload.data;
          if (created) materiasList.push(created);
        }

        resetMateriaForm();
        renderMateriasTable();
      } catch (error) {
        console.error("Error al guardar materia:", error);
        alert("No se pudo guardar la materia en el servidor.");
      }
    });
  }

  // Delegación de eventos para Editar y Eliminar en la tabla
  const tbody = document.getElementById("materias-table-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === "edit") startEditMateria(id);
      if (btn.dataset.action === "delete") deleteMateria(id);
    });
  }

  // Cargar datos iniciales desde la API
  loadMateriasData();
}