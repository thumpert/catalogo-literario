#!/usr/bin/env node
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

console.log('📊 Gerando HTML com ' + data.livros.length + ' livros...');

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

let html = fs.readFileSync('/tmp/template-new.html', 'utf8');
html = html.replace('[DATA_PLACEHOLDER]', JSON.stringify(livrosMin));

fs.writeFileSync('./catalogo-final.html', html);

console.log('✅ HTML gerado!');
console.log('📊 Tamanho: ' + (html.length / 1024).toFixed(1) + ' KB');
