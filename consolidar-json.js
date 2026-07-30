const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

const mapeamento = {
  "Crime": ["Crime", "Crime & Mystery", "Criminal Law", "Criminal Procedure", "Criminology", "Police Procedurals", "Murder", "True Crime"],
  "History": ["History", "History & Criticism", "History & Philosophy", "History & Schools of Thought", "History & Surveys", "History & Theory", "Historiography", "Historical Study & Educational Resources"],
  "Business": ["Business", "Business & Money", "Business Culture", "Business Development & Entrepreneurship", "Business School Guides", "Consulting", "Corporate Governance", "Management", "Management & Leadership", "Marketing", "Marketing & Sales", "Entrepreneurship"],
  "Art": ["Art", "Art Movements", "Artists' Books", "Artists, Architects & Photographers", "European Art", "Painting", "Photography", "Photography & Video", "Photojournalism"],
  "Science": ["Science", "Science & Math", "Computer Science", "Computers & Technology", "Physics", "Chemistry", "Electromagnetism", "Quantum Theory", "Nuclear Physics", "Biology", "Biological Sciences", "Earth Sciences", "Natural History"],
  "Death": ["Death", "Death & Grief", "Death, Grief & Bereavement", "Death, Grief, Bereavement"],
  "History (Alternative)": ["Alternate History", "Alternative History"],
  "Family": ["Family & Relationships", "Family Law", "Family Life", "Family Relationships", "Family Saga"],
  "Travel": ["Travel", "Travel Maps", "Travel Writing", "Travelers & Explorers", "Tourist Destinations & Museums"],
  "Cooking": ["Cooking", "Cooking Education & Reference", "Cookbooks, Food & Wine", "Baking", "Appetizers", "Main Courses & Side Dishes", "Salads", "Soups & Stews", "Sauces & Toppings", "Bread", "Breakfast", "Brunch", "Burgers & Sandwiches", "Casseroles", "Cocktails & Mixed Drinks", "Juices & Smoothies", "Pizza", "Quick & Easy", "Special Diet", "Beverages & Wine"],
  "Psychology": ["Psychology", "Clinical Psychology", "Psychoanalysis", "Psychotherapy", "Self-Help & Psychology", "Mental & Spiritual Healing", "Depression & Mental Health"],
  "Law": ["Law", "Law & Crime", "Law Practice", "Civil Law", "Administrative Law", "Legal", "Legal History", "Criminal Law", "Criminal Procedure", "Family Law", "Alternative Dispute Resolution", "Arbitration, Negotiation & Mediation"],
  "Religion": ["Religion", "Religion & Spirituality", "Religion, Politics & State", "Religions", "Religious", "Religious Fiction", "Religious Groups Studies", "Religious Intolerance & Persecution", "Religious Studies", "Buddhism", "Christianity", "Christian Books & Bibles", "Christian Living", "Judaism", "Jewish", "Taoism", "Tao Te Ching", "New Age & Spirituality", "Sacred Writings", "Bible Study & Reference", "Bibles", "Other Eastern Religions & Sacred Texts", "Other Religions, Practices & Sacred Texts", "Atheism", "Divination", "Meditation", "Mysticism", "Chakras", "Yoga"],
  "LGBTQ+": ["LGBTQ+", "LGBTQ+ Books", "LGBTQ+ Graphic Novels", "LGBTQ+ Romance", "Gay", "Gay men", "Gay men, fiction", "Fiction, gay"],
  "Education": ["Education & Teaching", "Education Theory", "Educational & Nonfiction", "Schools & Teaching", "Early Learning", "Reading Skills", "Language Arts", "Language Arts & Disciplines", "Language Study & Reference", "Higher & Continuing Education", "Language"],
  "Mystery": ["Mysteries & Detectives", "Mystery", "Mystery & Detective", "International Mystery & Crime", "Amateur Sleuths", "Private Investigators", "Traditional Detectives", "Women Sleuths", "Personal & Private Investigations"],
  "Graphic Novels": ["Comics & Graphic Novels", "Graphic Novels", "LGBTQ+ Graphic Novels"],
  "Sports": ["Sports & Outdoors", "Individual Sports", "Children's & Youth Sports", "Children's Sports", "Soccer", "Martial Arts", "Wrestling", "Hunting", "Hunting & Fishing"],
  "Women": ["Women", "Women Authors", "Women Sleuths", "Women's Adventure", "Women's Fiction", "Girls & Women", "Mothers & Children", "Single Women", "Sisters", "Contemporary Women"],
  "Literature": ["Literature & Fiction", "Literary", "Literary Collections", "Literary Criticism", "Literary Figures", "World Literature", "Poetry", "Short Stories", "Short Stories & Anthologies", "Short Stories (single author)", "Short Story Collections", "Essays", "Essays & Correspondence", "Essays & Travelogues", "Fiction", "Fiction, general", "Classics"],
  "Philosophy": ["Philosophy", "Free Will & Determinism", "Consciousness & Thought", "Ethics & Moral Philosophy", "Ethics & Morality", "Epistemology", "Metaphysics", "Metaphysical & Visionary", "Semiotics & Theory"],
  "Relationships": ["Relationships", "Dating", "Marriage", "Marriage & Divorce", "Marriage & Family", "Divorce & Separation", "Parenting & Relationships", "Family & Relationships"],
  "Theater": ["Dance, Theater & Musicals", "Theater", "Dramas & Plays", "Monologues & Scenes", "Screenwriting"],
  "Music": ["Music", "Musical Genres", "Composers & Musicians", "Theory, Composition & Performance"],
  "Medicine": ["Medicine", "Medical", "Medical Books", "Internal Medicine", "Small Animal Medicine", "Veterinary Medicine", "Health", "Health & Fitness", "Health, Fitness & Dieting", "Personal Health", "Disease & Health Issues", "Anatomy", "Physiology"],
  "Environmental": ["Environment", "Environmental Economics", "Environmental Policy", "Environmental Science", "Environmentalism", "Sustainability & Green Design", "Sustainable Development", "Conservation", "Nature & Ecology", "Nature & the Environment"],
  "Social Issues": ["Social Issues", "Social History", "Discrimination", "Diversity & Inclusion", "Immigration", "Violence in Society", "Human Rights", "Ethnic Studies"],
  "Fantasy": ["Fantasy", "Science Fiction & Fantasy", "Low Fantasy", "Sword & Sorcery", "Magic Studies", "Dragons & Mythical Creatures", "Dragons, Unicorns & Mythical", "Magical Realism"],
  "Horror": ["Horror", "Dark Romance", "Dark Humor", "Gothic", "Paranormal", "Paranormal & Urban", "Occult & Paranormal", "Supernatural"],
  "Romance": ["Romance", "Romantic", "Romantic Comedy", "Romantic Suspense", "Love & Romance", "Love & Loss", "Dark Romance", "Romantasy"],
  "Adventure": ["Adventure", "Action & Adventure", "Sea Adventures", "Sea Stories", "Men's Adventure"],
  "Thriller": ["Thrillers", "Thrillers & Suspense", "Mystery, Thriller & Suspense", "Psychological Thrillers", "Technothrillers", "Suspense"]
};

// Inverter o mapeamento para fazer lookup rápido
const inverseMapeamento = {};
for (const [novo, antigos] of Object.entries(mapeamento)) {
  antigos.forEach(antigo => {
    inverseMapeamento[antigo] = novo;
  });
}

console.log('📊 Consolidando assuntos...');
console.log(`Mapeamento: ${Object.keys(inverseMapeamento).length} assuntos antigos`);

// Aplicar consolidação
data.livros.forEach(livro => {
  if (livro.assuntos && livro.assuntos.length > 0) {
    livro.assuntos = livro.assuntos
      .map(a => inverseMapeamento[a] || a)
      .filter((v, i, arr) => arr.indexOf(v) === i); // Remover duplicatas
  }
});

// Extrair novos assuntos únicos
const novosAssuntos = new Set();
data.livros.forEach(livro => {
  (livro.assuntos || []).forEach(a => novosAssuntos.add(a));
});

fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));

console.log(`✅ JSON consolidado!`);
console.log(`📌 Novos assuntos únicos: ${novosAssuntos.size}`);
