#!/usr/bin/env node
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

console.log('📊 Gerando HTML com clique em autores...');

const livrosMin = data.livros.map(l => ({
  t: l.titulo,
  a: l.autores || [],
  e: l.editora,
  y: l.anoPublicacao,
  i: l.isbn13,
  l: l.idioma,
  p: l.pais?.pais || '?',
  as: l.assuntos || [],
  r: l.resenha || null,
  sn: l.sinopse || null,
  tg: l.tags || [],
  c: l.capa_url || null,
  pg: l.paginas || null,
  pr: l.premio || null
}));

// Extrai todas as editoras únicas dos livros (dinâmico)
const metaEditoras = [...new Set(data.livros.map(l => l.editora))].sort();

let html = fs.readFileSync('/tmp/template-com-autores.html', 'utf8');
html = html.replace('[DATA_PLACEHOLDER]', JSON.stringify(livrosMin));
html = html.replace('[EDITORAS_METADATA]', JSON.stringify(metaEditoras));

fs.writeFileSync('./catalogo-final.html', html);

console.log('✅ HTML gerado com sucesso!');
console.log('📊 Tamanho: ' + (html.length / 1024).toFixed(1) + ' KB');
console.log('✨ Recursos:');
console.log('   • Clique em qualquer autor para ver todos os seus livros');
console.log('   • Mostra quantas editoras publicaram aquele autor');
console.log('   • Ignora filtros de editora/país/idioma selecionados');
console.log('   • Botão "Limpar filtro" para voltar à visualização normal');
