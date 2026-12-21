/*
 * Selector de ruta planificada (bottom sheet en el celular, modal centrado en pantallas anchas).
 *
 * Reemplaza visualmente al <select> nativo, pero ese <select> sigue siendo la fuente de verdad:
 * el selector lee y escribe su valor y dispara su evento "change", así el resto de la app
 * (mapa de referencia, inicio de la salida, filtro por actividad) no necesita saber que existe.
 *
 * Los estilos están en styles.css con el prefijo "route-picker-".
 */

let pickerCounter = 0;

function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

/** Duración estimada legible: "~32 min", "~1 h 05 min". El "~" lo agrega quien llama si es aproximada. */
export function formatRouteEta(seconds) {
  const totalMinutes = Math.round(Number(seconds) / 60);
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '';
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${hours} h ${String(minutes).padStart(2, '0')} min` : `${hours} h`;
}

const CHEVRON = '<svg class="route-picker-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

/**
 * @param {Object} config
 * @param {HTMLElement|string} config.container  Donde se dibuja el botón que abre el selector.
 * @param {HTMLSelectElement|string} config.select  <select> nativo que se mantiene sincronizado.
 * @param {string} [config.labelledBy]  id del texto que rotula el campo (accesibilidad).
 * @param {string} [config.title]  Título de la hoja.
 * @param {string} [config.hint]  Subtítulo de la hoja.
 */
export function createRoutePicker({
  container,
  select,
  labelledBy = '',
  title = 'Elegir ruta planificada',
  hint = 'Tocá una opción para seleccionarla',
}) {
  const root = typeof container === 'string' ? document.querySelector(container) : container;
  const nativeSelect = typeof select === 'string' ? document.querySelector(select) : select;
  if (!root || !nativeSelect) return null;

  const uid = `route-picker-${++pickerCounter}`;
  let options = [];
  let selectedId = '';
  let emptyNote = '';
  let emptyAction = null;
  let disabled = false;
  let open = false;
  let renderedKey = '';

  root.innerHTML = `
    <button type="button" class="route-picker-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="${uid}-sheet" aria-describedby="${uid}-summary"${labelledBy ? ` aria-labelledby="${escapeText(labelledBy)} ${uid}-title"` : ''}>
      <span class="route-picker-icon" id="${uid}-icon" aria-hidden="true"></span>
      <span class="route-picker-text">
        <strong id="${uid}-title"></strong>
        <small id="${uid}-summary"></small>
      </span>
      <span class="route-picker-action" aria-hidden="true">
        <span id="${uid}-action"></span>
        ${CHEVRON}
      </span>
    </button>`;

  // La hoja vive en <body> para que ningún contenedor con overflow la recorte.
  const backdrop = document.createElement('div');
  backdrop.id = `${uid}-sheet`;
  backdrop.className = 'route-picker-backdrop';
  backdrop.inert = true;
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.innerHTML = `
    <div class="route-picker-panel" role="dialog" aria-modal="true" aria-labelledby="${uid}-heading">
      <div class="route-picker-grabber" aria-hidden="true"></div>
      <div class="route-picker-header">
        <div>
          <h3 id="${uid}-heading">${escapeText(title)}</h3>
          <p>${escapeText(hint)}</p>
        </div>
        <button type="button" class="route-picker-close" aria-label="Cerrar">✕</button>
      </div>
      <div class="route-picker-list" role="listbox" aria-labelledby="${uid}-heading"></div>
    </div>`;
  document.body.appendChild(backdrop);

  const trigger = root.querySelector('.route-picker-trigger');
  const iconEl = root.querySelector(`#${uid}-icon`);
  const titleEl = root.querySelector(`#${uid}-title`);
  const summaryEl = root.querySelector(`#${uid}-summary`);
  const actionEl = root.querySelector(`#${uid}-action`);
  const panel = backdrop.querySelector('.route-picker-panel');
  const list = backdrop.querySelector('.route-picker-list');
  const closeButton = backdrop.querySelector('.route-picker-close');

  const activeOption = () => options.find((option) => option.id === selectedId) || options[0] || null;

  function renderTrigger() {
    const active = activeOption();
    iconEl.textContent = active?.icon || '🧭';
    titleEl.textContent = active?.title || 'Salir sin ruta planificada';
    summaryEl.textContent = active?.summary || active?.subtitle || '';
    // La opción con id vacío es "salir sin ruta": todo lo demás son rutas guardadas que se pueden elegir.
    const routeCount = options.filter((option) => option.id !== '').length;
    actionEl.textContent = routeCount === 0 ? 'Sin rutas' : selectedId === '' ? 'Elegir' : 'Cambiar';
    trigger.classList.toggle('is-empty', routeCount === 0);
    trigger.disabled = disabled;
  }

  function renderRow(option) {
    const active = option.id === selectedId;
    return `
      <button type="button" class="route-picker-row${active ? ' is-selected' : ''}" role="option" aria-selected="${active}" data-route-id="${escapeText(option.id)}">
        <span class="route-picker-row-icon" aria-hidden="true">${escapeText(option.icon || '🧭')}</span>
        <span class="route-picker-row-text">
          <strong>${escapeText(option.title)}</strong>
          <small>${escapeText(option.subtitle || '')}</small>
        </span>
        <span class="route-picker-row-meta">
          ${option.badge ? `<span class="route-picker-badge">${escapeText(option.badge)}</span>` : ''}
          ${option.time ? `<span class="route-picker-time">${escapeText(option.time)}</span>` : ''}
        </span>
        <span class="route-picker-check" aria-hidden="true">${active ? '✓' : ''}</span>
      </button>`;
  }

  function renderList() {
    const scrollTop = list.scrollTop;
    list.innerHTML = options.map(renderRow).join('')
      + (emptyNote ? `<p class="route-picker-empty">${escapeText(emptyNote)}</p>` : '')
      + (emptyNote && emptyAction?.label
        ? `<button type="button" class="route-picker-cta" data-route-picker-cta>${escapeText(emptyAction.label)}</button>`
        : '');
    list.scrollTop = scrollTop;
  }

  function rows() {
    return [...list.querySelectorAll('.route-picker-row')];
  }

  function setOpen(next) {
    if (next === open) return;
    if (next && disabled) return;
    open = next;
    trigger.setAttribute('aria-expanded', String(open));
    backdrop.classList.toggle('is-open', open);
    backdrop.inert = !open;
    backdrop.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('dialog-open', open);
    if (open) {
      renderList();
      const selected = list.querySelector('.is-selected') || rows()[0];
      if (selected) {
        list.scrollTop = Math.max(0, selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2);
        selected.focus({ preventScroll: true });
      } else {
        closeButton.focus({ preventScroll: true });
      }
    } else {
      trigger.focus({ preventScroll: true });
    }
  }

  function choose(id) {
    const changed = nativeSelect.value !== id;
    selectedId = id;
    nativeSelect.value = id;
    renderTrigger();
    setOpen(false);
    // El "change" del <select> es lo que ya escucha la app para mostrar la ruta de referencia en el mapa.
    if (changed) nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  trigger.addEventListener('click', () => setOpen(!open));
  closeButton.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) setOpen(false);
  });
  list.addEventListener('click', (event) => {
    if (event.target.closest('[data-route-picker-cta]')) {
      setOpen(false);
      emptyAction?.onClick?.();
      return;
    }
    const row = event.target.closest('.route-picker-row');
    if (row) choose(row.dataset.routeId ?? '');
  });

  backdrop.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    const items = rows();
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && items.length) {
      event.preventDefault();
      const current = items.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? items.length - 1
          : event.key === 'ArrowDown' ? Math.min(items.length - 1, current + 1)
            : Math.max(0, current < 0 ? 0 : current - 1);
      items[next].focus();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = [closeButton, ...items, ...list.querySelectorAll('[data-route-picker-cta]')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  return {
    /** Actualiza las opciones. Solo redibuja la lista si algo cambió, para no perder el scroll. */
    update({ options: nextOptions = [], value = '', emptyNote: nextEmptyNote = '', emptyAction: nextEmptyAction = null } = {}) {
      options = nextOptions;
      emptyNote = nextEmptyNote;
      emptyAction = nextEmptyAction;
      selectedId = options.some((option) => option.id === value) ? value : (options[0]?.id ?? '');
      const key = JSON.stringify([options, selectedId, emptyNote, emptyAction?.label]);
      renderTrigger();
      if (key !== renderedKey) {
        renderedKey = key;
        if (open) renderList();
      }
    },
    setDisabled(next) {
      disabled = Boolean(next);
      if (disabled && open) setOpen(false);
      renderTrigger();
    },
    open: () => setOpen(true),
    close: () => setOpen(false),
    isOpen: () => open,
    destroy() {
      if (open) setOpen(false);
      backdrop.remove();
      root.innerHTML = '';
    },
  };
}
