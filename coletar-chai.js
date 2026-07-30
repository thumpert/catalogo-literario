#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const API_KEY = process.env.ISBNDB_API_KEY || '70819_eaa595c268974673037e62a61401e032';

async function chamarIsbndb(endpoint, params = {}) {
  return new Promise((resolve, reject) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `https://api2.isbndb.com${endpoint}${queryString ? '?' + queryString : ''}`;

    const req = https.get(url, { headers: { 'Authorization': API_KEY } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}`));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(30000, () => req.destroy());
  });
}

async function coletar() {
  console.log('🔍 Coletando Chai Editora (2024-2026)...');

  try {
    const resPage1 = await chamarIsbndb('/publisher/Chai%20Editora', { page: 1 });
    const totalPages = Math.ceil((resPage1.total || 0) / 20);
    
    console.log(`Total: ${resPage1.total || 0} livros (${totalPages} páginas)`);

    let todosOsLivros = resPage1.books || [];

    // Coletar todas as páginas
    for (let p = 2; p <= Math.min(totalPages, 50); p++) {
      const res = await chamarIsbndb('/publisher/Chai%20Editora', { page: p });
      if (res.books) {
        todosOsLivros = todosOsLivros.concat(res.books);
      }
      if (p % 5 === 0) console.log(`  Página ${p}...`);
    }

    console.log(`Total coletado: ${todosOsLivros.length}`);

    // Filtrar 2024-2026
    const filtrados = todosOsLivros.filter(b => {
      const ano = parseInt(b.date_published?.substring(0, 4) || '0');
      return ano >= 2024 && ano <= 2026;
    });

    console.log(`\n✅ Livros 2024-2026: ${filtrados.length}\n`);

    filtrados.forEach(b => {
      console.log(`📖 ${b.title} (${b.date_published?.substring(0, 4)})`);
      console.log(`   ISBN13: ${b.isbn13}`);
      console.log(`   Autor: ${(b.authors || []).join(', ') || '—'}`);
    });

  } catch (e) {
    console.error('❌ Erro:', e.message);
  }
}

coletar();
