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
    '84': { pais: 'Espanha', codigo: 'ES' },
    '65': { pais: 'Brasil', codigo: 'BR' },
    '85': { pais: 'Brasil', codigo: 'BR' },
  };

  const mapas3d = {
    '950': { pais: 'Argentina', codigo: 'AR' },
  };

  if (mapas3d[grupo3]) return mapas3d[grupo3];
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

async function main() {
  console.log('📖 Integrando Alba Editorial...\n');

  // Ler catálogo atual
  const catalogoAtual = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));
  const livrosPorIsbn = {};
  
  // Mapa ISBN → livro atual
  for (const livro of catalogoAtual.livros) {
    livrosPorIsbn[livro.isbn13] = livro;
  }

  console.log(`✓ Catálogo atual: ${catalogoAtual.livros.length} títulos`);

  // Coletar Alba Editorial
  console.log('🔍 Coletando Alba Editorial...');
  
  const res1 = await chamarIsbndb('/publisher/Alba%20Editorial', { page: 1 });
  const totalPages = Math.ceil((res1.total || 0) / 20);
  let todosOsLivros = res1.books || [];

  for (let p = 2; p <= Math.min(totalPages, 50); p++) {
    const res = await chamarIsbndb('/publisher/Alba%20Editorial', { page: p });
    if (res.books) {
      todosOsLivros = todosOsLivros.concat(res.books);
    }
    if (p % 5 === 0) console.log(`  Página ${p}...`);
  }

  // Filtrar 2024-2026
  const alba2024 = todosOsLivros.filter(b => {
    const ano = parseInt(b.date_published?.substring(0, 4) || '0');
    return ano >= 2024 && ano <= 2026;
  });

  console.log(`✓ Alba Editorial: ${alba2024.length} livros (2024-2026)\n`);

  // Integrar Alba (verificar duplicatas)
  let novas = 0;
  for (const livro of alba2024) {
    if (!livro.isbn13) continue;
    
    if (!livrosPorIsbn[livro.isbn13]) {
      livrosPorIsbn[livro.isbn13] = {
        titulo: livro.title || livro.title_long || '(sem título)',
        autores: livro.authors || [],
        editora: 'Alba Editorial',
        anoPublicacao: parseInt(livro.date_published?.substring(0, 4) || '0'),
        isbn13: livro.isbn13,
        isbn10: livro.isbn10 || null,
        idioma: livro.language || 'desconhecido',
        paginas: livro.pages || null,
        encadernacao: livro.binding || null,
        sinopse: livro.synopsis || null,
        capa: livro.image || null,
        preco: livro.msrp || null,
        assuntos: livro.subjects || [],
        fonte: 'api',
        pais: parseIsbnPais(livro.isbn13)
      };
      novas++;
    }
  }

  console.log(`✓ Integrado ${novas} novos títulos da Alba Editorial`);

  // Atualizar metadados
  const livrosFinais = Object.values(livrosPorIsbn).sort((a, b) => {
    const cmp = (a.pais?.pais || '').localeCompare(b.pais?.pais || '');
    if (cmp !== 0) return cmp;
    return (b.anoPublicacao || 0) - (a.anoPublicacao || 0);
  });

  const catalogoAtualizado = {
    metadata: {
      gerado: new Date().toISOString(),
      editoras: ['Anagrama', 'Alba Editorial', 'Chai Editora', 'Gatopardo Ediciones', 'Libros del Asteroide', 'Todavia', 'Tusquets'],
      anoMin: 2024,
      anoMax: 2026,
      totalTitulos: livrosFinais.length
    },
    livros: livrosFinais
  };

  // Salvar
  fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(catalogoAtualizado, null, 2));
  
  console.log(`\n✅ Catálogo atualizado!`);
  console.log(`📊 Total: ${livrosFinais.length} títulos únicos`);
  console.log(`🏢 ${catalogoAtualizado.metadata.editoras.length} editoras\n`);

  // Resumo por editora
  const porEditora = {};
  for (const livro of livrosFinais) {
    porEditora[livro.editora] = (porEditora[livro.editora] || 0) + 1;
  }
  console.log('📚 Títulos por editora:');
  Object.entries(porEditora).sort((a, b) => b[1] - a[1]).forEach(([ed, count]) => {
    console.log(`   ${ed}: ${count}`);
  });
}

main().catch(console.error);
