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

function parseIsbnPais(isbn13) {
  if (!isbn13 || isbn13.length < 13) return { codigo: 'DESCONHECIDO', pais: '?' };
  const prefixo = isbn13.substring(0, 3);
  if (prefixo !== '978' && prefixo !== '979') return { codigo: 'INVALIDO', pais: '?' };

  const grupo2 = isbn13.substring(3, 5);
  const grupo3 = isbn13.substring(3, 6);

  const mapas2d = {
    '00': { pais: 'EUA', codigo: 'US' },
    '01': { pais: 'Reino Unido', codigo: 'GB' },
    '02': { pais: 'França', codigo: 'FR' },
    '03': { pais: 'Alemanha', codigo: 'DE' },
    '04': { pais: 'Japão', codigo: 'JP' },
    '05': { pais: 'Rússia', codigo: 'RU' },
    '06': { pais: 'China', codigo: 'CN' },
    '07': { pais: 'Países Baixos', codigo: 'NL' },
    '65': { pais: 'Brasil', codigo: 'BR' },
    '80': { pais: 'República Checa/Eslováquia', codigo: 'CZ/SK' },
    '81': { pais: 'Índia', codigo: 'IN' },
    '82': { pais: 'Noruega', codigo: 'NO' },
    '83': { pais: 'Polônia', codigo: 'PL' },
    '84': { pais: 'Espanha', codigo: 'ES' },
    '85': { pais: 'Brasil', codigo: 'BR' },
    '86': { pais: 'Sérvia', codigo: 'RS' },
    '87': { pais: 'Dinamarca', codigo: 'DK' },
    '88': { pais: 'Itália', codigo: 'IT' },
    '89': { pais: 'Coreia', codigo: 'KR' },
    '90': { pais: 'Holanda', codigo: 'NL' },
    '91': { pais: 'Suécia', codigo: 'SE' },
    '92': { pais: 'Bélgica', codigo: 'BE' },
    '93': { pais: 'Israel', codigo: 'IL' },
  };

  const mapas3d = {
    '950': { pais: 'Argentina', codigo: 'AR' },
    '951': { pais: 'Finlândia', codigo: 'FI' },
    '952': { pais: 'Finlândia', codigo: 'FI' },
    '956': { pais: 'Taiwan', codigo: 'TW' },
    '957': { pais: 'Hong Kong', codigo: 'HK' },
    '958': { pais: 'Hong Kong', codigo: 'HK' },
    '959': { pais: 'Camboja', codigo: 'KH' },
    '962': { pais: 'Hong Kong', codigo: 'HK' },
    '964': { pais: 'Tailândia', codigo: 'TH' },
    '965': { pais: 'Israel', codigo: 'IL' },
    '967': { pais: 'Egito', codigo: 'EG' },
    '968': { pais: 'México', codigo: 'MX' },
    '969': { pais: 'Paquistão', codigo: 'PK' },
    '970': { pais: 'México', codigo: 'MX' },
    '971': { pais: 'Filipinas', codigo: 'PH' },
    '972': { pais: 'Portugal', codigo: 'PT' },
    '973': { pais: 'Romênia', codigo: 'RO' },
    '974': { pais: 'Tailândia', codigo: 'TH' },
    '975': { pais: 'Turquia', codigo: 'TR' },
    '976': { pais: 'Caribe', codigo: 'CB' },
    '977': { pais: 'Egito', codigo: 'EG' },
    '978': { pais: 'Nigéria', codigo: 'NG' },
    '979': { pais: 'Indonésia', codigo: 'ID' },
    '980': { pais: 'Venezuela', codigo: 'VE' },
    '981': { pais: 'Singapura', codigo: 'SG' },
    '982': { pais: 'Ilhas do Pacífico', codigo: 'PO' },
    '983': { pais: 'Malásia', codigo: 'MY' },
    '984': { pais: 'Bangladesh', codigo: 'BD' },
    '985': { pais: 'Bielo Rússia', codigo: 'BY' },
    '986': { pais: 'Taiwan', codigo: 'TW' },
    '987': { pais: 'Argentina', codigo: 'AR' },
    '988': { pais: 'Hong Kong', codigo: 'HK' },
    '989': { pais: 'Portugal', codigo: 'PT' },
    '65': { pais: 'Brasil', codigo: 'BR' },
  };

  if (mapas3d[grupo3]) return mapas3d[grupo3];
  if (mapas2d[grupo2]) return mapas2d[grupo2];
  if (prefixo === '979') return { codigo: '979-X', pais: '?' };
  return { codigo: 'DESCONHECIDO', pais: '?' };
}

async function coletar() {
  console.log('📚 Atualizando catálogo...\n');
  
  // Carregar catálogo atual
  const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));
  
  // Remover Editorial Minúscula
  const semMinuscula = data.livros.filter(l => l.editora !== 'Editorial Minúscula');
  console.log(`❌ Removidas ${data.livros.length - semMinuscula.length} livros de Editorial Minúscula`);
  
  // Coletar Chai Editora
  console.log(`\n🔍 Coletando Chai Editora...\n`);
  const resPage1 = await chamarIsbndb('/publisher/Chai%20Editora', { page: 1 });
  const totalPages = Math.ceil((resPage1.total || 0) / 20);
  
  let todosOsLivros = resPage1.books || [];
  for (let p = 2; p <= Math.min(totalPages, 50); p++) {
    const res = await chamarIsbndb('/publisher/Chai%20Editora', { page: p });
    if (res.books) todosOsLivros = todosOsLivros.concat(res.books);
  }

  // Filtrar 2024-2026
  const chaiLivros = todosOsLivros.filter(b => {
    const ano = parseInt(b.date_published?.substring(0, 4) || '0');
    return ano >= 2024 && ano <= 2026 && b.isbn13;
  }).map(b => {
    const ano = parseInt(b.date_published?.substring(0, 4));
    return {
      titulo: b.title || b.title_long || '(sem título)',
      autores: b.authors || [],
      editora: 'Chai Editora',
      anoPublicacao: ano,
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
    };
  });

  console.log(`✅ Coletados ${chaiLivros.length} livros da Chai Editora\n`);

  // Deduplica por ISBN13
  const dedup = {};
  [...semMinuscula, ...chaiLivros].forEach(l => {
    if (!dedup[l.isbn13]) {
      dedup[l.isbn13] = l;
    }
  });

  const novosLivros = Object.values(dedup).sort((a, b) => {
    const cmp = (a.pais?.pais || '').localeCompare(b.pais?.pais || '');
    if (cmp !== 0) return cmp;
    return (b.anoPublicacao || 0) - (a.anoPublicacao || 0);
  });

  data.livros = novosLivros;
  fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));

  console.log(`📊 Total de títulos únicos: ${novosLivros.length}`);
  
  // Resumo por editora
  const porEditora = {};
  novosLivros.forEach(l => {
    porEditora[l.editora] = (porEditora[l.editora] || 0) + 1;
  });
  console.log(`\n📍 Distribuição por editora:`);
  Object.entries(porEditora).sort((a, b) => b[1] - a[1]).forEach(([ed, count]) => {
    console.log(`   ${ed}: ${count}`);
  });
}

coletar().catch(console.error);
