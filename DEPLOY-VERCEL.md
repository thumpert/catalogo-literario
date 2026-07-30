# 🚀 Deploy na Vercel - Guia Completo

## 📋 Pré-requisitos

- [ ] Conta no GitHub (https://github.com)
- [ ] Conta na Vercel (https://vercel.com)
- [ ] Chave da API Anthropic (https://console.anthropic.com)
- [ ] Git instalado no computador

---

## 1️⃣ Preparar o Repositório

### Passo 1: Inicializar Git (se não estiver)

```bash
cd /Users/thomashumpert/Claude/Projects/editora

# Se ainda não for um repo Git:
git init
git add .
git commit -m "Initial commit: Catálogo literário com 731 livros e busca com IA"
```

### Passo 2: Criar Repositório no GitHub

1. Vá para https://github.com/new
2. Nome do repositório: `catalogo-literario`
3. Descrição: `Catálogo de 731 livros com busca inteligente usando Claude API`
4. Selecione: **Public** ou **Private** (como preferir)
5. Clique em **Create repository**

### Passo 3: Push para GitHub

```bash
git remote add origin https://github.com/SEU-USUARIO/catalogo-literario.git
git branch -M main
git push -u origin main
```

---

## 2️⃣ Fazer Deploy na Vercel

### Opção A: Via Dashboard Vercel (Mais Fácil)

1. Vá para https://vercel.com/new
2. Faça login com sua conta GitHub
3. Selecione **Import Git Repository**
4. Encontre e selecione `catalogo-literario`
5. Clique em **Import**

### Opção B: Via CLI Vercel

```bash
# Instalar Vercel CLI (se não tiver)
npm i -g vercel

# Fazer deploy
cd /Users/thomashumpert/Claude/Projects/editora
vercel
```

---

## 3️⃣ Configurar Variáveis de Ambiente

### Na Interface Vercel:

1. Vá para seu projeto na Vercel
2. Clique em **Settings**
3. Vá para **Environment Variables**
4. Adicione:

| Nome | Valor |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` (sua chave real) |

5. Clique em **Save**

### Ou via CLI:

```bash
vercel env add ANTHROPIC_API_KEY
# Cole sua chave quando solicitado
```

---

## 4️⃣ Reimplementar com Variáveis

Depois de adicionar as variáveis:

```bash
# Redeploy para aplicar as variáveis
vercel --prod
```

Ou via dashboard:
1. Vá para **Deployments**
2. Clique no deploy mais recente
3. Clique em **Redeploy**

---

## ✅ Verificar o Deploy

Após o deploy, você verá uma URL tipo:

```
https://catalogo-literario.vercel.app
```

Teste os endpoints:

```bash
# Teste 1: Página inicial
curl https://catalogo-literario.vercel.app/

# Teste 2: Stats da API
curl https://catalogo-literario.vercel.app/api/stats

# Teste 3: Busca com IA
curl -X POST https://catalogo-literario.vercel.app/api/search-genai \
  -H "Content-Type: application/json" \
  -d '{"descricao":"Um livro sobre amor e perda"}'
```

---

## 🌐 URLs Após Deploy

```
🏠 Página Inicial
https://catalogo-literario.vercel.app/index.html

📖 Catálogo
https://catalogo-literario.vercel.app/catalogo-final.html

📊 Dashboard
https://catalogo-literario.vercel.app/dashboard.html

🏆 Prêmios
https://catalogo-literario.vercel.app/premios.html

🤖 Busca com IA
https://catalogo-literario.vercel.app/busca-genai.html

📡 APIs
https://catalogo-literario.vercel.app/api/stats
https://catalogo-literario.vercel.app/api/livros
https://catalogo-literario.vercel.app/api/search-genai
```

---

## 🔄 Atualizações Futuras

Sempre que fizer mudanças:

```bash
git add .
git commit -m "Descrição das mudanças"
git push origin main
```

O Vercel fará deploy automaticamente! ✨

---

## 🚨 Troubleshooting

### Erro: "Build failed"

```bash
# Verificar logs
vercel logs --follow

# Ou via dashboard: Deployments → Ver logs
```

### Erro: "API key not found"

- Verificar se `ANTHROPIC_API_KEY` está configurada em **Settings → Environment Variables**
- Certificar que a chave está correta (começa com `sk-ant-`)
- Redeploy após adicionar a variável

### Erro: "404 - Arquivo não encontrado"

- Verificar se todos os arquivos `.html` estão no repositório
- Verificar se o `catalogo-final-2024-2026.json` foi adicionado ao Git

---

## 💡 Dicas

1. **Domínio customizado:**
   - Vá para **Settings → Domains**
   - Adicione seu domínio (ex: catalogo.seusite.com)
   - Configure DNS conforme indicado

2. **Analytics:**
   - Dashboard Vercel mostra requisições, erros, performance

3. **Backups:**
   - O GitHub já faz backup do seu código
   - A Vercel guarda histórico de deployments

---

## 📞 Suporte

- Docs Vercel: https://vercel.com/docs
- Claude API: https://console.anthropic.com
- GitHub: https://docs.github.com

---

**Seu site estará online em ~2 minutos! 🎉**
