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
const RAW_NUMBERS = [
  // ===== NIVEL 1: DEL 0 AL 10 (1–11) =====
  ["Cero (0)", "0️⃣", "zero", "zero", "Del 0 al 10"],
  ["Uno (1)", "1️⃣", "one", "one", "Del 0 al 10"],
  ["Dos (2)", "2️⃣", "two", "two", "Del 0 al 10"],
  ["Tres (3)", "3️⃣", "three", "three", "Del 0 al 10"],
  ["Cuatro (4)", "4️⃣", "four", "four", "Del 0 al 10"],
  ["Cinco (5)", "5️⃣", "five", "five", "Del 0 al 10"],
  ["Seis (6)", "6️⃣", "six", "six", "Del 0 al 10"],
  ["Siete (7)", "7️⃣", "seven", "seven", "Del 0 al 10"],
  ["Ocho (8)", "8️⃣", "eight", "eight", "Del 0 al 10"],
  ["Nueve (9)", "9️⃣", "nine", "nine", "Del 0 al 10"],
  ["Diez (10)", "🔟", "ten", "ten", "Del 0 al 10"],

  // ===== NIVEL 2: DEL 11 AL 20 (12–21) =====
  ["Once (11)", "🔢", "eleven", "eleven", "Del 11 al 20"],
  ["Doce (12)", "🔢", "twelve", "twelve", "Del 11 al 20"],
  ["Trece (13)", "🔢", "thirteen", "thirteen", "Del 11 al 20"],
  ["Catorce (14)", "🔢", "fourteen", "fourteen", "Del 11 al 20"],
  ["Quince (15)", "🔢", "fifteen", "fifteen", "Del 11 al 20"],
  ["Dieciséis (16)", "🔢", "sixteen", "sixteen", "Del 11 al 20"],
  ["Diecisiete (17)", "🔢", "seventeen", "seventeen", "Del 11 al 20"],
  ["Dieciocho (18)", "🔢", "eighteen", "eighteen", "Del 11 al 20"],
  ["Diecinueve (19)", "🔢", "nineteen", "nineteen", "Del 11 al 20"],
  ["Veinte (20)", "🔢", "twenty", "twenty", "Del 11 al 20"],

  // ===== NIVEL 3: DECENAS Y CENTENA (22–29) =====
  ["Treinta (30)", "🔢", "thirty", "thirty", "Decenas"],
  ["Cuarenta (40)", "🔢", "forty", "forty", "Decenas"],
  ["Cincuenta (50)", "🔢", "fifty", "fifty", "Decenas"],
  ["Sesenta (60)", "🔢", "sixty", "sixty", "Decenas"],
  ["Setenta (70)", "🔢", "seventy", "seventy", "Decenas"],
  ["Ochenta (80)", "🔢", "eighty", "eighty", "Decenas"],
  ["Noventa (90)", "🔢", "ninety", "ninety", "Decenas"],
  ["Cien (100)", "💯", "one-hundred", "one hundred / a hundred", "Centenas"],

  // ===== NIVEL 4: COMPUESTOS Y GRANDES (30–40) =====
  ["Veintiuno (21)", "🔢", "twenty-one", "twenty-one", "Compuestos"],
  ["Veinticinco (25)", "🔢", "twenty-five", "twenty-five", "Compuestos"],
  ["Treinta y dos (32)", "🔢", "thirty-two", "thirty-two", "Compuestos"],
  ["Cuarenta y cinco (45)", "🔢", "forty-five", "forty-five", "Compuestos"],
  ["Cincuenta y ocho (58)", "🔢", "fifty-eight", "fifty-eight", "Compuestos"],
  ["Sesenta y cuatro (64)", "🔢", "sixty-four", "sixty-four", "Compuestos"],
  ["Setenta y tres (73)", "🔢", "seventy-three", "seventy-three", "Compuestos"],
  ["Ochenta y nueve (89)", "🔢", "eighty-nine", "eighty-nine", "Compuestos"],
  ["Noventa y nueve (99)", "🔢", "ninety-nine", "ninety-nine", "Compuestos"],
  ["Mil (1.000)", "🔢", "one-thousand", "one thousand / a thousand", "Grandes"],
  ["Un millón (1.000.000)", "🔢", "one-million", "one million / a million", "Grandes"],

  // ===== NIVEL 5: ORDINALES DEL 1.º AL 10.º (41–50) =====
  ["Primero (1.º)", "🥇", "first", "first", "Ordinales"],
  ["Segundo (2.º)", "🥈", "second", "second", "Ordinales"],
  ["Tercero (3.º)", "🥉", "third", "third", "Ordinales"],
  ["Cuarto (4.º)", "🏅", "fourth", "fourth", "Ordinales"],
  ["Quinto (5.º)", "🏅", "fifth", "fifth", "Ordinales"],
  ["Sexto (6.º)", "🏅", "sixth", "sixth", "Ordinales"],
  ["Séptimo (7.º)", "🏅", "seventh", "seventh", "Ordinales"],
  ["Octavo (8.º)", "🏅", "eighth", "eighth", "Ordinales"],
  ["Noveno (9.º)", "🏅", "ninth", "ninth", "Ordinales"],
  ["Décimo (10.º)", "🏅", "tenth", "tenth", "Ordinales"],
];

export const NUMBERS = RAW_NUMBERS.map(
  ([spanish, emoji, slug, english, category], index) => ({
    id: index + 1,
    spanish,
    emoji,
    image: `/images/numbers/${slug}.webp`,
    english,
    englishAccepted: parseAccepted(english),
    category,
  })
);