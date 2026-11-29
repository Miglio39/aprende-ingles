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
const RAW_PROFESSIONS = [
  // ===== NIVEL 1: MUY COMUNES (1–12) =====
  ["Médico / Doctor", "🩺", "doctor", "doctor", "Salud"],
  ["Enfermero / Enfermera", "👩‍⚕️", "nurse", "nurse", "Salud"],
  ["Profesor / Maestro", "👩‍🏫", "teacher", "teacher", "Educación"],
  ["Estudiante", "🎓", "student", "student", "Educación"],
  ["Cocinero / Chef", "👨‍🍳", "chef", "chef / cook", "Gastronomía"],
  ["Policía", "👮", "police-officer", "police officer / policeman", "Seguridad"],
  ["Bombero", "👨‍🚒", "firefighter", "firefighter / fireman", "Seguridad"],
  ["Conductor / Chofer", "🚗", "driver", "driver", "Transporte"],
  ["Granjero / Agricultor", "👨‍🌾", "farmer", "farmer", "Campo"],
  ["Cantante", "🎤", "singer", "singer", "Arte"],
  ["Actor / Actriz", "🎭", "actor", "actor / actress", "Arte"],
  ["Mesero / Camarero", "🍽️", "waiter", "waiter / waitress", "Servicio"],

  // ===== NIVEL 2: OFICIOS Y SERVICIOS (13–24) =====
  ["Odontólogo / Dentista", "🦷", "dentist", "dentist", "Salud"],
  ["Veterinario", "🐾", "vet", "vet / veterinarian", "Salud"],
  ["Mecánico", "🔧", "mechanic", "mechanic", "Oficios"],
  ["Carpintero", "🪚", "carpenter", "carpenter", "Oficios"],
  ["Plomero / Fontanero", "🪠", "plumber", "plumber", "Oficios"],
  ["Electricista", "⚡", "electrician", "electrician", "Oficios"],
  ["Pintor", "🎨", "painter", "painter", "Oficios y Arte"],
  ["Panadero", "🥖", "baker", "baker", "Gastronomía"],
  ["Carnicero", "🥩", "butcher", "butcher", "Comercio"],
  ["Peluquero / Estilista", "💇", "hairdresser", "hairdresser / barber", "Servicio"],
  ["Cajero", "🧾", "cashier", "cashier", "Comercio"],
  ["Personal de limpieza", "🧹", "cleaner", "cleaner", "Servicio"],

  // ===== NIVEL 3: OFICINA, NEGOCIOS Y LEYES (25–36) =====
  ["Ingeniero", "👷", "engineer", "engineer", "Ingeniería"],
  ["Arquitecto", "📐", "architect", "architect", "Construcción"],
  ["Abogado", "⚖️", "lawyer", "lawyer / attorney", "Leyes"],
  ["Juez", "👨‍⚖️", "judge", "judge", "Leyes"],
  ["Contador", "🧮", "accountant", "accountant", "Negocios"],
  ["Gerente", "💼", "manager", "manager", "Negocios"],
  ["Secretario / Secretaria", "📋", "secretary", "secretary", "Oficina"],
  ["Recepcionista", "🛎️", "receptionist", "receptionist", "Oficina"],
  ["Vendedor", "🛍️", "salesperson", "salesperson / seller", "Comercio"],
  ["Empresario / Emprendedor", "📈", "entrepreneur", "entrepreneur / businessman", "Negocios"],
  ["Guardia de seguridad", "🛡️", "security-guard", "security guard", "Seguridad"],
  ["Repartidor / Domiciliario", "📦", "delivery-driver", "delivery driver / courier", "Transporte"],

  // ===== NIVEL 4: CIENCIA, TECNOLOGÍA Y MEDIOS (37–48) =====
  ["Programador", "💻", "programmer", "programmer / developer", "Tecnología"],
  ["Diseñador", "🖌️", "designer", "designer", "Creatividad"],
  ["Fotógrafo", "📷", "photographer", "photographer", "Medios"],
  ["Periodista", "📰", "journalist", "journalist / reporter", "Medios"],
  ["Escritor", "✍️", "writer", "writer / author", "Arte"],
  ["Músico", "🎸", "musician", "musician", "Arte"],
  ["Bailarín", "💃", "dancer", "dancer", "Arte"],
  ["Científico", "🔬", "scientist", "scientist", "Ciencia"],
  ["Farmacéutico", "💊", "pharmacist", "pharmacist", "Salud"],
  ["Psicólogo", "🧠", "psychologist", "psychologist", "Salud"],
  ["Bibliotecario", "📚", "librarian", "librarian", "Educación"],
  ["Traductor", "🌐", "translator", "translator", "Idiomas"],

  // ===== NIVEL 5: ESPECIALIZADOS Y TRANSPORTE (49–60) =====
  ["Piloto", "✈️", "pilot", "pilot", "Transporte"],
  ["Auxiliar de vuelo / Azafata", "🛫", "flight-attendant", "flight attendant", "Transporte"],
  ["Soldado", "🪖", "soldier", "soldier", "Defensa"],
  ["Astronauta", "👨‍🚀", "astronaut", "astronaut", "Ciencia"],
  ["Cirujano", "🏥", "surgeon", "surgeon", "Salud"],
  ["Paramédico", "🚑", "paramedic", "paramedic", "Salud"],
  ["Entrenador", "🏋️", "coach", "coach / trainer", "Deporte"],
  ["Atleta / Deportista", "🏅", "athlete", "athlete", "Deporte"],
  ["Jardinero", "🌱", "gardener", "gardener", "Oficios"],
  ["Sastre / Modista", "🧵", "tailor", "tailor", "Oficios"],
  ["Obrero de construcción", "🏗️", "construction-worker", "construction worker / builder", "Construcción"],
  ["Guía turístico", "🗺️", "tour-guide", "tour guide", "Turismo"],
];

export const PROFESSIONS = RAW_PROFESSIONS.map(
  ([spanish, emoji, slug, english, category], index) => ({
    id: index + 1,
    spanish,
    emoji,
    image: `/images/professions/${slug}.webp`,
    english,
    englishAccepted: parseAccepted(english),
    category,
  })
);