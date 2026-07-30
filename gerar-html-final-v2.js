const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

// Mapa de normalização de editoras
const normalizarEditora = (nome) => {
  const mapa = {
    'todavia': 'Todavia',
    'todavia editora': 'Todavia',
    'editorial minúscula': 'Editorial Minúscula',
    'editorial letra minúscula': 'Editorial Minúscula',
    'editorial minuscula': 'Editorial Minúscula',
    'libros del asteroide': 'Libros del Asteroide',
    'anagrama': 'Anagrama',
    'gatopardo ediciones': 'Gatopardo Ediciones',
    'gatopardo': 'Gatopardo Ediciones',
    'ediciones alpha decay': 'Ediciones Alpha Decay',
    'alpha decay ediciones': 'Ediciones Alpha Decay',
    'tusquets': 'Tusquets',
    'impedimenta': 'Impedimenta',
    'las afueras': 'Las Afueras',
    'companhia das letras': 'Companhia das Letras',
  };

  // Normalizar: lowercase, remover sufixos S.L.U., S.L., S.A., LTDA., LLC
  let normalized = nome
    .toLowerCase()
    .replace(/^[^:]*:\s*/i, '')           // Remove "São Paulo: " ou similar no início
    .replace(/^[^,]*,\s*[^:]*:\s*/i, '')  // Remove "São Paulo, SP: " no início
    .replace(/,?\s*s\.l\.u\.?$/i, '')
    .replace(/,?\s*s\.l\.?$/i, '')
    .replace(/,?\s*s\.a\.?$/i, '')
    .replace(/,?\s*ltda\.?$/i, '')
    .replace(/,?\s*llc\.?$/i, '')
    .replace(/^são paulo[:\s,]*/i, '')
    .replace(/^são paulo,?\s*sp[:\s,]*/i, '')
    .replace(/,\s*$/i, '')                // Remove trailing comma
    .replace(/\s{2,}/g, ' ')
    .replace(/\.$/, '')
    .trim();

  return mapa[normalized] || nome.trim();
};

// Normalizar todos os livros
const livrosNorm = data.livros.map(l => ({
  ...l,
  editora: normalizarEditora(l.editora)
}));

// Extrair editoras, países, idiomas únicos
const editoras = [...new Set(livrosNorm.map(l => l.editora))].sort();
const paises = [...new Set(livrosNorm.map(l => l.pais?.pais || '?'))].sort();
const idiomas = [...new Set(livrosNorm.map(l => l.idioma))].sort();

console.log('📖 Editoras encontradas:');
editoras.forEach(e => {
  const count = livrosNorm.filter(l => l.editora === e).length;
  console.log('  - ' + e + ': ' + count + ' livros');
});

