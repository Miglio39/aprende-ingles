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
const RAW_PLACES = [
  // ===== NIVEL 1: LUGARES BÁSICOS DE LA CIUDAD (1–12) =====
  ["Casa / Hogar", "🏠", "house", "house / home", "Ciudad"],
  ["Escuela / Colegio", "🏫", "school", "school", "Ciudad"],
  ["Hospital", "🏥", "hospital", "hospital", "Salud"],
  ["Parque", "🌳", "park", "park", "Ciudad"],
  ["Restaurante", "🍽️", "restaurant", "restaurant", "Comida"],
  ["Cine", "🎬", "cinema", "cinema / movie theater", "Entretenimiento"],
  ["Supermercado", "🛒", "supermarket", "supermarket", "Comercio"],
  ["Banco", "🏦", "bank", "bank", "Servicios"],
  ["Biblioteca", "📚", "library", "library", "Educación"],
  ["Iglesia", "⛪", "church", "church", "Ciudad"],
  ["Hotel", "🏨", "hotel", "hotel", "Viajes"],
  ["Tienda", "🏪", "store", "store / shop", "Comercio"],

  // ===== NIVEL 2: SERVICIOS Y COMERCIO (13–24) =====
  ["Farmacia / Droguería", "💊", "pharmacy", "pharmacy / drugstore", "Salud"],
  ["Panadería", "🥖", "bakery", "bakery", "Comercio"],
  ["Cafetería", "☕", "cafe", "cafe / coffee shop", "Comida"],
  ["Centro comercial", "🛍️", "mall", "mall / shopping center", "Comercio"],
  ["Mercado / Plaza de mercado", "🧺", "market", "market", "Comercio"],
  ["Librería", "📖", "bookstore", "bookstore / bookshop", "Comercio"],
  ["Oficina de correos", "📮", "post-office", "post office", "Servicios"],
  ["Estación de policía", "🚓", "police-station", "police station", "Servicios"],
  ["Estación de bomberos", "🚒", "fire-station", "fire station", "Servicios"],
  ["Estación de gasolina", "⛽", "gas-station", "gas station", "Servicios"],
  ["Gimnasio", "🏋️", "gym", "gym", "Deporte"],
  ["Barbería / Peluquería", "💈", "barbershop", "barbershop / hair salon", "Servicios"],

  // ===== NIVEL 3: TRANSPORTE Y CULTURA (25–34) =====
  ["Aeropuerto", "✈️", "airport", "airport", "Transporte"],
  ["Terminal de buses", "🚌", "bus-station", "bus station", "Transporte"],
  ["Estación de tren", "🚆", "train-station", "train station", "Transporte"],
  ["Metro / Subterráneo", "🚇", "subway", "subway / metro", "Transporte"],
  ["Calle", "🛣️", "street", "street", "Ciudad"],
  ["Puente", "🌉", "bridge", "bridge", "Ciudad"],
  ["Parqueadero / Estacionamiento", "🅿️", "parking-lot", "parking lot", "Transporte"],
  ["Puerto", "⚓", "harbor", "harbor / port", "Transporte"],
  ["Teatro", "🎭", "theater", "theater / theatre", "Cultura"],
  ["Museo", "🏛️", "museum", "museum", "Cultura"],

  // ===== NIVEL 4: ENTRETENIMIENTO Y TRABAJO (35–42) =====
  ["Estadio", "🏟️", "stadium", "stadium", "Deporte"],
  ["Zoológico", "🦁", "zoo", "zoo", "Entretenimiento"],
  ["Playa", "🏖️", "beach", "beach", "Naturaleza"],
  ["Piscina", "🏊", "swimming-pool", "swimming pool / pool", "Deporte"],
  ["Parque de diversiones", "🎡", "amusement-park", "amusement park", "Entretenimiento"],
  ["Universidad", "🎓", "university", "university / college", "Educación"],
  ["Oficina", "🏢", "office", "office", "Trabajo"],
  ["Fábrica", "🏭", "factory", "factory", "Trabajo"],

  // ===== NIVEL 5: GEOGRAFÍA Y NATURALEZA (43–50) =====
  ["Ciudad", "🏙️", "city", "city", "Geografía"],
  ["Pueblo", "🏘️", "town", "town", "Geografía"],
  ["Aldea / Vereda", "🏡", "village", "village", "Geografía"],
  ["Granja / Finca", "🚜", "farm", "farm", "Campo"],
  ["Montaña", "⛰️", "mountain", "mountain", "Naturaleza"],
  ["Bosque", "🌲", "forest", "forest", "Naturaleza"],
  ["Río", "🏞️", "river", "river", "Naturaleza"],
  ["Isla", "🏝️", "island", "island", "Naturaleza"],
];

export const PLACES = RAW_PLACES.map(
  ([spanish, emoji, slug, english, category], index) => ({
    id: index + 1,
    spanish,
    emoji,
    image: `/images/places/${slug}.webp`,
    english,
    englishAccepted: parseAccepted(english),
    category,
  })
);