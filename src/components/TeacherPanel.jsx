import { useState } from "react";
import {
  EXAM_MODALITY_OPTIONS,
  MODULE_CATALOG,
  VERB_MODE_OPTIONS,
  encodeExamConfig,
} from "../utils/evaluation";
import { playErrorSound, playNextSound, playSuccessSound } from "../utils/sounds";

const PIN_STORAGE_KEY = "aprende_ingles_teacher_pin";
const HISTORY_STORAGE_KEY = "aprende_ingles_teacher_exams";
const DEFAULT_PIN = "2026";

const MODULE_LIST = Object.values(MODULE_CATALOG);

export default function TeacherPanel({ onBack, onPreviewExam }) {
  const [savedPin, setSavedPin] = useState(
    () => localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN
  );
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Cambio de PIN
  const [showPinConfig, setShowPinConfig] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [pinSavedMsg, setPinSavedMsg] = useState("");

  // Configuración del examen
  const [moduleId, setModuleId] = useState("verbs");
  const [verbMode, setVerbMode] = useState("all");
  const [modality, setModality] = useState("choice");
  const [title, setTitle] = useState("Evaluación de Verbos");
  const [teacherName, setTeacherName] = useState("");
  const [rangeFrom, setRangeFrom] = useState(1);
  const [rangeTo, setRangeTo] = useState(30);
  const [count, setCount] = useState(10);
  const [timeLimitMin, setTimeLimitMin] = useState(10);
  const [whatsapp, setWhatsapp] = useState("");

  const [generatedExam, setGeneratedExam] = useState(null);
  const [copiedId, setCopiedId] = useState("");
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const currentModule = MODULE_CATALOG[moduleId] || MODULE_CATALOG.verbs;
  const maxItems = currentModule.items.length;

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === savedPin) {
      playSuccessSound();
      setIsUnlocked(true);
      setPinError(false);
    } else {
      playErrorSound();
      setPinError(true);
    }
  };

  const handleChangePin = (e) => {
    e.preventDefault();
    const clean = newPin.trim();
    if (clean.length < 4) return;
    localStorage.setItem(PIN_STORAGE_KEY, clean);
    setSavedPin(clean);
    setNewPin("");
    setPinSavedMsg("PIN actualizado.");
    setTimeout(() => {
      setPinSavedMsg("");
      setShowPinConfig(false);
    }, 1200);
  };

  const handleModuleChange = (nextId) => {
    const mod = MODULE_CATALOG[nextId];
    setModuleId(nextId);
    setTitle(`Evaluación de ${mod.title}`);
    setRangeFrom(1);
    setRangeTo(Math.min(30, mod.items.length));
    setGeneratedExam(null);
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    const cleanFrom = Math.max(1, Math.min(maxItems, Number(rangeFrom) || 1));
    const cleanTo = Math.max(
      cleanFrom,
      Math.min(maxItems, Number(rangeTo) || maxItems)
    );
    const available = cleanTo - cleanFrom + 1;
    const cleanCount = Math.min(available, Math.max(1, Number(count) || 10));

    const config = {
      title: title.trim() || `Evaluación de ${currentModule.title}`,
      teacherName: teacherName.trim(),
      moduleId,
      verbMode: moduleId === "verbs" ? verbMode : "",
      modality,
      rangeFrom: cleanFrom,
      rangeTo: cleanTo,
      count: cleanCount,
      timeLimitMin: Number(timeLimitMin) || 0,
      whatsapp: whatsapp.replace(/\D/g, ""),
    };

    const token = encodeExamConfig(config);
    const url = `${window.location.origin}/?exam=${token}`;
    const entry = {
      id: Date.now().toString(),
      createdAt: new Date().toLocaleDateString("es-CO"),
      url,
      config,
    };

    setGeneratedExam(entry);
    playSuccessSound();

    const updatedHistory = [entry, ...history].slice(0, 8);
    setHistory(updatedHistory);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
  };

  const copyLink = async (url, id) => {
    try {
      await navigator.clipboard.writeText(url);
      playNextSound();
      setCopiedId(id);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      window.prompt("Copia este enlace para tus estudiantes:", url);
    }
  };

  const buildShareLink = (entry) => {
    const msg = encodeURIComponent(
      `📝 *${entry.config.title}*\nIngresa al enlace para presentar tu evaluación de inglés:\n${entry.url}`
    );
    return `https://wa.me/?text=${msg}`;
  };

  if (!isUnlocked) {
    return (
      <main className="app-shell teacher-shell">
        <header className="top-bar">
          <div className="title-row">
            <div className="title-left">
              <button type="button" className="btn-back" onClick={onBack}>
                ← Menú
              </button>
              <h1>Panel Docente</h1>
            </div>
          </div>
        </header>

        <section className="teacher-pin-stage">
          <form className="teacher-card pin-card" onSubmit={handlePinSubmit}>
            <span className="modal-emoji">👨‍🏫</span>
            <h2>Acceso para profesores</h2>
            <p className="teacher-hint">
              Crea enlaces de evaluación con temporizador, calificación
              automática (0.0 a 5.0) y comprobante por WhatsApp.
            </p>

            <label className="teacher-field">
              PIN de acceso
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                className={pinError ? "input-error" : ""}
                placeholder="Ingresa el PIN..."
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
              />
            </label>

            {pinError && (
              <p className="teacher-error">PIN incorrecto. Intenta de nuevo.</p>
            )}

            <button type="submit" className="btn-check">
              Ingresar
            </button>

            <span className="teacher-pin-note">
              PIN inicial por defecto: <strong>2026</strong> (puedes cambiarlo
              adentro).
            </span>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell teacher-shell">
      <header className="top-bar">
        <div className="title-row">
          <div className="title-left">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Menú
            </button>
            <h1>Crear Evaluación</h1>
          </div>
          <button
            type="button"
            className="btn-reset"
            onClick={() => setShowPinConfig((prev) => !prev)}
          >
            🔐 PIN
          </button>
        </div>
      </header>

      <section className="teacher-scroll">
        {showPinConfig && (
          <form className="teacher-card pin-config-box" onSubmit={handleChangePin}>
            <strong>Cambiar PIN docente</strong>
            <div className="pin-config-row">
              <input
                type="password"
                inputMode="numeric"
                minLength={4}
                placeholder="Nuevo PIN (mín. 4 dígitos)"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
              />
              <button type="submit" className="btn-check btn-compact">
                Guardar
              </button>
            </div>
            {pinSavedMsg && <span className="pin-saved-msg">{pinSavedMsg}</span>}
          </form>
        )}

        <form className="teacher-card" onSubmit={handleGenerate}>
          <label className="teacher-field">
            Título de la evaluación
            <input
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Quiz Verbos Irregulares - 8A"
              required
            />
          </label>

          <div className="teacher-grid-2">
            <label className="teacher-field">
              Módulo a evaluar
              <select
                value={moduleId}
                onChange={(e) => handleModuleChange(e.target.value)}
              >
                {MODULE_LIST.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.emoji} {m.title} ({m.items.length})
                  </option>
                ))}
              </select>
            </label>

            <label className="teacher-field">
              Modalidad
              <select
                value={modality}
                onChange={(e) => setModality(e.target.value)}
              >
                {EXAM_MODALITY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {moduleId === "verbs" && (
            <label className="teacher-field">
              Tiempo verbal
              <select
                value={verbMode}
                onChange={(e) => setVerbMode(e.target.value)}
              >
                {VERB_MODE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="teacher-grid-2">
            <label className="teacher-field">
              Desde tarjeta #
              <input
                type="number"
                min={1}
                max={maxItems}
                value={rangeFrom}
                onChange={(e) => setRangeFrom(e.target.value)}
              />
            </label>

            <label className="teacher-field">
              Hasta tarjeta # (máx. {maxItems})
              <input
                type="number"
                min={1}
                max={maxItems}
                value={rangeTo}
                onChange={(e) => setRangeTo(e.target.value)}
              />
            </label>
          </div>

          <div className="teacher-grid-2">
            <label className="teacher-field">
              Preguntas aleatorias
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              >
                {[5, 10, 15, 20, 30].map((n) => (
                  <option key={n} value={n}>
                    {n} preguntas
                  </option>
                ))}
              </select>
            </label>

            <label className="teacher-field">
              Tiempo límite
              <select
                value={timeLimitMin}
                onChange={(e) => setTimeLimitMin(Number(e.target.value))}
              >
                <option value={0}>Sin límite</option>
                <option value={5}>5 minutos</option>
                <option value={10}>10 minutos</option>
                <option value={15}>15 minutos</option>
                <option value={20}>20 minutos</option>
              </select>
            </label>
          </div>

          <div className="teacher-grid-2">
            <label className="teacher-field">
              Nombre del docente (opcional)
              <input
                type="text"
                maxLength={60}
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="Ej: Prof. Miguel"
              />
            </label>

            <label className="teacher-field">
              WhatsApp receptor (opcional)
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ej: 573001234567"
              />
            </label>
          </div>

          <button type="submit" className="btn-check">
            🔗 Generar enlace de evaluación
          </button>
        </form>

        {/* Resultado del enlace generado */}
        {generatedExam && (
          <div className="teacher-card generated-box">
            <span className="pill pill-ready">Enlace listo para clase</span>
            <h3>{generatedExam.config.title}</h3>
            <p className="generated-url-preview">{generatedExam.url}</p>

            <div className="generated-actions">
              <button
                type="button"
                className="btn-check"
                onClick={() => copyLink(generatedExam.url, generatedExam.id)}
              >
                {copiedId === generatedExam.id
                  ? "✓ ¡Enlace copiado!"
                  : "📋 Copiar enlace"}
              </button>

              <a
                href={buildShareLink(generatedExam)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                💬 Enviar por WhatsApp
              </a>

              <button
                type="button"
                className="btn-nav"
                onClick={() => onPreviewExam(generatedExam.config)}
              >
                👁️ Probar como estudiante
              </button>
            </div>
          </div>
        )}

        {/* Historial reciente */}
        {history.length > 0 && (
          <div className="teacher-card history-card">
            <h3>Evaluaciones recientes</h3>
            <div className="history-list">
              {history.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-info">
                    <strong>{item.config.title}</strong>
                    <span>
                      {MODULE_CATALOG[item.config.moduleId]?.title} ·{" "}
                      {item.config.count} preg. · {item.createdAt}
                    </span>
                  </div>
                  <div className="history-btns">
                    <button
                      type="button"
                      className="btn-back"
                      onClick={() => copyLink(item.url, item.id)}
                    >
                      {copiedId === item.id ? "✓" : "Copiar"}
                    </button>
                    <button
                      type="button"
                      className="btn-back"
                      onClick={() => onPreviewExam(item.config)}
                    >
                      Probar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}