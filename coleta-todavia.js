#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const API_KEY = '70819_eaa595c268974673037e62a61401e032';

async function chamarApi(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: { 'Authorization': API_KEY }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch(e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function coletar() {
  console.log('🔍 Coletando Todavia...');

  const res1 = await chamarApi('https://api2.isbndb.com/publisher/Todavia?page=1');
  const totalPages = Math.ceil((res1.total || 0) / 20);

  console.log('Total: ' + (res1.total || 0) + ' livros (' + totalPages + ' páginas)');

  let todosOsLivros = res1.books || [];

  // Pegar todas as páginas
  for (let p = 2; p <= Math.min(totalPages, 50); p++) {
    const res = await chamarApi('https://api2.isbndb.com/publisher/Todavia?page=' + p);
    if (res.books) {
      todosOsLivros = todosOsLivros.concat(res.books);
    }
    if (p % 5 === 0) console.log('  Página ' + p + '...');
  }

  console.log('Total coletado: ' + todosOsLivros.length);

  // Filtrar 2024-2026
  const filtrados = todosOsLivros.filter(b => {
    const ano = parseInt(b.date_published?.substring(0,4) || '0');
    return ano >= 2024 && ano <= 2026;
  });

  console.log('Livros 2024-2026: ' + filtrados.length);
  console.log('');

  filtrados.forEach(b => {
    console.log('📖 ' + b.title + ' (' + b.date_published?.substring(0,4) + ')');
    console.log('   ISBN: ' + b.isbn13);
    console.log('   Autor: ' + (b.authors ? b.authors.join(', ') : '—'));
    console.log('');
  });
}

coletar().catch(console.error);
