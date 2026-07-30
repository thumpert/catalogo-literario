#!/usr/bin/env node
const fs = require('fs');

const resenhasData = JSON.parse(fs.readFileSync('/tmp/dba-resenhas.json', 'utf8'));
const catalogo = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

// Atualizar livros da DBA com resenhas e tags
let atualizados = 0;
for (const livro of catalogo.livros) {
  if (livro.editora === 'DBA Editora' && resenhasData[livro.isbn13]) {
    const dados = resenhasData[livro.isbn13];
    livro.resenha = dados.resenha;
    livro.tags = dados.tags;
    atualizados++;
  }
}

console.log(`✅ ${atualizados} livros da DBA atualizados com resenhas e tags`);

fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(catalogo, null, 2));
console.log('✓ Catálogo salvo');

// Mostrar amostra
console.log('\n📖 Amostra de um livro atualizado:\n');
const amostra = catalogo.livros.find(l => l.editora === 'DBA Editora' && l.resenha);
if (amostra) {
  console.log(`Título: ${amostra.titulo}`);
  console.log(`Resenha: ${amostra.resenha.substring(0, 100)}...`);
  console.log(`Tags: ${amostra.tags.join(', ')}`);
}
