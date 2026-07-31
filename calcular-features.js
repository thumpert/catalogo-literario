const fs = require('fs');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));
const livros = data.livros;

console.log('📊 Calculando 8 Features Estratégicas...\n');

// ========================================
// 1. SCORE DE POTENCIAL
// ========================================
console.log('1️⃣ Calculando Score de Potencial...');

const premiosScore = {
  'Premio Strega': 5,
  'Man Booker Prize': 5,
  'Deutscher Buchpreis': 4,
  'Prix Goncourt': 4,
  'Premio Alfaguara': 4,
  'Premio Herralde': 3,
  'Prêmio Machado de Assis': 3,
  'Prêmio Camões': 3,
  'National Book Award': 4,
  'Costa Book Awards': 3
};

const paisesScore = {
  'Itália': 5,
  'Espanha': 4.5,
  'Francia': 4,
  'Germany': 4,
  'Reino Unido': 3.5,
  'Brasil': 3,
  'Rusia': 3.5,
  'Polonia': 3,
  'Suecia': 3,
  'Noruega': 3,
  'Dinamarca': 3
};

livros.forEach(livro => {
  let score = 3; // Base

  // Prêmio (+0 a +2)
  if (livro.premio) {
    const premioScore = premiosScore[livro.premio] || 2;
    score += (premioScore / 5) * 2;
  }

  // País (+0 a +1)
  const paisScore = paisesScore[livro.pais] || 2.5;
  score += (paisScore / 5) * 1;

  // Capas (+0 a +0.5)
  if (livro.capa_url) score += 0.5;

  // Tags/Gênero análise
  const tags = livro.tags || [];
  const highValueTags = ['Ficção', 'Literary', 'Psychological', 'Crime', 'Historical'];
  const hasHighValue = tags.some(t => highValueTags.some(h => t.includes(h)));
  if (hasHighValue) score += 0.3;

  livro.scoreOferta = Math.round(score * 10) / 10; // 0-5
});

console.log('   ✅ Score de Potencial calculado (0-5)');

// ========================================
// 2. MATRIZ: EDITORA × PAÍS × GÊNERO
// ========================================
console.log('2️⃣ Criando Matriz de Sucesso...');

const matrizEditora = {};
livros.forEach(livro => {
  const e = livro.editora || 'Desconhecida';
  const p = livro.pais || 'Desconhecido';
  const g = (livro.tags && livro.tags[0]) || 'Outro';

  const key = `${e}|${p}|${g}`;
  if (!matrizEditora[key]) {
    matrizEditora[key] = { total: 0, premiados: 0, editora: e, pais: p, genero: g };
  }
  matrizEditora[key].total++;
  if (livro.premio) matrizEditora[key].premiados++;
});

const matrizArray = Object.values(matrizEditora)
  .filter(m => m.total >= 2)
  .map(m => ({
    ...m,
    taxa: ((m.premiados / m.total) * 100).toFixed(1)
  }))
  .sort((a, b) => b.premiados - a.premiados);

data.matrizSucesso = matrizArray;
console.log(`   ✅ ${matrizArray.length} combinações de Editora×País×Gênero`);

// ========================================
// 3. RECOMENDADOR: SIMILARES
// ========================================
console.log('3️⃣ Criando Matriz de Similaridade...');

function calcularSimilaridade(livro1, livro2) {
  if (livro1.titulo === livro2.titulo) return 0;

  let score = 0;

  // Mesmo prêmio (+3)
  if (livro1.premio && livro1.premio === livro2.premio) score += 3;

  // Mesmo país (+1.5)
  if (livro1.pais === livro2.pais) score += 1.5;

  // Tags similares (+2)
  const tags1 = livro1.tags || [];
  const tags2 = livro2.tags || [];
  const intersection = tags1.filter(t => tags2.includes(t)).length;
  score += intersection * 0.5;

  // Mesmo idioma (+0.5)
  if (livro1.idioma === livro2.idioma) score += 0.5;

  return score;
}

