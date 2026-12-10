import { VERBS } from "../data/verbs";
import { ANIMALS } from "../data/animals";
import { FAMILY } from "../data/family";
import { FOOD } from "../data/food";
import { PROFESSIONS } from "../data/professions";
import { NUMBERS } from "../data/numbers";
import { DAYS } from "../data/days";
import { PLACES } from "../data/places";

export const MODULE_CATALOG = {
  verbs: { id: "verbs", title: "Verbos", emoji: "🏃", items: VERBS, isVerb: true },
  animals: { id: "animals", title: "Animales", emoji: "🦁", items: ANIMALS },
  family: { id: "family", title: "Familia", emoji: "👨‍👩‍👧‍👦", items: FAMILY },
  food: { id: "food", title: "Comidas", emoji: "🍽️", items: FOOD },
  professions: { id: "professions", title: "Profesiones", emoji: "👩‍⚕️", items: PROFESSIONS },
  numbers: { id: "numbers", title: "Números", emoji: "🔢", items: NUMBERS },
  days: { id: "days", title: "Días de la semana", emoji: "📅", items: DAYS },
  places: { id: "places", title: "Lugares", emoji: "🏙️", items: PLACES },
};

export const VERB_MODE_OPTIONS = [
  { id: "infinitive", label: "Infinitivo", shortLabel: "Infinitivo" },
  { id: "past", label: "Pasado simple", shortLabel: "P. simple" },
  { id: "participle", label: "Pasado participio", shortLabel: "Participio" },
  { id: "all", label: "Los 3 tiempos", shortLabel: "Los 3" },
];

export const EXAM_MODALITY_OPTIONS = [
  { id: "choice", label: "Selección múltiple" },
  { id: "write", label: "Escritura" },
  { id: "dictation", label: "Dictado (Listening)" },
  { id: "mixed", label: "Mixto (todos los modos)" },
];

export const normalizeText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

export const getVerbFieldLabel = (verbMode) =>
  VERB_MODE_OPTIONS.find((m) => m.id === verbMode)?.label || "Los 3 tiempos";

const isFieldCorrect = (input, expected, acceptedList) => {
  const clean = normalizeText(input);
  if (!clean) return false;
  if (Array.isArray(acceptedList)) {
    return acceptedList.some((opt) => normalizeText(opt) === clean);
  }
  return clean === normalizeText(expected);
};

const getExpectedDisplay = (item, moduleId, verbMode) => {
  if (moduleId === "verbs") {
    if (verbMode === "all") {
      return `${item.infinitive} – ${item.past} – ${item.participle}`;
    }
    return item[verbMode];
  }
  return item.english;
};

const getQuestionFields = (item, moduleId, verbMode) => {
  if (moduleId === "verbs") {
    const allFields = [
      {
        key: "infinitive",
        label: "Infinitivo",
        placeholder: "Escribe el infinitivo...",
        expected: item.infinitive,
        accepted: item.infinitiveAccepted,
      },
      {
        key: "past",
        label: "Pasado simple",
        placeholder: "Escribe el pasado simple...",
        expected: item.past,
        accepted: item.pastAccepted,
      },
      {
        key: "participle",
        label: "Pasado participio",
        placeholder: "Escribe el pasado participio...",
        expected: item.participle,
        accepted: item.participleAccepted,
      },
    ];
    if (verbMode === "all") return allFields;
    return allFields.filter((f) => f.key === verbMode);
  }

  return [
    {
      key: "english",
      label: "En inglés",
      placeholder: "Escribe la palabra en inglés...",
      expected: item.english,
      accepted: item.englishAccepted,
    },
  ];
};

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const buildChoices = (targetItem, pool, moduleId, verbMode) => {
  const correctDisplay = getExpectedDisplay(targetItem, moduleId, verbMode);
  const used = new Set([normalizeText(correctDisplay)]);
  const distractors = [];

  for (const candidate of shuffleArray(pool)) {
    if (candidate.id === targetItem.id) continue;
    const text = getExpectedDisplay(candidate, moduleId, verbMode);
    const norm = normalizeText(text);
    if (!used.has(norm)) {
      used.add(norm);
      distractors.push(text);
    }
    if (distractors.length === 3) break;
  }

  return shuffleArray([correctDisplay, ...distractors]);
};

const createQuestion = (item, fullPool, moduleId, verbMode, modality, index) => {
  const expectedDisplay = getExpectedDisplay(item, moduleId, verbMode);
  return {
    uid: `${moduleId}-${item.id}-${index}`,
    item,
    moduleId,
    verbMode: moduleId === "verbs" ? verbMode : "english",
    modality,
    expectedDisplay,
    fields: getQuestionFields(item, moduleId, verbMode),
    choices:
      modality === "choice"
        ? buildChoices(item, fullPool, moduleId, verbMode)
        : [],
  };
};

