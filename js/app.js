// ============================================
// NotasPro — Calculadora de Calificaciones
// ============================================

const CIRCUMFERENCE = 2 * Math.PI * 52; // r = 52

const state = {
  subjects: [],
  theme: localStorage.getItem('notaspro-theme') || 'dark'
};

// DOM refs
const $ = (sel) => document.querySelector(sel);
const subjectsList = $('#subjectsList');
const emptyState = $('#emptyState');
const promedioEl = $('#promedio');
const circleProgress = $('#circleProgress');
const statusBadge = $('#statusBadge');
const statusText = $('#statusText');
const totalMaterias = $('#totalMaterias');
const pesoUsado = $('#pesoUsado');
const motivation = $('#motivation');
const nombreInput = $('#nombreInput');
const notaInput = $('#notaInput');
const pesoInput = $('#pesoInput');
const escalaSelect = $('#escala');
const minimoInput = $('#minimo');

// ---- Theme ----
function applyTheme() {
  document.body.classList.toggle('light', state.theme === 'light');
  $('#themeToggle').textContent = state.theme === 'light' ? '☀️' : '🌙';
  localStorage.setItem('notaspro-theme', state.theme);
}

$('#themeToggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
});

// ---- Render subjects ----
function renderSubjects() {
  // Clear cards (keep empty state)
  subjectsList.querySelectorAll('.subject-card').forEach(c => c.remove());

  if (state.subjects.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    state.subjects.forEach((s, i) => {
      const card = document.createElement('div');
      card.className = 'subject-card';
      card.innerHTML = `
        <span class="subject-name" title="${s.name}">${s.name}</span>
        <span class="subject-nota">${s.grade}</span>
        <span class="subject-peso">${s.weight > 0 ? s.weight + '%' : '—'}</span>
        <button class="btn-remove" data-index="${i}" title="Eliminar">×</button>
      `;
      subjectsList.appendChild(card);
    });
  }

  totalMaterias.textContent = state.subjects.length;
  const totalWeight = state.subjects.reduce((a, s) => a + s.weight, 0);
  pesoUsado.textContent = totalWeight.toFixed(0) + '%';
  pesoUsado.style.color = totalWeight > 100 ? 'var(--danger)' : '';
}

// ---- Add subject ----
function addSubject() {
  const name = nombreInput.value.trim() || `Materia ${state.subjects.length + 1}`;
  const grade = parseFloat(notaInput.value);
  const weight = parseFloat(pesoInput.value) || 0;
  const scale = parseFloat(escalaSelect.value);

  if (isNaN(grade)) {
    notaInput.focus();
    notaInput.style.borderColor = 'var(--danger)';
    setTimeout(() => (notaInput.style.borderColor = ''), 1200);
    return;
  }

  if (grade < 0 || grade > scale) {
    alert(`La nota debe estar entre 0 y ${scale}`);
    return;
  }

  state.subjects.push({ name, grade, weight });
  renderSubjects();
  save();

  // Clear inputs
  nombreInput.value = '';
  notaInput.value = '';
  pesoInput.value = '';
  nombreInput.focus();
}

// ---- Remove ----
subjectsList.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-remove')) {
    const i = parseInt(e.target.dataset.index);
    state.subjects.splice(i, 1);
    renderSubjects();
    save();
    if (state.subjects.length === 0) resetResult();
  }
});

// ---- Calculate ----
function calculate() {
  if (state.subjects.length === 0) {
    motivation.textContent = 'Agrega al menos una materia.';
    return;
  }

  const scale = parseFloat(escalaSelect.value);
  const min = parseFloat(minimoInput.value);
  let weightedSum = 0;
  let totalWeight = 0;
  let simpleSum = 0;

  state.subjects.forEach(s => {
    weightedSum += s.grade * s.weight;
    totalWeight += s.weight;
    simpleSum += s.grade;
  });

  let avg;
  if (totalWeight > 0) {
    if (totalWeight > 100.5) {
      motivation.textContent = '⚠️ El peso total no puede superar 100%.';
      motivation.style.color = 'var(--danger)';
      return;
    }
    avg = weightedSum / totalWeight;
  } else {
    avg = simpleSum / state.subjects.length;
  }

  // Update UI
  promedioEl.textContent = avg.toFixed(2);

  const pct = Math.min(100, (avg / scale) * 100);
  const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
  circleProgress.style.strokeDashoffset = offset;

  const passed = avg >= min;
  statusBadge.className = 'status-badge ' + (passed ? 'ok' : 'fail');
  statusText.textContent = passed ? '✓ Aprobado' : '✗ Reprobado';
  circleProgress.style.stroke = passed ? 'var(--success)' : 'var(--danger)';

  // Motivation
  motivation.style.color = '';
  if (passed) {
    if (avg >= scale * 0.9) motivation.textContent = '🌟 ¡Excelente! Sigue así.';
    else if (avg >= scale * 0.8) motivation.textContent = '💪 ¡Muy bien! Vas fuerte.';
    else motivation.textContent = '✅ Aprobaste. ¡Sigue empujando!';
  } else {
    motivation.textContent = '📚 Aún no llegas. Tú puedes mejorar.';
  }

  save();
}

function resetResult() {
  promedioEl.textContent = '—';
  circleProgress.style.strokeDashoffset = CIRCUMFERENCE;
  circleProgress.style.stroke = 'var(--primary)';
  statusBadge.className = 'status-badge';
  statusText.textContent = 'Sin datos';
  motivation.textContent = '';
}

// ---- Clear ----
$('#btnClear').addEventListener('click', () => {
  if (state.subjects.length === 0) return;
  if (confirm('¿Borrar todas las materias?')) {
    state.subjects = [];
    renderSubjects();
    resetResult();
    save();
  }
});

// ---- Example ----
$('#btnExample').addEventListener('click', () => {
  escalaSelect.value = '10';
  minimoInput.value = '6';
  state.subjects = [
    { name: 'Matemáticas', grade: 8.5, weight: 25 },
    { name: 'Español', grade: 9.0, weight: 20 },
    { name: 'Historia', grade: 7.5, weight: 15 },
    { name: 'Ciencias', grade: 8.0, weight: 25 },
    { name: 'Inglés', grade: 9.5, weight: 15 }
  ];
  renderSubjects();
  calculate();
});

// ---- Persist ----
function save() {
  localStorage.setItem('notaspro-data', JSON.stringify({
    subjects: state.subjects,
    escala: escalaSelect.value,
    minimo: minimoInput.value
  }));
}

function load() {
  const raw = localStorage.getItem('notaspro-data');
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    state.subjects = data.subjects || [];
    if (data.escala) escalaSelect.value = data.escala;
    if (data.minimo) minimoInput.value = data.minimo;
    renderSubjects();
    if (state.subjects.length > 0) calculate();
  } catch {}
}

// ---- Events ----
$('#btnAdd').addEventListener('click', addSubject);
$('#btnCalc').addEventListener('click', calculate);

[nombreInput, notaInput, pesoInput].forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addSubject();
  });
});

// Init
circleProgress.style.strokeDasharray = CIRCUMFERENCE;
circleProgress.style.strokeDashoffset = CIRCUMFERENCE;
applyTheme();
load();
renderSubjects();