// Minimizar dados
const livrosMin = livrosNorm.map(l => ({
  t: l.titulo,
  a: l.autores || [],
  e: l.editora,
  y: l.anoPublicacao,
  i: l.isbn13,
  l: l.idioma,
  p: l.pais?.pais || '?',
  c: l.capa
}));

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Catálogo 2024-2026 | Oportunidades de tradução</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem 1rem;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    .header {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .header h1 { color: #333; margin-bottom: 0.5rem; font-size: 2em; }
    .header p { color: #666; }
    .filters {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }
    .filter-group {
      display: flex;
      flex-direction: column;
    }
    .filter-group label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #333;
      font-size: 0.9rem;
    }
    .filter-group select,
    .filter-group input {
      padding: 0.75rem;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-size: 1rem;
      transition: all 0.2s;
    }
    .filter-group select:focus,
    .filter-group input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    .filter-group select {
      cursor: pointer;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%23333' d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.75rem center;
      padding-right: 2.5rem;
      appearance: none;
    }
    .info {
      background: white;
      padding: 1rem 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      color: #666;
      font-weight: 500;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    .card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
    }
    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0,0,0,0.12);
    }
    .card-cover {
      width: 100%;
      height: 200px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 3rem;
      overflow: hidden;
    }
    .card-cover img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .card-content {
      padding: 1.5rem;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .card-title {
      font-weight: 700;
      font-size: 1.1rem;
      color: #333;
      margin-bottom: 0.5rem;
      line-height: 1.4;
    }
    .card-author {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1rem;
      line-height: 1.3;
    }
    .card-publisher {
      color: #667eea;
      font-weight: 600;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .card-meta {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-top: auto;
      padding-top: 1rem;
      border-top: 1px solid #f0f0f0;
      font-size: 0.85rem;
    }
    .meta-item {
      display: flex;
      flex-direction: column;
    }
    .meta-label {
      color: #999;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.75rem;
      margin-bottom: 0.25rem;
    }
    .meta-value {
      color: #333;
      font-weight: 500;
    }
    .badge {
      display: inline-block;
      background: #f0f0f0;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
      color: #667eea;
    }
    .empty {
      grid-column: 1 / -1;
      padding: 3rem;
      text-align: center;
      color: #999;
      background: white;
      border-radius: 12px;
    }
    @media (max-width: 600px) {
      .filters {
        grid-template-columns: 1fr;
      }
      .grid {
        grid-template-columns: 1fr;
      }
      .header h1 {
        font-size: 1.5em;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📚 Catálogo de Lançamentos</h1>
      <p>Espanha e Brasil, 2024-2026 | ${livrosMin.length} títulos</p>
    </div>

    <div class="filters">
      <div class="filter-group">
        <label for="editora">Editora</label>
        <select id="editora" onchange="filtrar()">
          <option value="">Todas (${editoras.length})</option>
        </select>
      </div>

      <div class="filter-group">
        <label for="pais">País</label>
        <select id="pais" onchange="filtrar()">
          <option value="">Todos (${paises.length})</option>
        </select>
      </div>

      <div class="filter-group">
        <label for="idioma">Idioma</label>
        <select id="idioma" onchange="filtrar()">
          <option value="">Todos (${idiomas.length})</option>
        </select>
      </div>

      <div class="filter-group">
        <label for="busca">Buscar título ou autor</label>
        <input type="text" id="busca" placeholder="ex: Covacich" onkeyup="filtrar()">
      </div>
    </div>

    <div class="info" id="info"></div>

    <div class="grid" id="grid"></div>
  </div>

  <script>
    const livros = ${JSON.stringify(livrosMin)};

    const editoras = ${JSON.stringify(editoras)};
    const paises = ${JSON.stringify(paises)};
    const idiomas = ${JSON.stringify(idiomas)};

    function setup() {
      const editoraSelect = document.getElementById('editora');
      editoras.forEach(e => {
        const opt = document.createElement('option');
        opt.value = e;
        opt.textContent = e;
        editoraSelect.appendChild(opt);
      });

      const paisSelect = document.getElementById('pais');
      paises.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p === '?' ? 'Desconhecido' : p;
        paisSelect.appendChild(opt);
      });

      const idiomaSelect = document.getElementById('idioma');
      idiomas.forEach(i => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = i.toUpperCase();
        idiomaSelect.appendChild(opt);
      });

      filtrar();
    }

    function filtrar() {
      const editora = document.getElementById('editora').value;
      const pais = document.getElementById('pais').value;
      const idioma = document.getElementById('idioma').value;
      const busca = document.getElementById('busca').value.toLowerCase();

      const filtrados = livros.filter(livro => {
        const matchEdit = !editora || livro.e === editora;
        const matchPais = !pais || livro.p === pais;
        const matchIdioma = !idioma || livro.l === idioma;
        const matchBusca = !busca ||
          livro.t.toLowerCase().includes(busca) ||
          (livro.a && livro.a.some(a => a.toLowerCase().includes(busca)));

        return matchEdit && matchPais && matchIdioma && matchBusca;
      });

      document.getElementById('info').textContent =
        'Mostrando ' + filtrados.length + ' de ' + livros.length + ' títulos';

      const html = filtrados.map(livro => \`
        <div class="card">
          <div class="card-cover">
            \${livro.c ? '<img src="' + livro.c + '" alt="' + livro.t + '">' : '📖'}
          </div>
          <div class="card-content">
            <div class="card-title">\${livro.t}</div>
            <div class="card-author">\${livro.a?.join(', ') || '—'}</div>
            <div class="card-publisher">\${livro.e}</div>
            <div class="card-meta">
              <div class="meta-item">
                <div class="meta-label">Ano</div>
                <div class="meta-value">\${livro.y || '—'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">ISBN</div>
                <div class="meta-value"><a href="https://isbndb.com/book/\${livro.i}" target="_blank" style="color: #667eea; text-decoration: none;">\${livro.i.slice(-4)}</a></div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Idioma</div>
                <div><span class="badge">\${livro.l.toUpperCase()}</span></div>
              </div>
              <div class="meta-item">
                <div class="meta-label">País</div>
                <div><span class="badge">\${livro.p}</span></div>
              </div>
            </div>
          </div>
        </div>
      \`).join('') || '<div class="empty">Nenhum resultado</div>';

      document.getElementById('grid').innerHTML = html;
    }

    setup();
  </script>
</body>
</html>`;

fs.writeFileSync('./catalogo-final.html', html);
console.log('✅ HTML gerado: catalogo-final.html');
console.log('📊 ' + livrosMin.length + ' livros, ' + editoras.length + ' editoras');
console.log('📦 Tamanho: ' + (html.length / 1024).toFixed(1) + ' KB');
