const fs = require('fs');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

console.log('📄 Gerando 5 páginas de Features...\n');

// 1. MATRIZ DE SUCESSO
const matriz = (data.matrizSucesso || []).slice(0, 50).map(m => 
  `<tr><td>${m.editora}</td><td>${m.pais}</td><td>${m.genero}</td><td>${m.total}</td><td>${m.premiados}</td><td><span class="badge">${m.taxa}%</span></td></tr>`
).join('');

const matrizHTML = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Matriz de Sucesso</title><style>body{font-family:sans-serif;background:linear-gradient(135deg,#667eea,#764ba2);min-height:100vh;padding:2rem}.container{max-width:1200px;margin:0 auto}.header{background:white;border-radius:12px;padding:2rem;margin-bottom:2rem;box-shadow:0 10px 30px rgba(0,0,0,.1)}.card{background:white;border-radius:12px;padding:2rem;box-shadow:0 10px 30px rgba(0,0,0,.1);overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{padding:.75rem;text-align:left;border-bottom:1px solid #e0e0e0}th{background:#f9f9f9;font-weight:600}tr:hover{background:#fafafa}.badge{background:#e8f0ff;color:#667eea;padding:.3rem .8rem;border-radius:12px;font-size:.8em;font-weight:600}</style></head><body><div class="container"><div class="header"><h1>📊 Matriz de Sucesso</h1></div><div class="card"><table><thead><tr><th>Editora</th><th>País</th><th>Gênero</th><th>Total</th><th>Premiados</th><th>Taxa</th></tr></thead><tbody>${matriz}</tbody></table></div></div></body></html>`;

fs.writeFileSync('./matriz-sucesso.html', matrizHTML);
console.log('✅ matriz-sucesso.html');

// 2. OPORTUNIDADES BRASIL
const oportunidades = data.livros
  .filter(l => l.oportunidade && l.scoreOferta >= 3.5)
  .sort((a, b) => b.scoreOferta - a.scoreOferta)
  .slice(0, 50)
  .map(l => `<div class="card"><div class="titulo">${l.t}</div><div class="score">${l.scoreOferta}/5</div><div class="info"><strong>Autor:</strong> ${l.a?.[0] || 'Desconhecido'}<br><strong>Editora:</strong> ${l.e}<br><strong>País:</strong> ${l.p}</div></div>`)
  .join('');

const oportunidadesHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Oportunidades Brasil</title><style>body{font-family:sans-serif;background:linear-gradient(135deg,#667eea,#764ba2);min-height:100vh;padding:2rem}.container{max-width:1200px;margin:0 auto}.header{background:white;border-radius:12px;padding:2rem;margin-bottom:2rem}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1rem}.card{background:white;border-radius:12px;padding:1.5rem;box-shadow:0 10px 30px rgba(0,0,0,.1);border-left:4px solid #667eea}.titulo{font-weight:600;color:#333;margin-bottom:.5rem}.score{font-size:1.8em;color:#667eea;font-weight:700;margin:.5rem 0}.info{font-size:.85em;color:#666}</style></head><body><div class="container"><div class="header"><h1>🇧🇷 Oportunidades Brasil</h1></div><div class="grid">${oportunidades}</div></div></body></html>`;

fs.writeFileSync('./oportunidades-brasil.html', oportunidadesHTML);
console.log('✅ oportunidades-brasil.html');

// 3. TENDÊNCIAS
const tendencias = (data.mapaTendencias || []).map(t => {
  const maxTotal = Math.max(...(data.mapaTendencias || []).map(x => x.total));
  const barWidth = (t.total / maxTotal) * 100;
  return `<div class="trend-item"><div class="ano">${t.ano}</div><div class="bar-container"><div class="bar" style="width:${barWidth}%">${t.total} livros</div></div><div class="stats"><div class="stats-number">${t.premiados} premiados</div><div style="font-size:.85em;color:#999">${t.taxa}% taxa</div></div></div>`;
}).join('');

const tendenciasHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Tendências</title><style>body{font-family:sans-serif;background:linear-gradient(135deg,#667eea,#764ba2);min-height:100vh;padding:2rem}.container{max-width:1000px;margin:0 auto}.header{background:white;border-radius:12px;padding:2rem;margin-bottom:2rem}.card{background:white;border-radius:12px;padding:2rem;box-shadow:0 10px 30px rgba(0,0,0,.1)}.trend-item{display:flex;align-items:center;padding:1rem;border-bottom:1px solid #e0e0e0}.ano{font-weight:600;color:#333;min-width:80px;font-size:1.2em}.bar-container{flex:1;margin:0 1rem}.bar{background:linear-gradient(90deg,#667eea,#764ba2);height:30px;border-radius:4px;display:flex;align-items:center;justify-content:center;color:white;font-weight:600;font-size:.9em}.stats{min-width:150px;text-align:right}.stats-number{color:#667eea;font-weight:600}</style></head><body><div class="container"><div class="header"><h1>📈 Mapa de Tendências</h1></div><div class="card">${tendencias}</div></div></body></html>`;

fs.writeFileSync('./tendencias.html', tendenciasHTML);
console.log('✅ tendencias.html');

// 4. COMPARADOR
const comparador = (data.comparadorEditoras || []).map(e => 
  `<tr><td><strong>${e.nome}</strong></td><td>${e.total}</td><td>${e.premiados}</td><td><span class="badge">${e.taxa.toFixed(1)}%</span></td><td>${e.mediaScore}/5</td></tr>`
).join('');

const comparadorHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Comparador</title><style>body{font-family:sans-serif;background:linear-gradient(135deg,#667eea,#764ba2);min-height:100vh;padding:2rem}.container{max-width:1000px;margin:0 auto}.header{background:white;border-radius:12px;padding:2rem;margin-bottom:2rem}.card{background:white;border-radius:12px;padding:2rem;overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{padding:.75rem;text-align:left;border-bottom:1px solid #e0e0e0}th{background:#f9f9f9;font-weight:600}tr:hover{background:#fafafa}.badge{background:#e8f0ff;color:#667eea;padding:.3rem .8rem;border-radius:12px;font-size:.8em;font-weight:600}</style></head><body><div class="container"><div class="header"><h1>⚖️ Comparador de Editoras</h1></div><div class="card"><table><thead><tr><th>Editora</th><th>Total</th><th>Premiados</th><th>Taxa</th><th>Score Médio</th></tr></thead><tbody>${comparador}</tbody></table></div></div></body></html>`;

fs.writeFileSync('./comparador-editoras.html', comparadorHTML);
console.log('✅ comparador-editoras.html');

// 5. ANALYTICS (com dados dinâmicos)
let analyticsHTML = fs.readFileSync('./analytics.html', 'utf8');
analyticsHTML = analyticsHTML.replace('[DATA_PLACEHOLDER]', JSON.stringify(data.livros));
analyticsHTML = analyticsHTML.replace('data[0]?.comparador || []', JSON.stringify(data.comparadorEditoras || []));
fs.writeFileSync('./analytics.html', analyticsHTML);
console.log('✅ analytics.html');

console.log('\n✅ 5 páginas de Features geradas!');
