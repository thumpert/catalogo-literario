#!/usr/bin/env node
const fs = require('fs');

const catalogo = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

// Mapeamento de subjects para tags literárias
const subjectToTag = {
  'Literature': 'Literatura',
  'Fiction': 'Ficção',
  'Literary': 'Literário',
  'Novel': 'Romance',
  'Poetry': 'Poesia',
  'Drama': 'Drama',
  'Short Stories': 'Contos',
  'Autobiography': 'Autobiografia',
  'Biography': 'Biografia',
  'Memoir': 'Memória',
  'History': 'História',
  'Science Fiction': 'Ficção científica',
  'Fantasy': 'Fantasia',
  'Mystery': 'Mistério',
  'Thriller': 'Suspense',
  'Romance': 'Romance amoroso',
  'Horror': 'Horror',
  'Contemporary': 'Contemporâneo',
  'Historical': 'Histórico',
  'Experimental': 'Experimental',
  'Modernism': 'Modernismo',
  'LGBTQ': 'LGBTQIA+',
  'Feminist': 'Feminismo',
  'Political': 'Político',
  'Social': 'Crítica social',
  'Psychological': 'Psicológico',
  'Philosophical': 'Filosófico',
  'Essay': 'Ensaio',
  'Autofiction': 'Autoficção',
  'Crime': 'Crime',
  'Death': 'Existencialismo'
};

// Categorias de tags
const tagCategories = [
  'Literatura', 'Ficção', 'Literário', 'Romance', 'Poesia', 'Drama', 'Contos',
  'Autobiografia', 'Biografia', 'Memória', 'História',
  'Ficção científica', 'Fantasia', 'Mistério', 'Suspense', 'Romance amoroso',
  'Horror', 'Contemporâneo', 'Histórico', 'Experimental', 'Modernismo',
  'LGBTQIA+', 'Feminismo', 'Político', 'Crítica social',
  'Psicológico', 'Filosófico', 'Ensaio', 'Autoficção'
];

function gerarTags(livro) {
  let tags = new Set();
  
  // Tags baseadas em subjects
  if (livro.assuntos && Array.isArray(livro.assuntos)) {
    livro.assuntos.forEach(subject => {
      for (const [key, value] of Object.entries(subjectToTag)) {
        if (subject.toLowerCase().includes(key.toLowerCase())) {
          tags.add(value);
        }
      }
    });
  }
  
  // Se não tiver tags suficientes, adicionar padrões
  if (tags.size < 3) {
    // Padrão: Ficção + Contemporâneo + uma extra
    tags.add('Ficção');
    tags.add('Contemporâneo');
    if (livro.anoPublicacao >= 2024) tags.add('Lançamento');
  }
  
  return Array.from(tags).slice(0, 7); // Máximo 7 tags
}

function criarResenhaSimples(livro) {
  // Resenha baseada em padrões se não houver sinopse
  if (livro.sinopse && livro.sinopse.length > 20) {
    return livro.sinopse.substring(0, 200) + '...';
  }
  
  const autores = (livro.autores && livro.autores.length > 0) ? livro.autores[0] : 'O autor';
  const generos = livro.tags ? livro.tags.slice(0, 2).join(' e ') : 'obra literária';
  
  return `${autores} apresenta uma ${generos}. ${livro.titulo} é um trabalho que merece atenção do leitor contemporâneo.`;
}

let processados = 0;
for (const livro of catalogo.livros) {
  if (!livro.tags) {
    livro.tags = gerarTags(livro);
  }
  if (!livro.resenha) {
    livro.resenha = criarResenhaSimples(livro);
  }
  processados++;
}

console.log(`✅ ${processados} livros processados com tags e resenhas`);
console.log(`📚 Categorias de tags: ${tagCategories.length}`);

fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(catalogo, null, 2));
console.log('✓ Catálogo atualizado');

// Resumo
const comResenha = catalogo.livros.filter(l => l.resenha && l.resenha.length > 50).length;
const comTags = catalogo.livros.filter(l => l.tags && l.tags.length > 0).length;
console.log(`\n📊 Resumo:`);
console.log(`   Com resenha: ${comResenha}`);
console.log(`   Com tags: ${comTags}`);
