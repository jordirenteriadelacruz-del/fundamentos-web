"use strict";

const calState = {
  view: "mes", // "mes" | "semana" | "dia"
  currentYear: 2026,
  currentMonth: 7, // 0-indexed: 7 = Agosto
  selectedDate: "2026-08-20",
  filterTipo: "todos",
  filterMateria: "",
  events: [],
  proximas: [],
  materiasMap: {
    1: { nombre: "Algoritmos", color: "#63C66D" },
    2: { nombre: "Inteligencia Artificial", color: "#74A7F7" },
    3: { nombre: "Bases de Datos", color: "#A689F5" },
    4: { nombre: "Desarrollo Web", color: "#FFA33A" },
    5: { nombre: "Matemáticas Discretas", color: "#F5629D" },
  },
};

function toIsoDate(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function formatShortDate(isoStr) {
  if (!isoStr) return "";
  const [y, m, d] = String(isoStr).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function formatMonthYear(year, monthIndex) {
  const meses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];
  return `${meses[monthIndex]} ${year}`;
}

async function loadCalendarioJsonData() {
  const loadedEvents = [];

  try {
    const resSemanal = await fetch("./BD/calendario-semanal.json");
    if (resSemanal.ok) {
      const dataSemanal = await resSemanal.json();
      if (Array.isArray(dataSemanal.dias)) {
        dataSemanal.dias.forEach((dia) => {
          (dia.items || []).forEach((item, idx) => {
            const mat = calState.materiasMap[item.materiaId] || {
              nombre: "General",
              color: "#7c3aed",
            };
            loadedEvents.push({
              id: `sem-${dia.fecha}-${idx}`,
              fecha: dia.fecha,
              tipo: item.tipo || "evento",
              titulo: item.titulo,
              horaInicio: (item.horaInicio || "").slice(0, 5),
              horaFin: (item.horaFin || "").slice(0, 5),
              materiaId: item.materiaId,
              materiaNombre: mat.nombre,
              color: item.tipo === "bloque_estudio" ? "#f59e0b" : "#3b82f6",
            });
          });
        });
      }
    }
  } catch (err) {
    console.warn("No se pudo cargar calendario-semanal.json:", err.message);
  }

  try {
    const resEntregas = await fetch("./BD/proximas-entregas.json");
    if (resEntregas.ok) {
      const dataEntregas = await resEntregas.json();
      calState.proximas = Array.isArray(dataEntregas) ? dataEntregas : [];
      calState.proximas.forEach((ent) => {
        loadedEvents.push({
          id: `ent-${ent.id}`,
          fecha: ent.fechaEntrega,
          tipo: "entrega",
          titulo: ent.titulo,
          horaInicio: "23:59",
          horaFin: "",
          materiaId: null,
          materiaNombre: ent.materia,
          etiquetaTiempo: ent.etiquetaTiempo,
          color: ent.materiaColor || "#22c55e",
        });
      });
    }
  } catch (err) {
    console.warn("No se pudo cargar proximas-entregas.json:", err.message);
  }

  calState.events = loadedEvents;
}

function getFilteredCalendarEvents() {
  return calState.events.filter((ev) => {
    if (calState.filterTipo !== "todos" && ev.tipo !== calState.filterTipo) {
      return false;
    }
    if (calState.filterMateria && ev.materiaNombre !== calState.filterMateria) {
      return false;
    }
    return true;
  });
}

function populateMateriaFilter() {
  const select = document.getElementById("cal-filter-materia");
  if (!select) return;
  const nombres = [...new Set(calState.events.map((e) => e.materiaNombre).filter(Boolean))];
  select.innerHTML = `<option value="">Todas las materias</option>`;
  nombres.forEach((nombre) => {
    const opt = document.createElement("option");
    opt.value = nombre;
    opt.textContent = nombre;
    select.append(opt);
  });
}

function renderMainCalendar() {
  const container = document.getElementById("cal-grid-container");
  const labelEl = document.getElementById("cal-current-label");
  if (!container) return;

  const filtered = getFilteredCalendarEvents();
  const byDate = {};
  filtered.forEach((ev) => {
    if (!byDate[ev.fecha]) byDate[ev.fecha] = [];
    byDate[ev.fecha].push(ev);
  });

  if (calState.view === "mes") {
    if (labelEl) labelEl.textContent = formatMonthYear(calState.currentYear, calState.currentMonth);

    const firstDay = new Date(calState.currentYear, calState.currentMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
    const daysInMonth = new Date(calState.currentYear, calState.currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(calState.currentYear, calState.currentMonth, 0).getDate();

    const dows = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    let html = `<div class="cal-month-grid">`;
    dows.forEach((d) => {
      html += `<div class="cal-dow">${d}</div>`;
    });

    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    for (let i = 0; i < totalCells; i++) {
      let cellYear = calState.currentYear;
      let cellMonth = calState.currentMonth;
      let dayNum;
      let isMuted = false;

      if (i < startOffset) {
        dayNum = prevMonthDays - startOffset + i + 1;
        cellMonth -= 1;
        if (cellMonth < 0) {
          cellMonth = 11;
          cellYear -= 1;
        }
        isMuted = true;
      } else if (i >= startOffset + daysInMonth) {
        dayNum = i - (startOffset + daysInMonth) + 1;
        cellMonth += 1;
        if (cellMonth > 11) {
          cellMonth = 0;
          cellYear += 1;
        }
        isMuted = true;
      } else {
        dayNum = i - startOffset + 1;
      }

      const iso = toIsoDate(cellYear, cellMonth, dayNum);
      const isSelected = iso === calState.selectedDate;
      const dayEvents = byDate[iso] || [];

      const chipsHtml = dayEvents
        .slice(0, 3)
        .map(
          (ev) =>
            `<div class="cal-event-chip" style="border-left-color:${ev.color};" title="${ev.titulo}">
              ${ev.horaInicio ? `${ev.horaInicio} ` : ""}${ev.titulo}
            </div>`
        )
        .join("");

      html += `
        <div class="cal-day-cell ${isMuted ? "is-muted" : ""} ${isSelected ? "is-selected" : ""}" data-date="${iso}">
          <span class="cal-day-num">${dayNum}</span>
          ${chipsHtml}
        </div>
      `;
    }

    html += `</div>`;
    container.innerHTML = html;
  } else if (calState.view === "semana") {
    if (labelEl) labelEl.textContent = `Semana de ${formatShortDate(calState.selectedDate)}`;
    const baseDate = new Date(`${calState.selectedDate}T00:00:00`);
    const mondayOffset = (baseDate.getDay() + 6) % 7;
    const monday = new Date(baseDate);
    monday.setDate(baseDate.getDate() - mondayOffset);

    let html = `<div class="cal-week-list">`;
    for (let d = 0; d < 7; d++) {
      const cur = new Date(monday);
      cur.setDate(monday.getDate() + d);
      const iso = cur.toISOString().slice(0, 10);
      const items = byDate[iso] || [];

      html += `<div class="cal-week-day-box">
        <div class="cal-week-day-title">${formatShortDate(iso)}</div>
        ${
          items.length === 0
            ? `<div class="agenda-item-sub">Sin actividades programadas</div>`
            : items
                .map(
                  (ev) =>
                    `<div class="cal-event-chip" style="border-left-color:${ev.color}; margin-top:4px;">
                      ${ev.horaInicio ? `${ev.horaInicio}${ev.horaFin ? ` - ${ev.horaFin}` : ""} · ` : ""}${ev.titulo} (${ev.materiaNombre})
                    </div>`
                )
                .join("")
        }
      </div>`;
    }
    html += `</div>`;
    container.innerHTML = html;
  } else {
    if (labelEl) labelEl.textContent = `Día ${formatShortDate(calState.selectedDate)}`;
    const items = byDate[calState.selectedDate] || [];
    container.innerHTML = `<div class="cal-day-view">
      ${
        items.length === 0
          ? `<div class="agenda-item"><div class="agenda-item-sub">No hay eventos ni entregas para esta fecha.</div></div>`
          : items
              .map(
                (ev) => `<div class="agenda-item" style="border-left:4px solid ${ev.color};">
                  <div class="agenda-item-top">
                    <span>${ev.horaInicio || "Todo el día"}${ev.horaFin ? ` - ${ev.horaFin}` : ""}</span>
                    <span>${ev.materiaNombre}</span>
                  </div>
                  <div class="agenda-item-title">${ev.titulo}</div>
                </div>`
              )
              .join("")
      }
    </div>`;
  }

  container.querySelectorAll(".cal-day-cell").forEach((cell) => {
    cell.addEventListener("click", () => {
      calState.selectedDate = cell.dataset.date;
      const [y, m] = calState.selectedDate.split("-").map(Number);
      calState.currentYear = y;
      calState.currentMonth = m - 1;
      renderAllCalendario();
    });
  });
}

function renderMiniCalendar() {
  const grid = document.getElementById("mini-cal-grid");
  const label = document.getElementById("mini-cal-label");
  if (!grid) return;

  if (label) label.textContent = formatMonthYear(calState.currentYear, calState.currentMonth);

  const eventDates = new Set(calState.events.map((e) => e.fecha));
  const firstDay = new Date(calState.currentYear, calState.currentMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(calState.currentYear, calState.currentMonth + 1, 0).getDate();

  const dows = ["L", "M", "M", "J", "V", "S", "D"];
  let html = dows.map((d) => `<div class="mini-cal-dow">${d}</div>`).join("");

  for (let i = 0; i < startOffset; i++) {
    html += `<div class="mini-cal-day is-muted">·</div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIsoDate(calState.currentYear, calState.currentMonth, day);
    const isSelected = iso === calState.selectedDate;
    const hasItems = eventDates.has(iso);
    html += `<div class="mini-cal-day ${isSelected ? "is-selected" : ""} ${hasItems ? "has-items" : ""}" data-date="${iso}">${day}</div>`;
  }

  grid.innerHTML = html;
  grid.querySelectorAll(".mini-cal-day[data-date]").forEach((el) => {
    el.addEventListener("click", () => {
      calState.selectedDate = el.dataset.date;
      renderAllCalendario();
    });
  });
}

function renderAgendaAndProximas() {
  const badge = document.getElementById("agenda-date-badge");
  const agendaList = document.getElementById("agenda-day-list");
  const proximasList = document.getElementById("cal-proximas-list");

  if (badge) badge.textContent = formatShortDate(calState.selectedDate);

  if (agendaList) {
    const dayItems = getFilteredCalendarEvents().filter((e) => e.fecha === calState.selectedDate);
    if (dayItems.length === 0) {
      agendaList.innerHTML = `<div class="agenda-item"><div class="agenda-item-sub">Sin actividades para este día.</div></div>`;
    } else {
      agendaList.innerHTML = dayItems
        .map(
          (ev) => `<div class="agenda-item">
            <div class="agenda-item-top">
              <span>${ev.horaInicio || "Entrega"}</span>
              <span>${ev.materiaNombre}</span>
            </div>
            <div class="agenda-item-title">${ev.titulo}</div>
          </div>`
        )
        .join("");
    }
  }

  if (proximasList) {
    if (calState.proximas.length === 0) {
      proximasList.innerHTML = `<div class="proximas-cal-item"><div class="agenda-item-sub">Sin próximas entregas.</div></div>`;
    } else {
      proximasList.innerHTML = calState.proximas
        .map(
          (p) => `<div class="proximas-cal-item" style="border-left:4px solid ${p.materiaColor || "#22c55e"};">
            <div class="agenda-item-title">${p.titulo}</div>
            <div class="agenda-item-sub">${p.materia} · ${formatShortDate(p.fechaEntrega)} (${p.etiquetaTiempo})</div>
          </div>`
        )
        .join("");
    }
  }
}

function renderAllCalendario() {
  renderMainCalendar();
  renderMiniCalendar();
  renderAgendaAndProximas();
}

async function initCalendarioEvents() {
  await loadCalendarioJsonData();
  populateMateriaFilter();

  document.querySelectorAll("[data-cal-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cal-view]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      calState.view = btn.dataset.calView;
      renderMainCalendar();
    });
  });

  document.getElementById("cal-today-btn")?.addEventListener("click", () => {
    calState.currentYear = 2026;
    calState.currentMonth = 7;
    calState.selectedDate = "2026-08-20";
    renderAllCalendario();
  });

  const shiftMonth = (delta) => {
    const next = new Date(calState.currentYear, calState.currentMonth + delta, 1);
    calState.currentYear = next.getFullYear();
    calState.currentMonth = next.getMonth();
    calState.selectedDate = toIsoDate(calState.currentYear, calState.currentMonth, 1);
    renderAllCalendario();
  };

  document.getElementById("cal-prev-btn")?.addEventListener("click", () => shiftMonth(-1));
  document.getElementById("cal-next-btn")?.addEventListener("click", () => shiftMonth(1));
  document.getElementById("mini-prev-btn")?.addEventListener("click", () => shiftMonth(-1));
  document.getElementById("mini-next-btn")?.addEventListener("click", () => shiftMonth(1));

  document.getElementById("cal-filter-toggle")?.addEventListener("click", (e) => {
    const bar = document.getElementById("cal-filter-bar");
    bar?.classList.toggle("is-open");
    e.currentTarget.classList.toggle("is-active");
  });

  document.getElementById("cal-filter-tipo")?.addEventListener("change", (e) => {
    calState.filterTipo = e.target.value;
    renderAllCalendario();
  });

  document.getElementById("cal-filter-materia")?.addEventListener("change", (e) => {
    calState.filterMateria = e.target.value;
    renderAllCalendario();
  });

  renderAllCalendario();
}