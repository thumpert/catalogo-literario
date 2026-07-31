#!/usr/bin/env node
const fs = require('fs');

// Ler catálogo
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

// Minificar livros
const livrosMin = data.livros.map(livro => ({
  t: livro.titulo,
  a: livro.autores,
  e: livro.editora,
  y: livro.anoPublicacao,
  l: livro.idioma,
  p: livro.pais?.pais || livro.pais || 'Unknown',
  c: livro.capa_url,
  pg: livro.paginas,
  r: livro.resenha,
  sn: livro.sinopse
}));

// Template HTML
const template = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Catálogo 2024-2026 | Tradução por Autor</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem 1rem;
    }
    .container {
      max-width: 1400px;
      margin: 0 auto;
    }
    .header {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .header-content h1 { color: #333; margin-bottom: 0.5rem; font-size: 2em; }
    .header-content p { color: #666; }
    .header-nav {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .header-nav a {
      background: #667eea;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.9rem;
      transition: 0.2s;
    }
    .header-nav a:hover { background: #5568d3; }
    .header-nav a.active { background: #764ba2; }
    .busca-container {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .busca-wrapper {
      display: flex;
      gap: 0.75rem;
      position: relative;
    }
    .input-wrapper {
      flex: 1;
      position: relative;
    }
    .input-wrapper label {
      display: block;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #333;
    }
    .input-wrapper input {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-size: 1rem;
      transition: all 0.2s;
    }
    .input-wrapper input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    .sugestoes {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: white;
      border: 1px solid #e0e0e0;
      border-top: none;
      border-radius: 0 0 6px 6px;
      max-height: 300px;
      overflow-y: auto;
      z-index: 1000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      display: none;
    }
    .sugestoes.visible {
      display: block;
    }
    .sugestao-item {
      padding: 0.75rem 1rem;
      cursor: pointer;
      border-bottom: 1px solid #f0f0f0;
      transition: background 0.2s;
    }
    .sugestao-item:hover {
      background: #f5f5f5;
    }
    .btn-buscar {
      padding: 0.75rem 1.5rem;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      font-size: 1rem;
      transition: background 0.2s;
      align-self: flex-end;
      height: 40px;
    }
    .btn-buscar:hover {
      background: #5568d3;
    }
    .info {
      background: white;
      padding: 1rem 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      color: #666;
      font-weight: 500;
    }
    .autor-header {
      background: #e8f0ff;
      border-left: 4px solid #667eea;
      padding: 1.5rem;
      margin-bottom: 2rem;
      border-radius: 6px;
    }
    .autor-header h2 {
      color: #333;
      margin-bottom: 0.5rem;
    }
    .autor-header p {
      color: #666;
      font-size: 0.9rem;
    }
    .table-wrapper {
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      overflow: hidden;
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }
    thead {
      background: #f5f5f5;
      font-weight: 600;
      color: #333;
      position: sticky;
      top: 0;
    }
    th {
      padding: 1rem;
      text-align: left;
      border-bottom: 2px solid #e0e0e0;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    td {
      padding: 1rem;
      border-bottom: 1px solid #f0f0f0;
      color: #333;
    }
    tbody tr:hover {
      background: #f9f9f9;
    }
    .title {
      font-weight: 600;
      color: #333;
    }
    .publisher {
      color: #667eea;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .badge {
      display: inline-block;
      background: #f0f0f0;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #667eea;
    }
    .capa-thumb {
      width: 50px;
      height: auto;
      border-radius: 4px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.15);
    }
    .empty {
      padding: 3rem;
      text-align: center;
      color: #999;
    }
    #resultados {
      min-height: 100px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="header-content">
        <h1>🌍 Tradução por Autor</h1>
        <p>Veja todas as versões traduzidas de cada autor</p>
      </div>
      <div class="header-nav">
        <a href="index.html">🏠 Início</a>
        <a href="catalogo-final.html">📚 Catálogo</a>
        <a href="dashboard.html">📊 Dashboard</a>
        <a href="premios.html">🏆 Prêmios</a>
        <a href="traducao-autores.html" class="active">🌍 Tradução</a>
      </div>
    </div>

    <div class="busca-container">
      <div class="busca-wrapper">
        <div class="input-wrapper">
          <label for="autorBusca">Digite o nome do autor:</label>
          <input type="text" id="autorBusca" placeholder="ex: Gabriel García Márquez, Chimamanda..." autocomplete="off">
          <div class="sugestoes" id="sugestoes"></div>
        </div>
        <button class="btn-buscar" onclick="executarBusca()">🔍 Buscar</button>
      </div>
    </div>

    <div id="resultados"></div>
  </div>

  <script>
    const livros = ${JSON.stringify(livrosMin)};
    let listaAutores = [];

    function inicializar() {
      const autoresSet = new Set();
      livros.forEach(l => {
        if (l.a && Array.isArray(l.a)) {
          l.a.forEach(autor => autoresSet.add(autor));
        }
      });
      listaAutores = Array.from(autoresSet).sort();

      const input = document.getElementById('autorBusca');
      input.addEventListener('input', mostrarSugestoes);
      input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') executarBusca();
      });
    }

    function mostrarSugestoes() {
      const input = document.getElementById('autorBusca').value.trim().toLowerCase();
      const sugestoesDiv = document.getElementById('sugestoes');

      if (input.length < 2) {
        sugestoesDiv.classList.remove('visible');
        return;
      }

      const filtradas = listaAutores.filter(a =>
        a.toLowerCase().includes(input)
      ).slice(0, 10);

      if (filtradas.length > 0) {
        sugestoesDiv.innerHTML = filtradas.map(autor =>
          \`<div class="sugestao-item" onclick="selecionarAutor('\${autor.replace(/'/g, "\\\\'")}')">\${autor}</div>\`
        ).join('');
        sugestoesDiv.classList.add('visible');
      } else {
        sugestoesDiv.classList.remove('visible');
      }
    }

    function selecionarAutor(autor) {
      document.getElementById('autorBusca').value = autor;
      document.getElementById('sugestoes').classList.remove('visible');
      executarBusca();
    }

    function executarBusca() {
      const input = document.getElementById('autorBusca').value.trim();

      if (!input) {
        document.getElementById('resultados').innerHTML = '<div class="empty">Digite um nome de autor para buscar</div>';
        return;
      }

      const livrosPorAutor = livros.filter(livro =>
        livro.a && livro.a.some(a => a.toLowerCase().includes(input.toLowerCase()))
      );

      if (livrosPorAutor.length === 0) {
        document.getElementById('resultados').innerHTML = '<div class="empty">Nenhum autor encontrado com esse nome</div>';
        return;
      }

      const editoras = new Set(livrosPorAutor.map(l => l.e));
      const paises = new Set(livrosPorAutor.map(l => l.p));

      let html = \`
        <div class="autor-header">
          <h2>\${livrosPorAutor[0].a[0]}</h2>
          <p>📚 \${livrosPorAutor.length} edições | 🌍 \${paises.size} país(es) | 🏢 \${editoras.size} editora(s)</p>
        </div>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style="width: 6%;">Capa</th>
                <th style="width: 25%;">Título</th>
                <th style="width: 12%;">Editora</th>
                <th style="width: 8%;">País</th>
                <th style="width: 5%;">Idioma</th>
                <th style="width: 5%;">Ano</th>
                <th style="width: 5%;">Págs</th>
                <th style="width: 34%;">Resenha</th>
              </tr>
            </thead>
            <tbody>
      \`;

      livrosPorAutor.forEach(livro => {
        const capaHTML = livro.c ? \`<img src="\${livro.c}" alt="Capa" class="capa-thumb">\` : '—';
        const sinopseTexto = livro.sn ? livro.sn.replace(/<[^>]*>/g, '').replace(/\\s+/g, ' ').trim() : livro.r || 'Sem resenha';
        const preview = sinopseTexto.substring(0, 300) + (sinopseTexto.length > 300 ? '...' : '');

        html += \`
          <tr>
            <td style="text-align: center;">\${capaHTML}</td>
            <td class="title">\${livro.t}</td>
            <td class="publisher">\${livro.e}</td>
            <td><span class="badge">\${livro.p}</span></td>
            <td><span class="badge">\${livro.l.toUpperCase()}</span></td>
            <td>\${livro.y || '—'}</td>
            <td>\${livro.pg || '—'}</td>
            <td>\${preview}</td>
          </tr>
        \`;
      });

      html += \`
            </tbody>
          </table>
        </div>
      \`;

      document.getElementById('resultados').innerHTML = html;
    }

    inicializar();
  </script>
</body>
</html>`;

// Salvar
fs.writeFileSync('./traducao-autores.html', template);
console.log('✅ traducao-autores.html gerado com sucesso');
console.log('📚 Total de livros:', livrosMin.length);

// Contar Chacour
const chacourCount = livrosMin.filter(l => l.a.some(a => a.includes('Chacour'))).length;
console.log('📖 Livros de Éric Chacour:', chacourCount);
