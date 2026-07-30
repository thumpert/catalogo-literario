#!/usr/bin/env node
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

console.log('📊 Gerando tabela com ' + data.livros.length + ' livros...');

// Minimizar dados
const livrosMin = data.livros.map(l => ({
  t: l.titulo,
  a: l.autores || [],
  e: l.editora,
  y: l.anoPublicacao,
  i: l.isbn13,
  i10: l.isbn10,
  l: l.idioma,
  p: l.pais?.pais || '?',
  s: l.assuntos || []
}));

// Ler template
let html = fs.readFileSync('./catalogo-final.html', 'utf8');

// Substituir placeholder
html = html.replace('const livros = [DATA_PLACEHOLDER];',
  'const livros = ' + JSON.stringify(livrosMin) + ';');

// Salvar
fs.writeFileSync('./catalogo-final.html', html);

console.log('✅ Tabela gerada!');
console.log('📊 Tamanho: ' + (html.length / 1024).toFixed(1) + ' KB');
