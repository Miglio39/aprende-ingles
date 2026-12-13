import { useEffect, useState } from "react";
import { MODULES } from "./data/modules";
import { VERBS } from "./data/verbs";
import { ANIMALS } from "./data/animals";
import { FAMILY } from "./data/family";
import { FOOD } from "./data/food";
import { PROFESSIONS } from "./data/professions";
import { NUMBERS } from "./data/numbers";
import { DAYS } from "./data/days";
import { PLACES } from "./data/places";
import HomeScreen from "./components/HomeScreen";
import VerbCard from "./components/VerbCard";
import VocabCard from "./components/VocabCard";
import PracticeInteractive from "./components/PracticeInteractive";
import TeacherPanel from "./components/TeacherPanel";
import ExamMode from "./components/ExamMode";
import InstallPrompt from "./components/InstallPrompt";
import { usePwaInstall } from "./hooks/usePwaInstall";
import { isSfxEnabled, playNextSound, setSfxEnabled } from "./utils/sounds";
import { decodeExamConfig } from "./utils/evaluation";
import "./App.css";

const USER_PROFILE_STORAGE_KEY = "classcards_user_profile";
const LEGACY_VERBS_STORAGE_KEY = "aprende_ingles_approved_verbs";
const VERBS_BY_MODE_STORAGE_KEY = "aprende_ingles_approved_verbs_by_mode";
const VERB_MODE_STORAGE_KEY = "aprende_ingles_verb_mode";

const VERB_MODES = [
  { id: "infinitive", label: "Infinitivo", shortLabel: "Infinitivo" },
  { id: "past", label: "Pasado simple", shortLabel: "P. simple" },
  { id: "participle", label: "Pasado participio", shortLabel: "Participio" },
  { id: "all", label: "Los 3 tiempos", shortLabel: "Los 3" },
];

const PRACTICE_MODES = [
  { id: "cards", label: "✍️ Tarjetas" },
  { id: "choice", label: "🎯 Quiz" },
  { id: "dictation", label: "🎧 Dictado" },
];

const DEFAULT_VERBS_PROGRESS = {
  infinitive: [],
  past: [],
  participle: [],
  all: [],
};

const VOCAB_CONFIGS = {
  animals: {
    title: "Animales",
    items: ANIMALS,
    storageKey: "aprende_ingles_approved_animals",
    inputLabel: "Animal en inglés",
    placeholder: "Escribe el nombre del animal...",
    ariaLabel: "Selector rápido de animales",
  },
  family: {
    title: "Familia",
    items: FAMILY,
    storageKey: "aprende_ingles_approved_family",
    inputLabel: "Miembro en inglés",
    placeholder: "Escribe el miembro de la familia...",
    ariaLabel: "Selector rápido de familia",
  },
  food: {
    title: "Comidas",
    items: FOOD,
    storageKey: "aprende_ingles_approved_food",
    inputLabel: "Comida en inglés",
    placeholder: "Escribe la comida o bebida...",
    ariaLabel: "Selector rápido de comidas",
  },
  professions: {
    title: "Profesiones",
    items: PROFESSIONS,
    storageKey: "aprende_ingles_approved_professions",
    inputLabel: "Profesión en inglés",
    placeholder: "Escribe la profesión u oficio...",
    ariaLabel: "Selector rápido de profesiones",
  },
  numbers: {
    title: "Números",
    items: NUMBERS,
    storageKey: "aprende_ingles_approved_numbers",
    inputLabel: "Número en inglés (en letras)",
    placeholder: "Escribe el número en inglés...",
    ariaLabel: "Selector rápido de números",
  },
  days: {
    title: "Días de la semana",
    items: DAYS,
    storageKey: "aprende_ingles_approved_days",
    inputLabel: "En inglés",
    placeholder: "Escribe el día, mes o momento...",
    ariaLabel: "Selector rápido de días y tiempo",
  },
  places: {
    title: "Lugares",
    items: PLACES,
    storageKey: "aprende_ingles_approved_places",
    inputLabel: "Lugar en inglés",
    placeholder: "Escribe el nombre del lugar...",
    ariaLabel: "Selector rápido de lugares",
  },
};

