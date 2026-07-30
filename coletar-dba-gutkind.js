#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const API_KEY = '70819_eaa595c268974673037e62a61401e032';

function parseIsbnPais(isbn13) {
  if (!isbn13 || isbn13.length < 13) return { codigo: 'DESCONHECIDO', pais: '?' };
  const prefixo = isbn13.substring(0, 3);
  if (prefixo !== '978' && prefixo !== '979') return { codigo: 'INVALIDO', pais: '?' };

  const grupo2 = isbn13.substring(3, 5);
  const grupo3 = isbn13.substring(3, 6);

  const mapas2d = {
    '03': { pais: 'Alemanha', codigo: 'DE' },
    '65': { pais: 'Brasil', codigo: 'BR' },
    '85': { pais: 'Brasil', codigo: 'BR' },
  };

  if (mapas2d[grupo2]) return mapas2d[grupo2];
  return { codigo: 'DESCONHECIDO', pais: '?' };
}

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

async function coletar(editora, label) {
  console.log(`\n🔍 Coletando ${label}...`);

  try {
    const res1 = await chamarIsbndb('/publisher/' + encodeURIComponent(editora), { page: 1 });
    const totalPages = Math.ceil((res1.total || 0) / 20);
    
    console.log(`Total: ${res1.total || 0} livros (${totalPages} páginas)`);

    let todosOsLivros = res1.books || [];

    for (let p = 2; p <= Math.min(totalPages, 50); p++) {
      const res = await chamarIsbndb('/publisher/' + encodeURIComponent(editora), { page: p });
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

    console.log(`✅ ${label}: ${filtrados.length} livros (2024-2026)`);

    return filtrados.map(b => ({
      titulo: b.title || b.title_long || '(sem título)',
      autores: b.authors || [],
      editora: b.publisher || editora,
      anoPublicacao: parseInt(b.date_published?.substring(0, 4) || '0'),
      isbn13: b.isbn13,
      isbn10: b.isbn10 || null,
      idioma: b.language || 'desconhecido',
      paginas: b.pages || null,
      encadernacao: b.binding || null,
      sinopse: b.synopsis || null,
      capa: b.image || null,
      preco: b.msrp || null,
      assuntos: b.subjects || [],
      fonte: 'api',
      pais: parseIsbnPais(b.isbn13)
    }));

  } catch (e) {
    console.error(`❌ Erro ao coletar ${label}:`, e.message);
    return [];
  }
}

async function main() {
  const dba = await coletar('DBA', 'DBA');
  const gutkind = await coletar('Gutkind Verlag', 'Gutkind Verlag');

  console.log(`\n📊 Total coletado:`);
  console.log(`   DBA: ${dba.length}`);
  console.log(`   Gutkind Verlag: ${gutkind.length}`);
  console.log(`   Total: ${dba.length + gutkind.length}`);
}

main().catch(console.error);
