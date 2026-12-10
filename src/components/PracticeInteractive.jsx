import { useEffect, useRef, useState } from "react";
import { speakEnglish, speakSequence, stopSpeech } from "../utils/speech";
import {
  playErrorSound,
  playNextSound,
  playSuccessSound,
} from "../utils/sounds";
import {
  buildPracticeRound,
  checkQuestionAnswer,
  getVerbFieldLabel,
  normalizeText,
} from "../utils/evaluation";

const speakQuestionAudio = (question, rate = 0.85) => {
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

export default function PracticeInteractive({
  moduleId,
  verbMode = "all",
  modality = "choice", // "choice" | "dictation"
  onApproveItem,
}) {
  const [roundSize, setRoundSize] = useState(10);
  const [questions, setQuestions] = useState(() =>
    buildPracticeRound({ moduleId, verbMode, modality, count: 10 })
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hits, setHits] = useState(0);
  const [missedIds, setMissedIds] = useState([]);
  const [isReviewRound, setIsReviewRound] = useState(false);

  // Estado de la pregunta actual
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [resultState, setResultState] = useState(null); // null | "correct" | "wrong"
  const [showHint, setShowHint] = useState(false);
  const [imgError, setImgError] = useState(false);

  const inputRefs = useRef([]);
  const isFinished = currentIdx >= questions.length;
  const currentQuestion = !isFinished ? questions[currentIdx] : null;

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  // Reproduce audio automáticamente al iniciar cada tarjeta en modo Dictado
  useEffect(() => {
    if (modality !== "dictation" || !currentQuestion) return;
    const timer = setTimeout(() => {
      speakQuestionAudio(currentQuestion, 0.85);
    }, 260);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [modality, currentQuestion]);

  const startNewRound = (size = roundSize, onlyIds = null) => {
    stopSpeech();
    playNextSound();
    const next = buildPracticeRound({
      moduleId,
      verbMode,
      modality,
      count: size,
      onlyItemIds: onlyIds,
    });
    setQuestions(next);
    setCurrentIdx(0);
    setStreak(0);
    setBestStreak(0);
    setHits(0);
    setMissedIds([]);
    setIsReviewRound(Boolean(onlyIds));
    setSelectedChoice(null);
    setFormValues({});
    setFieldErrors({});
    setResultState(null);
    setShowHint(false);
    setImgError(false);
  };

  const handleSizeChange = (size) => {
    setRoundSize(size);
    startNewRound(size, null);
  };

  const registerOutcome = (ok, itemId) => {
    if (ok) {
      playSuccessSound();
      setHits((prev) => prev + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
      onApproveItem?.(itemId);
    } else {
      playErrorSound();
      setStreak(0);
      setMissedIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
    }
    setResultState(ok ? "correct" : "wrong");
  };

  const handleChoiceClick = (option) => {
    if (resultState || !currentQuestion) return;
    setSelectedChoice(option);
    const { ok } = checkQuestionAnswer(currentQuestion, option);
    registerOutcome(ok, currentQuestion.item.id);
    speakQuestionAudio(currentQuestion, 0.88);
  };

  const handleDictationSubmit = (e) => {
    e.preventDefault();
    if (resultState || !currentQuestion) return;
    document.activeElement?.blur();
    const { ok, fieldErrors: nextErrors } = checkQuestionAnswer(
      currentQuestion,
      formValues
    );
    setFieldErrors(nextErrors);
    registerOutcome(ok, currentQuestion.item.id);
  };

  const handleNext = () => {
    stopSpeech();
    playNextSound();
    setCurrentIdx((prev) => prev + 1);
    setSelectedChoice(null);
    setFormValues({});
    setFieldErrors({});
    setResultState(null);
    setShowHint(false);
    setImgError(false);
  };

  const handleInputKeyDown = (e, idx) => {
    if (!currentQuestion) return;
    if (e.key === "Enter" && idx < currentQuestion.fields.length - 1) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
    }
  };

  if (isFinished) {
    const total = questions.length;
    const pct = total ? Math.round((hits / total) * 100) : 0;

    return (
      <div className="interactive-summary-card">
        <span className="summary-emoji">{pct >= 80 ? "🏆" : pct >= 60 ? "👏" : "💪"}</span>
        <h2>{isReviewRound ? "Repaso completado" : "Ronda completada"}</h2>
        <p className="summary-score-line">
          Acertaste <strong>{hits}</strong> de <strong>{total}</strong> ({pct}%)
        </p>

        <div className="summary-badges">
          <span className="summary-badge">🔥 Mejor racha: {bestStreak}</span>
          <span className="summary-badge">
            ❌ Errores: {missedIds.length}
          </span>
        </div>

        <div className="summary-actions">
          {missedIds.length > 0 && (
            <button
              type="button"
              className="btn-check btn-review-errors"
              onClick={() => startNewRound(missedIds.length, missedIds)}
            >
              🔁 Repasar mis {missedIds.length}{" "}
              {missedIds.length === 1 ? "error" : "errores"}
            </button>
          )}
          <button
            type="button"
            className="btn-check"
            onClick={() => startNewRound(roundSize, null)}
          >
            Nueva ronda ({roundSize} preguntas)
          </button>
        </div>
      </div>
    );
  }

  const { item } = currentQuestion;

  return (
    <div className="interactive-wrap">
      {/* Barra superior de la ronda */}
      <div className="interactive-meta-bar">
        <span className="interactive-counter">
          {isReviewRound ? "🔁 Repaso · " : ""}
          <strong>{currentIdx + 1}</strong> / {questions.length}
        </span>

        <span className="streak-pill">🔥 Racha: {streak}</span>

        <div className="round-size-pills" role="group" aria-label="Tamaño de ronda">
          {[10, 20].map((size) => (
            <button
              key={size}
              type="button"
              className={`size-pill ${
                !isReviewRound && roundSize === size ? "is-active" : ""
              }`}
              onClick={() => handleSizeChange(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Tarjeta interactiva */}
      <div className="interactive-card">
        {modality === "choice" ? (
          <>
            <div className="interactive-media">
              <div className="image-box interactive-image-box">
                {!imgError ? (
                  <img
                    src={item.image}
                    alt={item.spanish}
                    className="is-loaded"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="image-placeholder">
                    <span>{item.emoji}</span>
                  </div>
                )}
              </div>

              <div className="interactive-prompt-head">
                <strong className="verb-spanish">{item.spanish}</strong>
                {moduleId === "verbs" && (
                  <span className="category-pill">
                    {getVerbFieldLabel(verbMode)}
                  </span>
                )}
              </div>
            </div>

            <div className="quiz-options-grid">
              {currentQuestion.choices.map((option) => {
                const isSelected = selectedChoice === option;
                const isRightOption =
                  normalizeText(option) ===
                  normalizeText(currentQuestion.expectedDisplay);

                let statusClass = "";
                if (resultState) {
                  if (isRightOption) statusClass = "is-correct";
                  else if (isSelected) statusClass = "is-wrong";
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={Boolean(resultState)}
                    className={`quiz-option-btn ${statusClass}`}
                    onClick={() => handleChoiceClick(option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* ===== MODO DICTADO (LISTENING) ===== */
          <>
            <div className="dictation-header">
              <div className="dictation-audio-controls">
                <button
                  type="button"
                  className="btn-audio-big"
                  onClick={() => speakQuestionAudio(currentQuestion, 0.85)}
                >
                  🔊 Escuchar en inglés
                </button>
                <button
                  type="button"
                  className="btn-audio-slow"
                  onClick={() => speakQuestionAudio(currentQuestion, 0.6)}
                  title="Escuchar más despacio"
                >
                  🐢 Lento
                </button>
              </div>

              <div className="dictation-subrow">
                <span className="category-pill">
                  {moduleId === "verbs"
                    ? `Dictado · ${getVerbFieldLabel(verbMode)}`
                    : "Escucha y escribe en inglés"}
                </span>

                {!resultState && (
                  <button
                    type="button"
                    className="btn-flip-hint"
                    onClick={() => setShowHint((prev) => !prev)}
                  >
                    {showHint ? "Ocultar pista" : "💡 Ver pista"}
                  </button>
                )}
              </div>

              {(showHint || resultState) && (
                <div className="dictation-hint-box">
                  <div className="dictation-thumb">
                    {!imgError ? (
                      <img
                        src={item.image}
                        alt={item.spanish}
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <span>{item.emoji}</span>
                    )}
                  </div>
                  <div className="dictation-hint-text">
                    <strong>{item.spanish}</strong>
                    {resultState && (
                      <span className="dictation-answer-reveal">
                        Correcto: <strong>{currentQuestion.expectedDisplay}</strong>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <form className="verb-form" onSubmit={handleDictationSubmit}>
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
                      disabled={Boolean(resultState)}
                      value={formValues[field.key] || ""}
                      className={fieldErrors[field.key] ? "input-error" : ""}
                      placeholder={field.placeholder}
                      onKeyDown={(e) => handleInputKeyDown(e, idx)}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormValues((prev) => ({ ...prev, [field.key]: val }));
                        setFieldErrors((prev) => ({
                          ...prev,
                          [field.key]: false,
                        }));
                      }}
                    />
                  </label>
                );
              })}

              {!resultState && (
                <button type="submit" className="btn-check">
                  Comprobar dictado
                </button>
              )}
            </form>
          </>
        )}

        {/* Retroalimentación y botón Siguiente */}
        {resultState && (
          <div
            className={`interactive-feedback ${
              resultState === "correct" ? "is-correct" : "is-wrong"
            }`}
          >
            <div className="feedback-text">
              {resultState === "correct" ? (
                <strong>✓ ¡Correcto!</strong>
              ) : (
                <span>
                  ✗ Respuesta correcta:{" "}
                  <strong>{currentQuestion.expectedDisplay}</strong>
                </span>
              )}
              <button
                type="button"
                className="btn-speak-mini"
                onClick={() => speakQuestionAudio(currentQuestion, 0.85)}
                title="Escuchar pronunciación"
              >
                🔊
              </button>
            </div>

            <button
              type="button"
              className="btn-check btn-next-round"
              onClick={handleNext}
            >
              {currentIdx === questions.length - 1
                ? "Ver resumen →"
                : "Siguiente →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}