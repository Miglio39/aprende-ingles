const parseAccepted = (value) => {
  const baseParts = value.split("/").map((p) => p.trim());
  const variants = new Set(baseParts);

  baseParts.forEach((part) => {
    if (part.includes("-")) {
      variants.add(part.replace(/-/g, " "));
    }
  });

  if (baseParts.length > 1) {
    variants.add(baseParts.join("/"));
    variants.add(baseParts.join(" / "));
  }

  return variants.size > 1 ? Array.from(variants) : undefined;
};

// Formato: [español, emoji, archivo_sin_extension, inglés, categoría]
const RAW_DAYS = [
  // ===== NIVEL 1: DÍAS DE LA SEMANA (1–7) =====
  ["Lunes", "📅", "monday", "Monday", "Días de la semana"],
  ["Martes", "📅", "tuesday", "Tuesday", "Días de la semana"],
  ["Miércoles", "📅", "wednesday", "Wednesday", "Días de la semana"],
  ["Jueves", "📅", "thursday", "Thursday", "Días de la semana"],
  ["Viernes", "📅", "friday", "Friday", "Días de la semana"],
  ["Sábado", "🎉", "saturday", "Saturday", "Días de la semana"],
  ["Domingo", "☀️", "sunday", "Sunday", "Días de la semana"],

  // ===== NIVEL 2: MOMENTOS Y REFERENCIAS DE TIEMPO (8–16) =====
  ["Fin de semana", "🏖️", "weekend", "weekend", "Tiempo"],
  ["Día entre semana", "💼", "weekday", "weekday", "Tiempo"],
  ["Hoy", "📍", "today", "today", "Tiempo"],
  ["Mañana (día siguiente)", "➡️", "tomorrow", "tomorrow", "Tiempo"],
  ["Ayer", "⬅️", "yesterday", "yesterday", "Tiempo"],
  ["Mañana (parte del día)", "🌅", "morning", "morning", "Momentos del día"],
  ["Tarde", "🌤️", "afternoon", "afternoon", "Momentos del día"],
  ["Atardecer / Noche temprana", "🌆", "evening", "evening", "Momentos del día"],
  ["Noche", "🌙", "night", "night", "Momentos del día"],

  // ===== NIVEL 3: MESES DEL AÑO (17–28) =====
  ["Enero", "🗓️", "january", "January", "Meses"],
  ["Febrero", "🗓️", "february", "February", "Meses"],
  ["Marzo", "🗓️", "march", "March", "Meses"],
  ["Abril", "🗓️", "april", "April", "Meses"],
  ["Mayo", "🗓️", "may", "May", "Meses"],
  ["Junio", "🗓️", "june", "June", "Meses"],
  ["Julio", "🗓️", "july", "July", "Meses"],
  ["Agosto", "🗓️", "august", "August", "Meses"],
  ["Septiembre", "🗓️", "september", "September", "Meses"],
  ["Octubre", "🗓️", "october", "October", "Meses"],
  ["Noviembre", "🗓️", "november", "November", "Meses"],
  ["Diciembre", "🎄", "december", "December", "Meses"],

  // ===== NIVEL 4: ESTACIONES DEL AÑO (29–32) =====
  ["Primavera", "🌸", "spring", "spring", "Estaciones"],
  ["Verano", "☀️", "summer", "summer", "Estaciones"],
  ["Otoño", "🍂", "autumn", "autumn / fall", "Estaciones"],
  ["Invierno", "❄️", "winter", "winter", "Estaciones"],
];

export const DAYS = RAW_DAYS.map(
  ([spanish, emoji, slug, english, category], index) => ({
    id: index + 1,
    spanish,
    emoji,
    image: `/images/days/${slug}.webp`,
    english,
    englishAccepted: parseAccepted(english),
    category,
  })
);