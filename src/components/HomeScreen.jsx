import { useState } from "react";

const AVATARS = ["🚀", "🦊", "🦉", "🌟", "🎧", "🐱", "⚡", "🎓"];

export default function HomeScreen({
  userProfile,
  totalApproved,
  totalItems,
  modulesCount,
  sfxOn,
  onToggleSfx,
  isInstalled,
  onInstallClick,
  onEnter,
  onOpenTeacher,
}) {
  const [name, setName] = useState(userProfile?.name || "");
  const [avatar, setAvatar] = useState(userProfile?.avatar || AVATARS[0]);
  const [isEditing, setIsEditing] = useState(!userProfile?.name);
  const [error, setError] = useState("");

  const overallPercent =
    totalItems > 0 ? Math.round((totalApproved / totalItems) * 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Escribe un nombre o alias para continuar.");
      return;
    }
    setError("");
    onEnter({ name: cleanName, avatar });
  };

  return (
    <main className="app-shell home-shell">
      <header className="home-top-bar">
        <span className="app-tag">ClassCards</span>

        <div className="menu-top-actions">
          <button
            type="button"
            className="btn-teacher-entry"
            onClick={onOpenTeacher}
            title="Crear evaluaciones para estudiantes"
          >
            👨‍🏫 Profesor
          </button>

          <button
            type="button"
            className={`btn-sfx-toggle ${sfxOn ? "is-on" : ""}`}
            onClick={onToggleSfx}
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
              onClick={onInstallClick}
            >
              📲 Instalar
            </button>
          )}
        </div>
      </header>

      <section className="home-card">
        <div className="home-hero">
          <img
            src="/icon-192.png"
            alt="Logotipo ClassCards"
            className="home-logo"
          />
          <h1>Aprende inglés a tu ritmo</h1>
          <p className="home-subtitle">
            Domina verbos y vocabulario esencial en {modulesCount} temas con
            práctica interactiva.
          </p>

          <div className="home-features" aria-label="Modos de práctica">
            <span className="home-feature-chip">✍️ Tarjetas</span>
            <span className="home-feature-chip">🎯 Quiz</span>
            <span className="home-feature-chip">🎧 Dictado</span>
          </div>
        </div>

        {!isEditing && userProfile?.name ? (
          <div className="home-returning">
            <div className="home-welcome-user">
              <span className="home-user-avatar" aria-hidden="true">
                {userProfile.avatar || "🚀"}
              </span>
              <div>
                <span className="home-welcome-kicker">¡Hola de nuevo!</span>
                <h2>{userProfile.name}</h2>
              </div>
            </div>

            <div className="home-overall-progress">
              <div className="module-progress-text">
                <span>Progreso general</span>
                <strong>
                  {totalApproved} / {totalItems} ({overallPercent}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              className="btn-home-primary"
              onClick={() => onEnter(userProfile)}
            >
              Continuar practicando →
            </button>

            <button
              type="button"
              className="btn-home-secondary"
              onClick={() => {
                setName(userProfile.name);
                setAvatar(userProfile.avatar || AVATARS[0]);
                setIsEditing(true);
              }}
            >
              Cambiar nombre o avatar
            </button>
          </div>
        ) : (
          <form className="home-form" onSubmit={handleSubmit} noValidate>
            <div className="home-avatar-section">
              <span className="home-label">Elige tu ícono</span>
              <div className="home-avatar-grid" role="radiogroup" aria-label="Elegir avatar">
                {AVATARS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    role="radio"
                    aria-checked={avatar === emoji}
                    className={`home-avatar-btn ${
                      avatar === emoji ? "is-selected" : ""
                    }`}
                    onClick={() => setAvatar(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="home-input-group">
              <label htmlFor="user-alias" className="home-label">
                ¿Cómo quieres que te llamemos?
              </label>
              <input
                id="user-alias"
                type="text"
                className={`home-input ${error ? "is-error" : ""}`}
                placeholder="Tu nombre, alias o nick..."
                value={name}
                maxLength={24}
                autoComplete="nickname"
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
              />
              {error && <p className="home-error">{error}</p>}
            </div>

            <button type="submit" className="btn-home-primary">
              Empezar a practicar →
            </button>

            {userProfile?.name && (
              <button
                type="button"
                className="btn-home-secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancelar
              </button>
            )}

            <p className="home-footnote">
              Sin registro ni contraseñas. Tu progreso se guarda en este
              dispositivo.
            </p>
          </form>
        )}
      </section>
    </main>
  );
}