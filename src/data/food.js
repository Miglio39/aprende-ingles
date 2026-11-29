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
const RAW_FOOD = [
  // ===== NIVEL 1: BÁSICOS Y BEBIDAS (1–12) =====
  ["Agua", "💧", "water", "water", "Bebidas"],
  ["Leche", "🥛", "milk", "milk", "Bebidas"],
  ["Café", "☕", "coffee", "coffee", "Bebidas"],
  ["Té", "🍵", "tea", "tea", "Bebidas"],
  ["Jugo / Zumo", "🧃", "juice", "juice", "Bebidas"],
  ["Gaseosa / Refresco", "🥤", "soda", "soda / soft drink", "Bebidas"],
  ["Pan", "🍞", "bread", "bread", "Básicos"],
  ["Arroz", "🍚", "rice", "rice", "Básicos"],
  ["Huevo", "🥚", "egg", "egg", "Básicos"],
  ["Queso", "🧀", "cheese", "cheese", "Lácteos"],
  ["Mantequilla", "🧈", "butter", "butter", "Lácteos"],
  ["Sopa", "🍲", "soup", "soup", "Platos"],

  // ===== NIVEL 2: FRUTAS (13–24) =====
  ["Manzana", "🍎", "apple", "apple", "Frutas"],
  ["Banano / Plátano", "🍌", "banana", "banana", "Frutas"],
  ["Naranja", "🍊", "orange", "orange", "Frutas"],
  ["Fresa", "🍓", "strawberry", "strawberry", "Frutas"],
  ["Uvas", "🍇", "grapes", "grapes / grape", "Frutas"],
  ["Sandía", "🍉", "watermelon", "watermelon", "Frutas"],
  ["Piña", "🍍", "pineapple", "pineapple", "Frutas"],
  ["Mango", "🥭", "mango", "mango", "Frutas"],
  ["Limón", "🍋", "lemon", "lemon / lime", "Frutas"],
  ["Pera", "🍐", "pear", "pear", "Frutas"],
  ["Durazno / Melocotón", "🍑", "peach", "peach", "Frutas"],
  ["Aguacate", "🥑", "avocado", "avocado", "Frutas"],

  // ===== NIVEL 3: VERDURAS Y VEGETALES (25–36) =====
  ["Tomate", "🍅", "tomato", "tomato", "Verduras"],
  ["Papa / Patata", "🥔", "potato", "potato", "Verduras"],
  ["Zanahoria", "🥕", "carrot", "carrot", "Verduras"],
  ["Cebolla", "🧅", "onion", "onion", "Verduras"],
  ["Ajo", "🧄", "garlic", "garlic", "Verduras"],
  ["Lechuga", "🥬", "lettuce", "lettuce", "Verduras"],
  ["Brócoli", "🥦", "broccoli", "broccoli", "Verduras"],
  ["Maíz / Mazorca", "🌽", "corn", "corn", "Verduras"],
  ["Pepino", "🥒", "cucumber", "cucumber", "Verduras"],
  ["Pimentón / Pimiento", "🫑", "pepper", "pepper / bell pepper", "Verduras"],
  ["Champiñón / Hongo", "🍄", "mushroom", "mushroom", "Verduras"],
  ["Frijoles / Judías", "🫘", "beans", "beans", "Granos"],

  // ===== NIVEL 4: PROTEÍNAS Y PLATOS (37–48) =====
  ["Pollo", "🍗", "chicken", "chicken", "Proteínas"],
  ["Carne de res", "🥩", "meat", "meat / beef", "Proteínas"],
  ["Pescado", "🐟", "fish", "fish", "Proteínas"],
  ["Carne de cerdo", "🥓", "pork", "pork", "Proteínas"],
  ["Jamón", "🍖", "ham", "ham", "Proteínas"],
  ["Salchicha", "🌭", "sausage", "sausage", "Proteínas"],
  ["Ensalada", "🥗", "salad", "salad", "Platos"],
  ["Pasta / Espagueti", "🍝", "pasta", "pasta / spaghetti", "Platos"],
  ["Pizza", "🍕", "pizza", "pizza", "Comida rápida"],
  ["Hamburguesa", "🍔", "hamburger", "hamburger / burger", "Comida rápida"],
  ["Sándwich", "🥪", "sandwich", "sandwich", "Comida rápida"],
  ["Papas fritas", "🍟", "french-fries", "french fries / fries", "Comida rápida"],

  // ===== NIVEL 5: DESAYUNO, CONDIMENTOS Y POSTRES (49–60) =====
  ["Cereal", "🥣", "cereal", "cereal", "Desayuno"],
  ["Panqueque", "🥞", "pancake", "pancake / pancakes", "Desayuno"],
  ["Yogur", "🥛", "yogurt", "yogurt", "Lácteos"],
  ["Miel", "🍯", "honey", "honey", "Condimentos"],
  ["Sal", "🧂", "salt", "salt", "Condimentos"],
  ["Azúcar", "🍬", "sugar", "sugar", "Condimentos"],
  ["Aceite", "🫗", "oil", "oil", "Condimentos"],
  ["Pastel / Torta", "🎂", "cake", "cake", "Postres"],
  ["Galleta", "🍪", "cookie", "cookie / biscuit", "Postres"],
  ["Helado", "🍦", "ice-cream", "ice cream", "Postres"],
  ["Chocolate", "🍫", "chocolate", "chocolate", "Postres"],
  ["Dona / Rosquilla", "🍩", "donut", "donut / doughnut", "Postres"],
];

export const FOOD = RAW_FOOD.map(
  ([spanish, emoji, slug, english, category], index) => ({
    id: index + 1,
    spanish,
    emoji,
    image: `/images/food/${slug}.webp`,
    english,
    englishAccepted: parseAccepted(english),
    category,
  })
);