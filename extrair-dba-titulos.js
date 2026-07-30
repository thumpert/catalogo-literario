#!/usr/bin/env node
const fs = require('fs');

const catalogo = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

const dbaLivros = catalogo.livros.filter(l => l.editora === 'DBA Editora');

console.log('📚 DBA Editora - 15 livros encontrados:\n');

dbaLivros.forEach((livro, i) => {
  console.log(`${i+1}. "${livro.titulo}"`);
  console.log(`   Autor(es): ${livro.autores.join(', ')}`);
  console.log(`   Ano: ${livro.anoPublicacao}`);
  console.log(`   ISBN: ${livro.isbn13}`);
  console.log('');
});

// Salvar em JSON para referência
fs.writeFileSync('/tmp/dba-livros.json', JSON.stringify(dbaLivros, null, 2));
console.log('✓ Dados salvos em /tmp/dba-livros.json');
