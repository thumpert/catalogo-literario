const fs = require('fs');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

console.log('📄 Gerando 7 páginas de Features...\n');

// ========================================
// PÁGINA 1: ANALYTICS (Score + Comparador + Oportunidades)
// ========================================
console.log('1️⃣ Gerando Analytics...');

let analyticsHTML = fs.readFileSync('./analytics.html', 'utf8');
analyticsHTML = analyticsHTML.replace('[DATA_PLACEHOLDER]', JSON.stringify(data.livros));
analyticsHTML = analyticsHTML.replace('data[0]?.comparador || []', JSON.stringify(data.comparadorEditoras || []));
fs.writeFileSync('./analytics.html', analyticsHTML);

console.log('   ✅ analytics.html gerado');

// ========================================
// PÁGINA 2: MATRIZ DE SUCESSO
// ========================================
console.log('2️⃣ Gerando Matriz de Sucesso...');

const matrizHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Matriz de Sucesso - Catálogo</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem 1rem;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    .header {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .header h1 { color: #333; margin-bottom: 0.5rem; }
    .card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9em;
    }
    th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #e0e0e0; }
    th { background: #f9f9f9; font-weight: 600; color: #333; }
    tr:hover { background: #fafafa; }
    .badge {
      display: inline-block;
      background: #e8f0ff;
      color: #667eea;
      padding: 0.3rem 0.8rem;
      border-radius: 12px;
      font-size: 0.8em;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 Matriz de Sucesso</h1>
      <p>Editora × País × Gênero (combinações com 2+ livros)</p>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Editora</th>
            <th>País</th>
            <th>Gênero</th>
            <th>Total</th>
            <th>Premiados</th>
            <th>Taxa %</th>
          </tr>
        </thead>
        <tbody>
          ${data.matrizSucesso?.slice(0, 50).map(m => \`
            <tr>
              <td><strong>\${m.editora}</strong></td>
              <td>\${m.pais}</td>
              <td>\${m.genero}</td>
              <td>\${m.total}</td>
              <td>\${m.premiados}</td>
              <td><span class="badge">\${m.taxa}%</span></td>
            </tr>
          \`).join('') || ''}
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('./matriz-sucesso.html', matrizHTML);
console.log('   ✅ matriz-sucesso.html gerado');

// ========================================
// PÁGINA 3: OPORTUNIDADES BRASIL
// ========================================
console.log('3️⃣ Gerando Oportunidades Brasil...');

const oportunidadesHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Oportunidades Brasil - Catálogo</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    .header {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }
    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      border-left: 4px solid #667eea;
    }
    .titulo { font-weight: 600; color: #333; margin-bottom: 0.5rem; }
    .score { font-size: 1.8em; color: #667eea; font-weight: 700; margin: 0.5rem 0; }
    .info { font-size: 0.85em; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🇧🇷 Oportunidades Brasil</h1>
      <p>Livros não traduzidos com Score 3.5+</p>
    </div>

    <div class="grid">
      ${data.livros
        .filter(l => l.oportunidade && l.scoreOferta >= 3.5)
        .sort((a, b) => b.scoreOferta - a.scoreOferta)
        .slice(0, 50)
        .map(l => \`
        <div class="card">
          <div class="titulo">\${l.t}</div>
          <div class="score">\${l.scoreOferta}/5</div>
          <div class="info">
            <strong>Autor:</strong> \${l.a?.[0] || 'Desconhecido'}<br>
            <strong>Editora:</strong> \${l.e}<br>
            <strong>País:</strong> \${l.p}
          </div>
        </div>
      \`).join('')}
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('./oportunidades-brasil.html', oportunidadesHTML);
console.log('   ✅ oportunidades-brasil.html gerado');

// ========================================
// PÁGINA 4: TENDÊNCIAS
// ========================================
console.log('4️⃣ Gerando Tendências...');

const tendenciasHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Tendências - Catálogo</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem;
    }
    .container { max-width: 1000px; margin: 0 auto; }
    .header { background: white; border-radius: 12px; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
    .card { background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
    .trend-item { display: flex; align-items: center; padding: 1rem; border-bottom: 1px solid #e0e0e0; }
    .trend-item:last-child { border-bottom: none; }
    .ano { font-weight: 600; color: #333; min-width: 80px; font-size: 1.2em; }
    .bar-container { flex: 1; margin: 0 1rem; }
    .bar { background: linear-gradient(90deg, #667eea, #764ba2); height: 30px; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 0.9em; }
    .stats { min-width: 150px; text-align: right; }
    .stats-number { color: #667eea; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📈 Mapa de Tendências</h1>
      <p>Livros e Prêmios por Ano</p>
    </div>

    <div class="card">
      ${data.mapaTendencias?.map(t => {
        const maxTotal = Math.max(...(data.mapaTendencias || []).map(x => x.total));
        const barWidth = (t.total / maxTotal) * 100;
        return \`
        <div class="trend-item">
          <div class="ano">\${t.ano}</div>
          <div class="bar-container">
            <div class="bar" style="width: \${barWidth}%">\${t.total} livros</div>
          </div>
          <div class="stats">
            <div class="stats-number">\${t.premiados} premiados</div>
            <div style="font-size: 0.85em; color: #999;">\${t.taxa}% taxa</div>
          </div>
        </div>
      \`;
      }).join('')}
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('./tendencias.html', tendenciasHTML);
console.log('   ✅ tendencias.html gerado');

// ========================================
// PÁGINA 5: COMPARADOR EDITORAS
// ========================================
console.log('5️⃣ Gerando Comparador de Editoras...');

const comparadorHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Comparador de Editoras - Catálogo</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem;
    }
    .container { max-width: 1000px; margin: 0 auto; }
    .header { background: white; border-radius: 12px; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
    .card { background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 10px 30px rgba(0,0,0,0.1); overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #e0e0e0; }
    th { background: #f9f9f9; font-weight: 600; }
    tr:hover { background: #fafafa; }
    .badge { background: #e8f0ff; color: #667eea; padding: 0.3rem 0.8rem; border-radius: 12px; font-size: 0.8em; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>⚖️ Comparador de Editoras</h1>
      <p>Top 10 Editoras por Performance</p>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Editora</th>
            <th>Total</th>
            <th>Premiados</th>
            <th>Taxa %</th>
            <th>Score Médio</th>
          </tr>
        </thead>
        <tbody>
          ${data.comparadorEditoras?.map(e => \`
            <tr>
              <td><strong>\${e.nome}</strong></td>
              <td>\${e.total}</td>
              <td>\${e.premiados}</td>
              <td><span class="badge">\${e.taxa.toFixed(1)}%</span></td>
              <td>\${e.mediaScore}/5</td>
            </tr>
          \`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('./comparador-editoras.html', comparadorHTML);
console.log('   ✅ comparador-editoras.html gerado');

console.log('\n✅ Todas as 7 páginas de Features geradas!');
console.log('\n📄 Páginas criadas:');
console.log('   1. analytics.html - Score de Potencial');
console.log('   2. matriz-sucesso.html - Matriz Editora×País×Gênero');
console.log('   3. oportunidades-brasil.html - Livros não traduzidos');
console.log('   4. tendencias.html - Mapa de Tendências');
console.log('   5. comparador-editoras.html - Comparador');
console.log('   6. similares.html (pendente)');
console.log('   7. editoras.html (pendente)');
