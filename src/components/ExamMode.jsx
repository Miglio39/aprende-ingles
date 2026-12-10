import { useEffect, useRef, useState } from "react";
import { speakEnglish, speakSequence, stopSpeech } from "../utils/speech";
import { playNextSound, playSuccessSound } from "../utils/sounds";
import {
  EXAM_MODALITY_OPTIONS,
  MODULE_CATALOG,
  buildExamQuestions,
  buildVerificationCode,
  buildWhatsAppSummary,
  calculateGrade,
  checkQuestionAnswer,
  downloadResultReceipt,
  formatDuration,
  getVerbFieldLabel,
} from "../utils/evaluation";

const speakExamAudio = (question, rate = 0.85) => {
  if (!question) return;
  const { item, moduleId, verbMode } = question;
  if (moduleId === "verbs") {
    if (verbMode === "all") {
      speakSequence(
        [
          { text: item.infinitive },
          { text: item.past, isPastOrParticiple: true },
          { text: item.participle, isPastOrParticiple: true },
        ],
        rate
      );
      return;
    }
    speakEnglish(item[verbMode], {
      isPastOrParticiple: verbMode !== "infinitive",
      rate,
    });
    return;
  }
  speakEnglish(item.english, { rate });
};

export default function ExamMode({ config, isPreview = false, onExit }) {
  const [phase, setPhase] = useState("intro"); // "intro" | "running" | "finished"
  const [studentName, setStudentName] = useState("");
  const [studentGroup, setStudentGroup] = useState("");
  const [formError, setFormError] = useState("");

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answersLog, setAnswersLog] = useState([]);
  const [selectedChoice, setSelectedChoice] = useState("");
  const [inputValues, setInputValues] = useState({});
  const [imgError, setImgError] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(
    (config.timeLimitMin || 0) * 60
  );
  const [startedAt, setStartedAt] = useState(null);
  const [finishedMeta, setFinishedMeta] = useState(null);

  const inputRefs = useRef([]);
  const answersLogRef = useRef([]);
  const questionsRef = useRef([]);

  const catalog = MODULE_CATALOG[config.moduleId];
  const modalityLabel =
    EXAM_MODALITY_OPTIONS.find((m) => m.id === config.modality)?.label || "";
  const currentQuestion = phase === "running" ? questions[currentIdx] : null;

  useEffect(() => {
    answersLogRef.current = answersLog;
  }, [answersLog]);

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  // Reproduce el audio automáticamente al llegar a una pregunta de Dictado
  useEffect(() => {
    if (
      phase !== "running" ||
      !currentQuestion ||
      currentQuestion.modality !== "dictation"
    ) {
      return;
    }
    const timer = setTimeout(() => {
      speakExamAudio(currentQuestion, 0.85);
    }, 280);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [phase, currentQuestion]);

  const finishExam = (finalLog) => {
    stopSpeech();
    playSuccessSound();
    const now = Date.now();
    const durationSec = startedAt ? Math.round((now - startedAt) / 1000) : 0;
    const total = questionsRef.current.length;
    const correct = finalLog.filter((r) => r.ok).length;
    const grade = calculateGrade(correct, total);
    const dateLabel = new Date(now).toLocaleString("es-CO", {
      dateStyle: "short",
      timeStyle: "short",
    });
    const verificationCode = buildVerificationCode(
      studentName,
      correct,
      total,
      now
    );
    const missedWords = finalLog
      .filter((r) => !r.ok)
      .map((r) => `${r.spanish} (${r.expected})`);

    setAnswersLog(finalLog);
    setFinishedMeta({
      correct,
      total,
      grade,
      durationSec,
      dateLabel,
      verificationCode,
      missedWords,
    });
    setPhase("finished");
  };

  // Temporizador del examen
  useEffect(() => {
    if (phase !== "running" || !config.timeLimitMin) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          const alreadyAnswered = answersLogRef.current;
          const remaining = questionsRef.current
            .slice(alreadyAnswered.length)
            .map((q) => ({
              uid: q.uid,
              spanish: q.item.spanish,
              expected: q.expectedDisplay,
              studentAnswer: "(Tiempo agotado)",
              ok: false,
            }));
          finishExam([...alreadyAnswered, ...remaining]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, config.timeLimitMin]);

  const handleStartExam = (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentGroup.trim()) {
      setFormError("Escribe tu nombre completo y tu grupo para comenzar.");
      return;
    }
    playNextSound();
    const built = buildExamQuestions(config);
    setQuestions(built);
    questionsRef.current = built;
    setAnswersLog([]);
    answersLogRef.current = [];
    setCurrentIdx(0);
    setSelectedChoice("");
    setInputValues({});
    setImgError(false);
    setSecondsLeft((config.timeLimitMin || 0) * 60);
    setStartedAt(Date.now());
    setPhase("running");
  };

  const handleConfirmQuestion = (e) => {
    e?.preventDefault();
    if (!currentQuestion) return;

    document.activeElement?.blur();
    stopSpeech();

    const response =
      currentQuestion.modality === "choice" ? selectedChoice : inputValues;
    const { ok, studentAnswerText } = checkQuestionAnswer(
      currentQuestion,
      response
    );

    const record = {
      uid: currentQuestion.uid,
      spanish: currentQuestion.item.spanish,
      expected: currentQuestion.expectedDisplay,
      studentAnswer: studentAnswerText,
      ok,
    };

    const nextLog = [...answersLog, record];

    if (currentIdx + 1 >= questions.length) {
      finishExam(nextLog);
      return;
    }

    playNextSound();
    setAnswersLog(nextLog);
    setCurrentIdx((prev) => prev + 1);
    setSelectedChoice("");
    setInputValues({});
    setImgError(false);
  };

  const handleInputKeyDown = (e, idx) => {
    if (!currentQuestion) return;
    if (e.key === "Enter" && idx < currentQuestion.fields.length - 1) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
    }
  };

  /* ===== PANTALLA 1: REGISTRO DEL ESTUDIANTE ===== */
  if (phase === "intro") {
    return (
      <main className="app-shell exam-shell">
        <header className="top-bar">
          <div className="title-row">
            <div className="title-left">
              <button type="button" className="btn-back" onClick={onExit}>
                ← Salir
              </button>
              <h1>{isPreview ? "Vista previa" : "Evaluación"}</h1>
            </div>
            <span className="pill pill-ready">{catalog?.emoji} {catalog?.title}</span>
          </div>
        </header>

        <section className="teacher-scroll">
          <form className="teacher-card exam-intro-card" onSubmit={handleStartExam}>
            <h2>{config.title}</h2>
            {config.teacherName && (
              <p className="exam-teacher-line">Docente: <strong>{config.teacherName}</strong></p>
            )}

            <div className="exam-specs-grid">
              <div className="exam-spec">
                <span>Preguntas</span>
                <strong>{config.count}</strong>
              </div>
              <div className="exam-spec">
                <span>Modalidad</span>
                <strong>{modalityLabel}</strong>
              </div>
              <div className="exam-spec">
                <span>Tiempo</span>
                <strong>
                  {config.timeLimitMin ? `${config.timeLimitMin} min` : "Libre"}
                </strong>
              </div>
              {config.moduleId === "verbs" && (
                <div className="exam-spec">
                  <span>Tiempo verbal</span>
                  <strong>{getVerbFieldLabel(config.verbMode)}</strong>
                </div>
              )}
            </div>

            <div className="exam-rules-box">
              <strong>Reglas de la prueba:</strong>
              <ul>
                <li>No se puede girar la tarjeta ni retroceder a preguntas anteriores.</li>
                <li>Al finalizar verás tu nota (0.0 a 5.0) y podrás enviarla a tu profesor.</li>
              </ul>
            </div>

            <label className="teacher-field">
              Nombre completo del estudiante
              <input
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  setFormError("");
                }}
                placeholder="Ej: Laura Sofía Martínez"
                required
              />
            </label>

            <label className="teacher-field">
              Curso / Grupo
              <input
                type="text"
                value={studentGroup}
                onChange={(e) => {
                  setStudentGroup(e.target.value);
                  setFormError("");
                }}
                placeholder="Ej: 8A o Inglés Nivel 1"
                required
              />
            </label>

            {formError && <p className="teacher-error">{formError}</p>}

            <button type="submit" className="btn-check">
              Comenzar evaluación →
            </button>
          </form>
        </section>
      </main>
    );
  }

  /* ===== PANTALLA 2: EXAMEN EN CURSO ===== */
  if (phase === "running" && currentQuestion) {
    const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);
    const timerDanger = config.timeLimitMin > 0 && secondsLeft <= 30;
    const canContinue =
      currentQuestion.modality === "choice"
        ? Boolean(selectedChoice)
        : currentQuestion.fields.some(
            (f) => (inputValues[f.key] || "").trim().length > 0
          );

    return (
      <main className="app-shell exam-shell">
        <header className="top-bar">
          <div className="title-row">
            <div className="title-left">
              <h1>{config.title}</h1>
            </div>
            {config.timeLimitMin > 0 && (
              <span className={`exam-timer ${timerDanger ? "is-danger" : ""}`}>
                ⏱️ {formatDuration(secondsLeft)}
              </span>
            )}
          </div>

          <div className="progress-meta">
            <span>
              Pregunta <strong>{currentIdx + 1}</strong> de {questions.length}
            </span>
            <span>{studentName}</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>

        <section className="teacher-scroll">
          <div className="interactive-card exam-question-card">
            {currentQuestion.modality === "dictation" ? (
              <div className="dictation-header">
                <div className="dictation-audio-controls">
                  <button
                    type="button"
                    className="btn-audio-big"
                    onClick={() => speakExamAudio(currentQuestion, 0.85)}
                  >
                    🔊 Escuchar palabra
                  </button>
                  <button
                    type="button"
                    className="btn-audio-slow"
                    onClick={() => speakExamAudio(currentQuestion, 0.6)}
                  >
                    🐢 Lento
                  </button>
                </div>
                <span className="category-pill">
                  {config.moduleId === "verbs"
                    ? `Dictado · ${getVerbFieldLabel(config.verbMode)}`
                    : "Escucha y escribe exactamente lo que oigas"}
                </span>
              </div>
            ) : (
              <div className="interactive-media">
                <div className="image-box interactive-image-box">
                  {!imgError ? (
                    <img
                      src={currentQuestion.item.image}
                      alt={currentQuestion.item.spanish}
                      className="is-loaded"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="image-placeholder">
                      <span>{currentQuestion.item.emoji}</span>
                    </div>
                  )}
                </div>

                <div className="interactive-prompt-head">
                  <strong className="verb-spanish">
                    {currentQuestion.item.spanish}
                  </strong>
                  {config.moduleId === "verbs" && (
                    <span className="category-pill">
                      {getVerbFieldLabel(config.verbMode)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {currentQuestion.modality === "choice" ? (
              <>
                <div className="quiz-options-grid">
                  {currentQuestion.choices.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`quiz-option-btn ${
                        selectedChoice === option ? "is-selected" : ""
                      }`}
                      onClick={() => setSelectedChoice(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-check exam-next-btn"
                  disabled={!canContinue}
                  onClick={handleConfirmQuestion}
                >
                  {currentIdx + 1 === questions.length
                    ? "Finalizar evaluación ✓"
                    : "Confirmar y seguir →"}
                </button>
              </>
            ) : (
              <form className="verb-form" onSubmit={handleConfirmQuestion}>
                {currentQuestion.fields.map((field, idx) => {
                  const isLast = idx === currentQuestion.fields.length - 1;
                  return (
                    <label key={field.key}>
                      {field.label}
                      <input
                        ref={(el) => {
                          inputRefs.current[idx] = el;
                        }}
                        type="text"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint={isLast ? "done" : "next"}
                        value={inputValues[field.key] || ""}
                        placeholder={field.placeholder}
                        onKeyDown={(e) => handleInputKeyDown(e, idx)}
                        onChange={(e) =>
                          setInputValues((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                      />
                    </label>
                  );
                })}

                <button
                  type="submit"
                  className="btn-check exam-next-btn"
                  disabled={!canContinue}
                >
                  {currentIdx + 1 === questions.length
                    ? "Finalizar evaluación ✓"
                    : "Confirmar y seguir →"}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    );
  }

  /* ===== PANTALLA 3: RESULTADOS Y COMPROBANTE ===== */
  if (!finishedMeta) return null;

  const receiptPayload = {
    config,
    studentName,
    studentGroup,
    ...finishedMeta,
  };
  const whatsappUrl = buildWhatsAppSummary(receiptPayload);

  return (
    <main className="app-shell exam-shell">
      <header className="top-bar">
        <div className="title-row">
          <div className="title-left">
            <h1>Resultado Final</h1>
          </div>
          <span className="pill pill-ready">{finishedMeta.verificationCode}</span>
        </div>
      </header>

      <section className="teacher-scroll">
        <div className="teacher-card exam-result-card">
          <div
            className={`grade-hero ${
              finishedMeta.grade.passed ? "is-passed" : "is-failed"
            }`}
          >
            <span className="grade-label">{finishedMeta.grade.label}</span>
            <strong className="grade-number">
              {finishedMeta.grade.score5} <span>/ 5.0</span>
            </strong>
            <p>
              {finishedMeta.correct} de {finishedMeta.total} correctas (
              {finishedMeta.grade.percent}%) · Tiempo:{" "}
              {formatDuration(finishedMeta.durationSec)}
            </p>
          </div>

          <div className="receipt-meta-grid">
            <div>
              <span>Estudiante</span>
              <strong>{studentName}</strong>
            </div>
            <div>
              <span>Grupo</span>
              <strong>{studentGroup}</strong>
            </div>
            <div>
              <span>Fecha</span>
              <strong>{finishedMeta.dateLabel}</strong>
            </div>
            <div>
              <span>Código</span>
              <strong>{finishedMeta.verificationCode}</strong>
            </div>
          </div>

          <div className="generated-actions">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              💬 Enviar resultado por WhatsApp
            </a>

            <button
              type="button"
              className="btn-check"
              onClick={() => downloadResultReceipt(receiptPayload)}
            >
              🖼️ Descargar comprobante (PNG)
            </button>

            <button type="button" className="btn-nav" onClick={onExit}>
              🏠 Ir al menú de práctica
            </button>
          </div>
        </div>

        {/* Detalle pregunta por pregunta para que el estudiante aprenda de sus errores */}
        <div className="teacher-card exam-review-card">
          <h3>Revisión de respuestas</h3>
          <div className="exam-review-list">
            {answersLog.map((row, idx) => (
              <div
                key={`${row.uid}-${idx}`}
                className={`exam-review-item ${row.ok ? "is-ok" : "is-bad"}`}
              >
                <div className="review-row-top">
                  <strong>
                    {idx + 1}. {row.spanish}
                  </strong>
                  <span>{row.ok ? "✓" : "✗"}</span>
                </div>
                <p>
                  Tu respuesta: <strong>{row.studentAnswer}</strong>
                </p>
                {!row.ok && (
                  <p className="review-correct">
                    Correcta: <strong>{row.expected}</strong>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}