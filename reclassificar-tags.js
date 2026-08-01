#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

const CATEGORIES = {
  'Ficção': ['romance', 'novel', 'novela', 'conto', 'story', 'fictional', 'literário', 'literature'],
  'Mistério/Suspense': ['mistério', 'thriller', 'mystery', 'suspense', 'crime', 'investigação', 'assassinato'],
  'Ficção Científica': ['ficção científica', 'sci-fi', 'science fiction', 'futurista', 'espacial', 'cyberpunk', 'distópico'],
  'Fantasia': ['fantasia', 'fantasy', 'magia', 'mágico', 'sobrenatural', 'dragão', 'feitiçaria'],
  'Histórico': ['histórico', 'história', 'histórica', 'passado', 'época', 'guerra', 'século'],
  'Poesia': ['poesia', 'poetry', 'poema', 'verso', 'lírico'],
  'Ensaio/Não-ficção': ['ensaio', 'essay', 'análise', 'estudo', 'teoria', 'filosofia', 'crítica', 'não-ficção'],
  'Autobiografia/Memória': ['autobiografia', 'memória', 'biography', 'biografía', 'diário', 'testemunho'],
  'Referência/Técnico': ['dicionário', 'enciclopédia', 'técnico', 'guia', 'manual', 'reference', 'técnica'],
  'Religião': ['religião', 'theology', 'teologia', 'deus', 'divino', 'espiritual', 'sagrado', 'bíblia', 'fé'],
  'Arte': ['arte', 'pintura', 'escultura', 'design', 'arquitetura', 'música', 'dança', 'performance'],
  'Drama': ['drama', 'teatro', 'peça', 'dramático', 'tragédia', 'comédia'],
  'Infantil': ['infantil', 'children', 'criança', 'kids', 'jovem adulto', 'young adult'],
  'Política': ['política', 'politics', 'político', 'governo', 'poder', 'eleitoral'],
  'Economia': ['economia', 'economics', 'negócio', 'business', 'mercado', 'financeiro'],
  'Psicologia': ['psicologia', 'psychology', 'mente', 'comportamento', 'mental'],
  'Saúde': ['saúde', 'health', 'medicina', 'médico', 'doença', 'bem-estar'],
  'Natureza': ['natureza', 'nature', 'ambiente', 'ecologia', 'animal', 'botânica']
};

console.log('🔍 RECLASSIFICANDO TAGS COM BASE NA SINOPSE\n');

let processados = 0;
let alterados = 0;
const erros = [];

data.livros = data.livros.map((livro, idx) => {
  if (!livro.sinopse && !livro.resenha) {
    return livro;
  }

  const texto = (livro.sinopse || livro.resenha || '').toLowerCase();

  if (texto.length < 50) {
    return livro;
  }

  // Classificar automaticamente
  const novasTags = new Set();

  Object.entries(CATEGORIES).forEach(([categoria, keywords]) => {
    const match = keywords.some(k => texto.includes(k));
    if (match) {
      novasTags.add(categoria);
    }
  });

  // Se não encontrou nada, deixar vazio
  if (novasTags.size === 0) {
    // Tentar classificar por idioma/origem
    if (texto.includes('brasil') || texto.includes('brazilian')) novasTags.add('Brasil');
    if (texto.includes('japan') || texto.includes('japonês')) novasTags.add('Ficção');
  }

  const novasTagsArray = Array.from(novasTags).sort();
  const tagsAnteriores = (livro.tags || []).join(' | ');
  const novasTagsStr = novasTagsArray.join(' | ');

  // Comparar com antigas
  if (tagsAnteriores !== novasTagsStr && livro.tags && livro.tags.length > 0) {
    console.log(`\n📖 ${livro.titulo.substring(0, 50)}`);
    console.log(`   ❌ Antes: ${tagsAnteriores || '(vazio)'}`);
    console.log(`   ✅ Depois: ${novasTagsStr || '(vazio)'}`);
    alterados++;
  }

  livro.tags = novasTagsArray;
  processados++;

  if (processados % 100 === 0) {
    console.log(`\n⏳ Processados: ${processados}/${data.livros.length}`);
  }

  return livro;
});

console.log(`\n\n✅ RESUMO`);
console.log(`Total processados: ${processados}`);
console.log(`Livros com tags alteradas: ${alterados}`);

fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));
console.log('\n✅ Catálogo reclassificado e salvo!');