export const buildPracticeRound = ({
  moduleId,
  verbMode = "all",
  modality = "choice",
  count = 10,
  onlyItemIds = null,
}) => {
  const catalog = MODULE_CATALOG[moduleId];
  if (!catalog) return [];

  const fullPool = catalog.items;
  let source = fullPool;

  if (Array.isArray(onlyItemIds) && onlyItemIds.length > 0) {
    const idSet = new Set(onlyItemIds);
    source = fullPool.filter((it) => idSet.has(it.id));
  }

  const selected = shuffleArray(source).slice(
    0,
    onlyItemIds ? source.length : Math.min(count, source.length)
  );

  return selected.map((item, idx) =>
    createQuestion(item, fullPool, moduleId, verbMode, modality, idx)
  );
};

export const buildExamQuestions = (config) => {
  const catalog = MODULE_CATALOG[config.moduleId];
  if (!catalog) return [];

  const fullPool = catalog.items;
  const from = Math.max(1, Number(config.rangeFrom) || 1);
  const to = Math.min(fullPool.length, Number(config.rangeTo) || fullPool.length);
  const rangedPool = fullPool.slice(from - 1, Math.max(from, to));
  const totalCount = Math.min(
    Math.max(1, Number(config.count) || 10),
    rangedPool.length
  );

  const selected = shuffleArray(rangedPool).slice(0, totalCount);
  const mixedCycle = ["choice", "write", "dictation"];

  return selected.map((item, idx) => {
    const modality =
      config.modality === "mixed"
        ? mixedCycle[idx % mixedCycle.length]
        : config.modality || "choice";

    return createQuestion(
      item,
      fullPool,
      config.moduleId,
      config.verbMode || "all",
      modality,
      idx
    );
  });
};

export const checkQuestionAnswer = (question, response) => {
  if (question.modality === "choice") {
    const selected = typeof response === "string" ? response : "";
    const ok = normalizeText(selected) === normalizeText(question.expectedDisplay);
    return {
      ok,
      fieldErrors: {},
      studentAnswerText: selected || "(Sin responder)",
    };
  }

  const values = response && typeof response === "object" ? response : {};
  const fieldErrors = {};
  let allValid = true;

  question.fields.forEach((field) => {
    const ok = isFieldCorrect(
      values[field.key],
      field.expected,
      field.accepted
    );
    fieldErrors[field.key] = !ok;
    if (!ok) allValid = false;
  });

  const parts = question.fields.map((f) => (values[f.key] || "").trim() || "—");
  const hasAny = question.fields.some((f) => (values[f.key] || "").trim() !== "");

  return {
    ok: allValid,
    fieldErrors,
    studentAnswerText: hasAny ? parts.join(" – ") : "(Sin responder)",
  };
};

// Codificación Base64 URL-safe compatible con tildes y eñes
export const encodeExamConfig = (config) => {
  const compact = {
    t: (config.title || "").trim().slice(0, 80),
    p: (config.teacherName || "").trim().slice(0, 60),
    m: config.moduleId,
    v: config.moduleId === "verbs" ? config.verbMode || "all" : "",
    k: config.modality || "choice",
    f: Number(config.rangeFrom) || 1,
    e: Number(config.rangeTo) || 30,
    q: Number(config.count) || 10,
    l: Number(config.timeLimitMin) || 0,
    w: (config.whatsapp || "").replace(/\D/g, "").slice(0, 15),
  };

  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export const decodeExamConfig = (token) => {
  if (!token) return null;
  try {
    const padded = token.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLength));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));

    const catalog = MODULE_CATALOG[parsed.m];
    if (!catalog) return null;

    return {
      title: parsed.t || `Evaluación de ${catalog.title}`,
      teacherName: parsed.p || "",
      moduleId: catalog.id,
      verbMode: catalog.isVerb ? parsed.v || "all" : "",
      modality: EXAM_MODALITY_OPTIONS.some((x) => x.id === parsed.k)
        ? parsed.k
        : "choice",
      rangeFrom: Math.max(1, Number(parsed.f) || 1),
      rangeTo: Math.min(catalog.items.length, Number(parsed.e) || catalog.items.length),
      count: Math.max(1, Number(parsed.q) || 10),
      timeLimitMin: Math.max(0, Number(parsed.l) || 0),
      whatsapp: (parsed.w || "").replace(/\D/g, ""),
    };
  } catch {
    return null;
  }
};

export const calculateGrade = (correct, total) => {
  if (!total) {
    return { percent: 0, score5: "0.0", passed: false, label: "Por mejorar" };
  }
  const percent = Math.round((correct / total) * 100);
  const raw5 = (correct / total) * 5;
  const score5 = raw5.toFixed(1);
  const passed = raw5 >= 3.0;
  let label = "Por mejorar";
  if (raw5 >= 4.6) label = "Excelente";
  else if (raw5 >= 4.0) label = "Sobresaliente";
  else if (raw5 >= 3.0) label = "Aprobado";

  return { percent, score5, passed, label };
};

export const buildVerificationCode = (studentName, correct, total, timestamp) => {
  const seed = `${normalizeText(studentName)}|${correct}/${total}|${timestamp}`;
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) >>> 0;
  }
  const code = hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `AE-${code}-${String(correct).padStart(2, "0")}`;
};

export const formatDuration = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