livros.forEach(livro => {
  const similares = livros
    .map(outro => ({ livro: outro, score: calcularSimilaridade(livro, outro) }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(s => s.livro.titulo);

  livro.similares = similares;
});

console.log('   ✅ Matriz de similaridade calculada');

// ========================================
// 4. PERFIL DE EDITORA
// ========================================
console.log('4️⃣ Criando Perfis de Editora...');

const editoras = {};
livros.forEach(livro => {
  const e = livro.editora || 'Desconhecida';
  if (!editoras[e]) {
    editoras[e] = {
      total: 0,
      premiados: 0,
      paises: new Set(),
      tags: new Set(),
      livros: []
    };
  }
  editoras[e].total++;
  editoras[e].paises.add(livro.pais);
  (livro.tags || []).forEach(t => editoras[e].tags.add(t));
  editoras[e].livros.push(livro.titulo);

  if (livro.premio) editoras[e].premiados++;
});

const perfilEditoras = Object.entries(editoras).map(([nome, data]) => ({
  nome,
  total: data.total,
  premiados: data.premiados,
  taxa: ((data.premiados / data.total) * 100).toFixed(1),
  paises: Array.from(data.paises),
  tagsPrincipais: Array.from(data.tags).slice(0, 5),
  topLivros: data.livros.slice(0, 3)
}));

data.perfilEditoras = perfilEditoras;
console.log(`   ✅ ${perfilEditoras.length} perfis de editora criados`);

// ========================================
// 5. MAPA DE TENDÊNCIAS
// ========================================
console.log('5️⃣ Criando Mapa de Tendências...');

const tendencias = {};
livros.forEach(livro => {
  const ano = livro.anoPremio || livro.anoPublicacao || 2024;
  if (!tendencias[ano]) tendencias[ano] = { total: 0, premiados: 0 };
  tendencias[ano].total++;
  if (livro.premio) tendencias[ano].premiados++;
});

data.mapaTendencias = Object.entries(tendencias)
  .map(([ano, data]) => ({
    ano: parseInt(ano),
    total: data.total,
    premiados: data.premiados,
    taxa: ((data.premiados / data.total) * 100).toFixed(1)
  }))
  .sort((a, b) => a.ano - b.ano);

console.log('   ✅ Tendências calculadas');

// ========================================
// 6. ANÁLISE DE CO-AUTORIA
// ========================================
console.log('6️⃣ Analisando Co-autoria e Relacionamentos...');

const autorEditoras = {};
livros.forEach(livro => {
  (livro.autores || []).forEach(autor => {
    if (!autorEditoras[autor]) {
      autorEditoras[autor] = new Set();
    }
    autorEditoras[autor].add(livro.editora);
  });
});

const coAutoria = Object.entries(autorEditoras)
  .filter(([_, editoras]) => editoras.size > 1)
  .map(([autor, editoras]) => ({
    autor,
    editoras: Array.from(editoras)
  }));

data.coAutoria = coAutoria;
console.log(`   ✅ ${coAutoria.length} autores em múltiplas editoras`);

// ========================================
// 7. FILTRO "ESTÁ NO BRASIL?"
// ========================================
console.log('7️⃣ Adicionando Badge Brasil...');

livros.forEach(livro => {
  // Lógica simples: se país = Brasil, marca como traduzido
  livro.estaNoBrasil = livro.pais === 'Brasil';
  livro.oportunidade = !livro.estaNoBrasil && livro.scoreOferta >= 3.5;
});

console.log('   ✅ Badge Brasil adicionado');

// ========================================
// 8. COMPARADOR DE EDITORAS
// ========================================
console.log('8️⃣ Preparando Comparador de Editoras...');

data.comparadorEditoras = perfilEditoras
  .sort((a, b) => b.total - a.total)
  .slice(0, 10)
  .map(e => ({
    nome: e.nome,
    total: e.total,
    premiados: e.premiados,
    taxa: parseFloat(e.taxa),
    mediaScore: (livros.filter(l => l.editora === e.nome)
      .reduce((sum, l) => sum + (l.scoreOferta || 0), 0) / e.total).toFixed(2)
  }));

console.log('   ✅ Comparador preparado');

// ========================================
// SALVAR DADOS
// ========================================
fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));

console.log('\n✅ Todas as 8 features calculadas!');
console.log('\n📊 RESUMO:');
console.log(`   ✓ Scores de Potencial: ${livros.filter(l => l.scoreOferta >= 4).length} livros com Score 4+`);
console.log(`   ✓ Matriz de Sucesso: ${matrizArray.length} combinações`);
console.log(`   ✓ Similares: Calculados para ${livros.filter(l => l.similares && l.similares.length > 0).length} livros`);
console.log(`   ✓ Perfis de Editora: ${perfilEditoras.length}`);
console.log(`   ✓ Tendências: ${data.mapaTendencias.length} anos`);
console.log(`   ✓ Co-autoria: ${coAutoria.length} autores em múltiplas editoras`);
console.log(`   ✓ Oportunidades Brasil: ${livros.filter(l => l.oportunidade).length} livros`);
console.log(`   ✓ Top Editoras: ${data.comparadorEditoras.length}`);