const VOCAB_KEYS = Object.keys(VOCAB_CONFIGS);

const getInitialExamFromUrl = () => {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get("exam");
  return token ? decodeExamConfig(token) : null;
};

const isInitialTeacherRoute = () => {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return (
    window.location.pathname.toLowerCase().includes("profesor") ||
    params.get("profesor") === "1"
  );
};

export default function App() {
  const [examSession, setExamSession] = useState(() => {
    const fromUrl = getInitialExamFromUrl();
    return fromUrl ? { config: fromUrl, isPreview: false } : null;
  });

  const [activeView, setActiveView] = useState(() =>
    isInitialTeacherRoute() ? "teacher" : "home"
  );
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_PROFILE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [practiceMode, setPracticeMode] = useState("cards");
  const [comingSoonModule, setComingSoonModule] = useState(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [sfxOn, setSfxOn] = useState(isSfxEnabled);

  const { isInstalled, isIos, canPromptInstall, promptInstall } =
    usePwaInstall();

  // Estado módulo Verbos
  const [verbMode, setVerbMode] = useState(() => {
    const saved = localStorage.getItem(VERB_MODE_STORAGE_KEY);
    return VERB_MODES.some((m) => m.id === saved) ? saved : "all";
  });
  const [verbIndex, setVerbIndex] = useState(0);
  const [verbResetKey, setVerbResetKey] = useState(0);
  const [approvedVerbsByMode, setApprovedVerbsByMode] = useState(() => {
    const savedByMode = localStorage.getItem(VERBS_BY_MODE_STORAGE_KEY);
    if (savedByMode) {
      return { ...DEFAULT_VERBS_PROGRESS, ...JSON.parse(savedByMode) };
    }
    const legacySaved = localStorage.getItem(LEGACY_VERBS_STORAGE_KEY);
    return {
      ...DEFAULT_VERBS_PROGRESS,
      all: legacySaved ? JSON.parse(legacySaved) : [],
    };
  });

  // Estado módulos de Vocabulario
  const [vocabIndexByModule, setVocabIndexByModule] = useState(() =>
    Object.fromEntries(VOCAB_KEYS.map((key) => [key, 0]))
  );
  const [vocabResetByModule, setVocabResetByModule] = useState(() =>
    Object.fromEntries(VOCAB_KEYS.map((key) => [key, 0]))
  );
  const [approvedByVocab, setApprovedByVocab] = useState(() =>
    Object.fromEntries(
      VOCAB_KEYS.map((key) => {
        const saved = localStorage.getItem(VOCAB_CONFIGS[key].storageKey);
        return [key, saved ? JSON.parse(saved) : []];
      })
    )
  );

  // Ajuste de teclado móvil
  useEffect(() => {
    let scrollTimer;

    const syncViewport = () => {
      const vv = window.visualViewport;
      const height = vv ? vv.height : window.innerHeight;
      document.documentElement.style.setProperty("--app-height", `${height}px`);
    };

    const handleFocusIn = (e) => {
      if (e.target.tagName !== "INPUT") return;
      if (window.innerWidth > 767) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        syncViewport();
        e.target.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 220);
    };

    syncViewport();
    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("resize", syncViewport);

    return () => {
      clearTimeout(scrollTimer);
      document.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("resize", syncViewport);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(VERB_MODE_STORAGE_KEY, verbMode);
  }, [verbMode]);

  useEffect(() => {
    localStorage.setItem(
      VERBS_BY_MODE_STORAGE_KEY,
      JSON.stringify(approvedVerbsByMode)
    );
  }, [approvedVerbsByMode]);

  useEffect(() => {
    VOCAB_KEYS.forEach((key) => {
      localStorage.setItem(
        VOCAB_CONFIGS[key].storageKey,
        JSON.stringify(approvedByVocab[key] || [])
      );
    });
  }, [approvedByVocab]);

  // Precarga inteligente
  useEffect(() => {
    const urlsToPreload = [];

    if (activeView === "home" || activeView === "menu") {
      VERBS.slice(0, 2).forEach((v) => urlsToPreload.push(v.image));
      VOCAB_KEYS.forEach((key) => {
        VOCAB_CONFIGS[key].items
          .slice(0, 2)
          .forEach((item) => urlsToPreload.push(item.image));
      });
    } else if (activeView === "verbs") {
      VERBS.slice(verbIndex + 1, verbIndex + 4).forEach((v) =>
        urlsToPreload.push(v.image)
      );
    } else if (VOCAB_CONFIGS[activeView]) {
      const idx = vocabIndexByModule[activeView] || 0;
      VOCAB_CONFIGS[activeView].items
        .slice(idx + 1, idx + 4)
        .forEach((item) => urlsToPreload.push(item.image));
    }

    urlsToPreload.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [activeView, verbIndex, vocabIndexByModule]);

  const approvedVerbIds = approvedVerbsByMode[verbMode] || [];
  const activeVerbModeInfo =
    VERB_MODES.find((m) => m.id === verbMode) || VERB_MODES[3];
  const verbsProgress = Math.round(
    (approvedVerbIds.length / VERBS.length) * 100
  );

  const totalItems =
    VERBS.length +
    VOCAB_KEYS.reduce((acc, key) => acc + VOCAB_CONFIGS[key].items.length, 0);

  const totalApproved =
    approvedVerbIds.length +
    VOCAB_KEYS.reduce(
      (acc, key) => acc + (approvedByVocab[key]?.length || 0),
      0
    );

  const approveVerbId = (id) => {
    setApprovedVerbsByMode((prev) => {
      const currentList = prev[verbMode] || [];
      if (currentList.includes(id)) return prev;
      return { ...prev, [verbMode]: [...currentList, id] };
    });
  };

  const approveVocabId = (moduleId, id) => {
    setApprovedByVocab((prev) => {
      const list = prev[moduleId] || [];
      if (list.includes(id)) return prev;
      return { ...prev, [moduleId]: [...list, id] };
    });
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) playNextSound();
  };

  const handleInstallClick = async () => {
    if (canPromptInstall) {
      const result = await promptInstall();
      if (result === "manual") setShowInstallModal(true);
    } else {
      setShowInstallModal(true);
    }
  };

  const handleEnterApp = (profile) => {
    playNextSound();
    setUserProfile(profile);
    localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    setActiveView("menu");
  };

  const goToMenu = () => {
    document.activeElement?.blur();
    setPracticeMode("cards");
    setActiveView("menu");
  };

  const handleSelectModule = (mod) => {
    if (mod.ready) {
      playNextSound();
      setPracticeMode("cards");
      setActiveView(mod.id);
    } else {
      setComingSoonModule(mod);
    }
  };

  const navigateVerb = (nextIndex) => {
    if (nextIndex === verbIndex) return;
    playNextSound();
    setVerbIndex(nextIndex);
  };

  const navigateVocab = (moduleId, nextIndex) => {
    const current = vocabIndexByModule[moduleId] || 0;
    if (nextIndex === current) return;
    playNextSound();
    setVocabIndexByModule((prev) => ({
      ...prev,
      [moduleId]: nextIndex,
    }));
  };

  const installModal = showInstallModal && (
    <div
      className="modal-backdrop"
      onClick={() => setShowInstallModal(false)}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <img
          src="/icon-192.png"
          alt="Logotipo ClassCards"
          className="modal-logo"
        />
        <span className="pill pill-ready">App Móvil</span>
        <h2>Instalar aplicación</h2>
        {isIos ? (
          <ol className="install-steps">
            <li>
              Toca el botón <strong>Compartir</strong> en la barra de Safari.
            </li>
            <li>
              Desliza hacia abajo y selecciona <strong>Agregar a inicio</strong>
              .
            </li>
            <li>
              Toca <strong>Agregar</strong> arriba a la derecha y listo.
            </li>
          </ol>
        ) : (
          <ol className="install-steps">
            <li>
              Toca el menú del navegador (<strong>⋮</strong>) arriba a la
              derecha.
            </li>
            <li>
              Selecciona <strong>Instalar aplicación</strong> o{" "}
              <strong>Añadir a la pantalla de inicio</strong>.
            </li>
            <li>
              Confirma en <strong>Instalar</strong> para abrirla desde tu
              celular con su logotipo.
            </li>
          </ol>
        )}
        <button
          type="button"
          className="btn-check modal-btn"
          onClick={() => setShowInstallModal(false)}
        >
          Entendido
        </button>
      </div>
    </div>
  );

  /* ===== PANTALLA 0: MODO EVALUACIÓN (ENLACE DE EXAMEN) ===== */
  if (examSession) {
    return (
      <ExamMode
        config={examSession.config}
        isPreview={examSession.isPreview}
        onExit={() => {
          const wasPreview = examSession.isPreview;
          setExamSession(null);
          if (window.location.search.includes("exam=")) {
            window.history.replaceState({}, "", "/");
          }
          setActiveView(
            wasPreview ? "teacher" : userProfile?.name ? "menu" : "home"
          );
        }}
      />
    );
  }

  /* ===== PANTALLA DOCENTE ===== */
  if (activeView === "teacher") {
    return (
      <TeacherPanel
        onBack={() => {
          if (window.location.pathname.includes("profesor")) {
            window.history.replaceState({}, "", "/");
          }
          setActiveView(userProfile?.name ? "menu" : "home");
        }}
        onPreviewExam={(config) => setExamSession({ config, isPreview: true })}
      />
    );
  }

  /* ===== PANTALLA DE INICIO (HOME) ===== */
  if (activeView === "home") {
    return (
      <>
        <HomeScreen
          userProfile={userProfile}
          totalApproved={totalApproved}
          totalItems={totalItems}
          modulesCount={MODULES.filter((m) => m.ready).length}
          sfxOn={sfxOn}
          onToggleSfx={toggleSfx}
          isInstalled={isInstalled}
          onInstallClick={handleInstallClick}
          onEnter={handleEnterApp}
          onOpenTeacher={() => {
            playNextSound();
            setActiveView("teacher");
          }}
        />

        {installModal}

        <InstallPrompt
          isInstalled={isInstalled}
          isIos={isIos}
          canPromptInstall={canPromptInstall}
          onInstall={handleInstallClick}
        />
      </>
    );
  }

  /* ===== PANTALLA 1: MENÚ PRINCIPAL ===== */
  if (activeView === "menu") {
    const progressByModule = {
      verbs: {
        label: activeVerbModeInfo.shortLabel,
        approved: approvedVerbIds.length,
        total: VERBS.length,
        percent: verbsProgress,
      },
      ...Object.fromEntries(
        VOCAB_KEYS.map((key) => {
          const total = VOCAB_CONFIGS[key].items.length;
          const approved = (approvedByVocab[key] || []).length;
          return [
            key,
            {
              label: "Progreso",
              approved,
              total,
              percent: Math.round((approved / total) * 100),
            },
          ];
        })
      ),
    };

    return (
      <main className="app-shell menu-shell">
        <header className="menu-header">
          <div className="menu-top-bar">
            <button
              type="button"
              className="user-pill-btn"
              onClick={() => {
                playNextSound();
                setActiveView("home");
              }}
              title="Volver al inicio o cambiar alias"
            >
              <span>{userProfile?.avatar || "🚀"}</span>
              <span>{userProfile?.name || "Inicio"}</span>
            </button>

            <div className="menu-top-actions">
              <button
                type="button"
                className="btn-teacher-entry"
                onClick={() => {
                  playNextSound();
                  setActiveView("teacher");
                }}
                title="Crear evaluaciones para estudiantes"
              >
                👨‍🏫 Profesor
              </button>

              <button
                type="button"
                className={`btn-sfx-toggle ${sfxOn ? "is-on" : ""}`}
                onClick={toggleSfx}
                title={
                  sfxOn
                    ? "Silenciar efectos de sonido"
                    : "Activar efectos de sonido"
                }
                aria-label={sfxOn ? "Silenciar sonidos" : "Activar sonidos"}
              >
                {sfxOn ? "🔔" : "🔕"}
              </button>

              {!isInstalled && (
                <button
                  type="button"
                  className="btn-install-app"
                  onClick={handleInstallClick}
                >
                  📲 Instalar
                </button>
              )}
            </div>
          </div>

          <h1>
            {userProfile?.name
              ? `¡Hola, ${userProfile.name}!`
              : "Elige una actividad"}
          </h1>
          <p>Practica con tarjetas, quiz o dictado a tu ritmo.</p>
        </header>

        <section className="menu-content">
          <div className="modules-grid">
            {MODULES.map((mod) => {
              const stats = progressByModule[mod.id];
              const isReady = Boolean(mod.ready && stats);

              return (
                <button
                  key={mod.id}
                  type="button"
                  className={`module-card ${
                    isReady ? "module-card-ready" : "module-card-locked"
                  }`}
                  onClick={() => handleSelectModule(mod)}
                >
                  <div className="module-card-top">
                    <span className="module-icon">{mod.emoji}</span>
                    <span
                      className={`pill ${isReady ? "pill-ready" : "pill-soon"}`}
                    >
                      {isReady ? "Disponible" : "Pronto"}
                    </span>
                  </div>

                  <div className="module-info">
                    <h2>{mod.title}</h2>
                    <p>{mod.description}</p>
                  </div>

                  <div className="module-footer">
                    {isReady ? (
                      <>
                        <div className="module-progress-text">
                          <span>{stats.label}</span>
                          <strong>
                            {stats.approved} / {stats.total}
                          </strong>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${stats.percent}%` }}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="module-progress-text module-locked-text">
                          <span>En construcción</span>
                          <strong>—</strong>
                        </div>
                        <div className="progress-track progress-track-locked" />
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {installModal}

        {/* Modal: Módulo en construcción */}
        {comingSoonModule && (
          <div
            className="modal-backdrop"
            onClick={() => setComingSoonModule(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <span className="modal-emoji">{comingSoonModule.emoji}</span>
              <span className="pill pill-soon">Módulo en construcción</span>
              <h2>{comingSoonModule.title}</h2>
              <p>
                Esta actividad (<strong>{comingSoonModule.description}</strong>)
                aún se encuentra en desarrollo.
              </p>
              <button
                type="button"
                className="btn-check modal-btn"
                onClick={() => setComingSoonModule(null)}
              >
                Entendido
              </button>
            </div>
          </div>
        )}

        <InstallPrompt
          isInstalled={isInstalled}
          isIos={isIos}
          canPromptInstall={canPromptInstall}
          onInstall={handleInstallClick}
        />
      </main>
    );
  }

  /* ===== PANTALLA 2: MÓDULO DE VERBOS ===== */
  if (activeView === "verbs") {
    const currentVerb = VERBS[verbIndex];
    const isCurrentApproved = approvedVerbIds.includes(currentVerb.id);

    return (
      <main className="app-shell">
        <header className="top-bar">
          <div className="title-row">
            <div className="title-left">
              <button type="button" className="btn-back" onClick={goToMenu}>
                ← Menú
              </button>
              <h1>Verbos</h1>
            </div>
            <div className="title-actions">
              <button
                type="button"
                className={`btn-sfx-toggle ${sfxOn ? "is-on" : ""}`}
                onClick={toggleSfx}
                title={sfxOn ? "Silenciar sonidos" : "Activar sonidos"}
              >
                {sfxOn ? "🔔" : "🔕"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setApprovedVerbsByMode((prev) => ({
                    ...prev,
                    [verbMode]: [],
                  }));
                  if (verbMode === "all") {
                    localStorage.removeItem(LEGACY_VERBS_STORAGE_KEY);
                  }
                  setVerbIndex(0);
                  setVerbResetKey((prev) => prev + 1);
                }}
                className="btn-reset"
                title={`Reiniciar solo ${activeVerbModeInfo.label}`}
              >
                Reiniciar
              </button>
            </div>
          </div>

          {/* Modo de práctica: Tarjetas / Quiz / Dictado */}
          <div
            className="practice-mode-bar"
            role="tablist"
            aria-label="Modo de práctica"
          >
            {PRACTICE_MODES.map((pm) => (
              <button
                key={pm.id}
                type="button"
                role="tab"
                aria-selected={practiceMode === pm.id}
                className={`practice-mode-btn ${
                  practiceMode === pm.id ? "is-active" : ""
                }`}
                onClick={() => {
                  playNextSound();
                  setPracticeMode(pm.id);
                }}
              >
                {pm.label}
              </button>
            ))}
          </div>

          {/* Selector de tiempo verbal */}
          <div
            className="verb-mode-bar"
            role="tablist"
            aria-label="Elegir tiempo verbal a practicar"
          >
            {VERB_MODES.map((m) => {
              const isActive = m.id === verbMode;
              const modeDone =
                (approvedVerbsByMode[m.id]?.length || 0) === VERBS.length;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`verb-mode-btn ${isActive ? "is-active" : ""} ${
                    modeDone ? "is-complete" : ""
                  }`}
                  onClick={() => {
                    playNextSound();
                    setVerbMode(m.id);
                  }}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>

          {practiceMode === "cards" && (
            <>
              <div className="progress-meta">
                <span>
                  Tarjeta <strong>{verbIndex + 1}</strong> de {VERBS.length}
                </span>
                <span>
                  {activeVerbModeInfo.shortLabel}:{" "}
                  <strong>{approvedVerbIds.length}</strong> / {VERBS.length}
                </span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${verbsProgress}%` }}
                />
              </div>
            </>
          )}
        </header>

        <section className="stage">
          {practiceMode === "cards" ? (
            <>
              <VerbCard
                key={`${currentVerb.id}-${verbMode}-${verbResetKey}`}
                verb={currentVerb}
                mode={verbMode}
                isApproved={isCurrentApproved}
                onApprove={(id) => {
                  document.activeElement?.blur();
                  approveVerbId(id);
                }}
              />

              <div className="nav-controls">
                <button
                  type="button"
                  className="btn-nav"
                  onClick={() => navigateVerb(Math.max(0, verbIndex - 1))}
                  disabled={verbIndex === 0}
                >
                  ← Anterior
                </button>

                <button
                  type="button"
                  className={`btn-nav ${
                    isCurrentApproved ? "btn-nav-highlight" : ""
                  }`}
                  onClick={() =>
                    navigateVerb(Math.min(VERBS.length - 1, verbIndex + 1))
                  }
                  disabled={verbIndex === VERBS.length - 1}
                >
                  Siguiente →
                </button>
              </div>

              <div className="dots-strip" aria-label="Selector rápido de verbos">
                {VERBS.map((verb, index) => {
                  const approved = approvedVerbIds.includes(verb.id);
                  const active = index === verbIndex;
                  return (
                    <button
                      key={verb.id}
                      type="button"
                      className={`dot-item ${active ? "is-active" : ""} ${
                        approved ? "is-approved" : ""
                      }`}
                      onClick={() => navigateVerb(index)}
                      title={`${index + 1}. ${verb.spanish}`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <PracticeInteractive
              key={`verbs-${verbMode}-${practiceMode}`}
              moduleId="verbs"
              verbMode={verbMode}
              modality={practiceMode}
              onApproveItem={approveVerbId}
            />
          )}
        </section>
      </main>
    );
  }

  /* ===== PANTALLA 3: MÓDULOS DE VOCABULARIO ===== */
  const vocabConfig = VOCAB_CONFIGS[activeView];
  const currentIndex = vocabIndexByModule[activeView] || 0;
  const resetKey = vocabResetByModule[activeView] || 0;
  const approvedIds = approvedByVocab[activeView] || [];
  const items = vocabConfig.items;
  const currentItem = items[currentIndex];
  const isItemApproved = approvedIds.includes(currentItem.id);
  const moduleProgress = Math.round((approvedIds.length / items.length) * 100);

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div className="title-row">
          <div className="title-left">
            <button type="button" className="btn-back" onClick={goToMenu}>
              ← Menú
            </button>
            <h1>{vocabConfig.title}</h1>
          </div>
          <div className="title-actions">
            <button
              type="button"
              className={`btn-sfx-toggle ${sfxOn ? "is-on" : ""}`}
              onClick={toggleSfx}
              title={sfxOn ? "Silenciar sonidos" : "Activar sonidos"}
            >
              {sfxOn ? "🔔" : "🔕"}
            </button>
            <button
              type="button"
              onClick={() => {
                setApprovedByVocab((prev) => ({
                  ...prev,
                  [activeView]: [],
                }));
                localStorage.removeItem(vocabConfig.storageKey);
                setVocabIndexByModule((prev) => ({
                  ...prev,
                  [activeView]: 0,
                }));
                setVocabResetByModule((prev) => ({
                  ...prev,
                  [activeView]: (prev[activeView] || 0) + 1,
                }));
              }}
              className="btn-reset"
            >
              Reiniciar
            </button>
          </div>
        </div>

        {/* Modo de práctica: Tarjetas / Quiz / Dictado */}
        <div
          className="practice-mode-bar"
          role="tablist"
          aria-label="Modo de práctica"
        >
          {PRACTICE_MODES.map((pm) => (
            <button
              key={pm.id}
              type="button"
              role="tab"
              aria-selected={practiceMode === pm.id}
              className={`practice-mode-btn ${
                practiceMode === pm.id ? "is-active" : ""
              }`}
              onClick={() => {
                playNextSound();
                setPracticeMode(pm.id);
              }}
            >
              {pm.label}
            </button>
          ))}
        </div>

        {practiceMode === "cards" && (
          <>
            <div className="progress-meta">
              <span>
                Tarjeta <strong>{currentIndex + 1}</strong> de {items.length}
              </span>
              <span>
                Aprobados: <strong>{approvedIds.length}</strong> /{" "}
                {items.length}
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${moduleProgress}%` }}
              />
            </div>
          </>
        )}
      </header>

      <section className="stage">
        {practiceMode === "cards" ? (
          <>
            <VocabCard
              key={`${activeView}-${currentItem.id}-${resetKey}`}
              item={currentItem}
              isApproved={isItemApproved}
              inputLabel={vocabConfig.inputLabel}
              placeholder={vocabConfig.placeholder}
              onApprove={(id) => {
                document.activeElement?.blur();
                approveVocabId(activeView, id);
              }}
            />

            <div className="nav-controls">
              <button
                type="button"
                className="btn-nav"
                onClick={() =>
                  navigateVocab(activeView, Math.max(0, currentIndex - 1))
                }
                disabled={currentIndex === 0}
              >
                ← Anterior
              </button>

              <button
                type="button"
                className={`btn-nav ${
                  isItemApproved ? "btn-nav-highlight" : ""
                }`}
                onClick={() =>
                  navigateVocab(
                    activeView,
                    Math.min(items.length - 1, currentIndex + 1)
                  )
                }
                disabled={currentIndex === items.length - 1}
              >
                Siguiente →
              </button>
            </div>

            <div className="dots-strip" aria-label={vocabConfig.ariaLabel}>
              {items.map((item, index) => {
                const approved = approvedIds.includes(item.id);
                const active = index === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`dot-item ${active ? "is-active" : ""} ${
                      approved ? "is-approved" : ""
                    }`}
                    onClick={() => navigateVocab(activeView, index)}
                    title={`${index + 1}. ${item.spanish}`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <PracticeInteractive
            key={`${activeView}-${practiceMode}`}
            moduleId={activeView}
            modality={practiceMode}
            onApproveItem={(id) => approveVocabId(activeView, id)}
          />
        )}
      </section>
    </main>
  );
}