export const buildWhatsAppSummary = ({
  config,
  studentName,
  studentGroup,
  correct,
  total,
  grade,
  durationSec,
  verificationCode,
  dateLabel,
  missedWords,
}) => {
  const catalog = MODULE_CATALOG[config.moduleId];
  const modalityLabel =
    EXAM_MODALITY_OPTIONS.find((m) => m.id === config.modality)?.label || "";

  const lines = [
    "📋 *RESULTADO DE EVALUACIÓN - APRENDE INGLÉS*",
    `📝 *Actividad:* ${config.title}`,
    `📚 *Módulo:* ${catalog?.title || config.moduleId}${
      config.moduleId === "verbs"
        ? ` (${getVerbFieldLabel(config.verbMode)})`
        : ""
    }`,
    `🎯 *Modalidad:* ${modalityLabel}`,
    `👤 *Estudiante:* ${studentName}`,
    `🏫 *Grupo:* ${studentGroup}`,
    `✅ *Aciertos:* ${correct} de ${total} (${grade.percent}%)`,
    `⭐ *Nota (0.0 - 5.0):* ${grade.score5} (${grade.label})`,
    `⏱️ *Tiempo:* ${formatDuration(durationSec)}`,
    `📅 *Fecha:* ${dateLabel}`,
    `🔐 *Código:* ${verificationCode}`,
  ];

  if (missedWords.length > 0) {
    lines.push(
      `❌ *Por reforzar:* ${missedWords.slice(0, 8).join(", ")}${
        missedWords.length > 8 ? "..." : ""
      }`
    );
  }

  const text = encodeURIComponent(lines.join("\n"));
  if (config.whatsapp) {
    return `https://wa.me/${config.whatsapp}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
};

// Genera y descarga un comprobante oficial en imagen PNG usando Canvas
export const downloadResultReceipt = ({
  config,
  studentName,
  studentGroup,
  correct,
  total,
  grade,
  durationSec,
  verificationCode,
  dateLabel,
  missedWords,
}) => {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1040;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Fondo
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Tarjeta blanca
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(45, 45, 810, 950, 28);
  ctx.fill();

  // Encabezado azul
  const headerGrad = ctx.createLinearGradient(45, 45, 855, 225);
  headerGrad.addColorStop(0, "#2563eb");
  headerGrad.addColorStop(1, "#4f46e5");
  ctx.fillStyle = headerGrad;
  ctx.beginPath();
  ctx.roundRect(45, 45, 810, 185, [28, 28, 0, 0]);
  ctx.fill();

  ctx.fillStyle = "#dbeafe";
  ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("APRENDE INGLÉS · COMPROBANTE DE EVALUACIÓN", 90, 105);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.fillText((config.title || "Evaluación").slice(0, 38), 90, 160);

  const catalog = MODULE_CATALOG[config.moduleId];
  const sub = `${catalog?.title || ""}${
    config.moduleId === "verbs"
      ? ` · ${getVerbFieldLabel(config.verbMode)}`
      : ""
  }`;
  ctx.fillStyle = "#e0e7ff";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(sub, 90, 200);

  // Caja de nota
  ctx.fillStyle = grade.passed ? "#dcfce7" : "#fee2e2";
  ctx.beginPath();
  ctx.roundRect(90, 265, 720, 160, 20);
  ctx.fill();

  ctx.fillStyle = grade.passed ? "#166534" : "#991b1b";
  ctx.font = "bold 76px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${grade.score5} / 5.0`, 125, 365);

  ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${grade.percent}% · ${grade.label}`, 470, 338);
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${correct} de ${total} correctas`, 470, 382);

  // Datos del estudiante
  const rows = [
    ["Estudiante", studentName],
    ["Grupo / Curso", studentGroup],
    ["Profesor", config.teacherName || "No especificado"],
    ["Tiempo empleado", formatDuration(durationSec)],
    ["Fecha y hora", dateLabel],
    ["Código de verificación", verificationCode],
  ];

  let y = 485;
  rows.forEach(([label, val]) => {
    ctx.fillStyle = "#64748b";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(label, 90, y);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(String(val).slice(0, 42), 360, y);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(90, y + 18);
    ctx.lineTo(810, y + 18);
    ctx.stroke();

    y += 62;
  });

  // Palabras por reforzar
  ctx.fillStyle = "#475569";
  ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    missedWords.length > 0
      ? `Por reforzar (${missedWords.length}):`
      : "¡Sin errores en esta evaluación!",
    90,
    885
  );

  if (missedWords.length > 0) {
    ctx.fillStyle = "#b91c1c";
    ctx.font = "600 21px system-ui, -apple-system, sans-serif";
    const summary = missedWords.slice(0, 7).join(" · ");
    ctx.fillText(
      summary.length > 64 ? `${summary.slice(0, 64)}...` : summary,
      90,
      925
    );
  }

  const link = document.createElement("a");
  const safeName = normalizeText(studentName).replace(/[^a-z0-9]+/g, "-") || "estudiante";
  link.download = `comprobante-${safeName}-${verificationCode}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
};