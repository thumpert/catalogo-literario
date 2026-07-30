#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const API_KEY = '70819_eaa595c268974673037e62a61401e032';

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
  console.log('🔍 Coletando Alba Editorial (2024-2026)...');

  try {
    const resPage1 = await chamarIsbndb('/publisher/Alba%20Editorial', { page: 1 });
    const totalPages = Math.ceil((resPage1.total || 0) / 20);
    
    console.log(`Total: ${resPage1.total || 0} livros (${totalPages} páginas)`);

    let todosOsLivros = resPage1.books || [];

    for (let p = 2; p <= Math.min(totalPages, 50); p++) {
      const res = await chamarIsbndb('/publisher/Alba%20Editorial', { page: p });
      if (res.books) {
        todosOsLivros = todosOsLivros.concat(res.books);
      }
      if (p % 5 === 0) console.log(`  Página ${p}...`);
    }

    console.log(`Total coletado: ${todosOsLivros.length}`);

    const filtrados = todosOsLivros.filter(b => {
      const ano = parseInt(b.date_published?.substring(0, 4) || '0');
      return ano >= 2024 && ano <= 2026;
    });

    console.log(`\n✅ Livros 2024-2026: ${filtrados.length}\n`);

    filtrados.forEach(b => {
      console.log(`📖 ${b.title} (${b.date_published?.substring(0, 4)})`);
    });

  } catch (e) {
    console.error('❌ Erro:', e.message);
  }
}

coletar();
