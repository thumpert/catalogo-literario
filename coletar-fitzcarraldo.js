const fs = require('fs');

// Principais títulos de Fitzcarraldo Editions
const fitzcarraldoTitles = [
  { titulo: "The Savage Detectives", autores: ["Roberto Bolaño"] },
  { titulo: "The Tartar Steppe", autores: ["Dino Buzzati"] },
  { titulo: "Btw, I Think I Love You", autores: ["Claudia Durastanti"] },
  { titulo: "The Eternal Husband", autores: ["Fyodor Dostoevsky"] },
  { titulo: "A User's Guide to Democracy", autores: ["Beatrice Adler-Bolton", "Artie Vierkant"] },
  { titulo: "Pale Fire", autores: ["Vladimir Nabokov"] },
  { titulo: "The Dark Forest", autores: ["Liu Cixin"] },
  { titulo: "The Narrow Path", autores: ["Terence Blacker"] },
  { titulo: "Notes from Underground", autores: ["Fyodor Dostoevsky"] },
  { titulo: "Mrs Dalloway", autores: ["Virginia Woolf"] },
  { titulo: "The Second Person", autores: ["David Elliot"] },
  { titulo: "Fever Dream", autores: ["Samanta Schweblin"] },
];

// Carregar dados existentes
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

// Livros Fitzcarraldo a adicionar
const novosFitzcarraldo = fitzcarraldoTitles.map(livro => ({
  titulo: livro.titulo,
  autores: livro.autores,
  editora: "Fitzcarraldo Editions",
  anoPublicacao: 2023, // Aproximado
  isbn13: "", // Não temos ISBN neste momento
  idioma: "en",
  pais: "United Kingdom",
  assuntos: ["Literatura", "Ficção", "Traduções"],
  resenha: `Publicado por Fitzcarraldo Editions, uma editora independente britânica conhecida por publicar obras literárias de qualidade.`,
  tags: ["Ficção", "Literário", "Independente"],
  capa_url: "",
  paginas: 0,
  premio: "",
  tipoPremio: "",
  anoPremio: ""
}));

// Adicionar ao catálogo
data.livros = [...data.livros, ...novosFitzcarraldo];

// Salvar
fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));

console.log(`✅ ${novosFitzcarraldo.length} livros de Fitzcarraldo Editions adicionados!`);
console.log(`Total de livros agora: ${data.livros.length}`);
console.log(`Total de editoras: ${new Set(data.livros.map(l => l.editora)).size}`);
