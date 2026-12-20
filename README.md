# Sorteador Online

Ferramenta de sorteios que roda inteiramente no navegador: números, nomes e planilhas (CSV, XLS e XLSX), múltiplos ganhadores, controle de repetição, histórico local, tutorial, página de transparência e modo de apresentação em tela cheia. É um site estático, sem backend, login ou cadastro.

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Página: interface, conteúdo de SEO, tutorial e transparência |
| `assets/styles.css` | Estilos (tema claro/escuro, responsivo, impressão) |
| `assets/app.js` | Lógica: sorteio, validação, importação, histórico e persistência |
| `favicon.svg` | Ícone do site |
| `robots.txt`, `sitemap.xml` | Modelos; a URL e a data são preenchidas na publicação |
| `.github/workflows/pages.yml` | Publicação automática no GitHub Pages |

Não há etapa de build: o que está no repositório é o que vai ao ar.

## Tecnologias

HTML, CSS e JavaScript puros, sem framework. Leitura de XLS/XLSX com [SheetJS](https://docs.sheetjs.com) 0.20.3 (Apache-2.0), carregado do CDN oficial. Fonte Inter via Google Fonts, com fallback para fontes do sistema. Persistência em `localStorage` (histórico e configuração) e `IndexedDB` (logomarca). Aleatoriedade com `crypto.getRandomValues()` e rejection sampling; sorteio sem repetição com Fisher-Yates parcial.

## Executar localmente

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. Os marcadores `__SITE_URL__` e `__LASTMOD__` só são trocados na publicação e não afetam o uso local.

## Publicar no GitHub Pages

1. Crie um repositório (por exemplo, `sorteador-online`) e envie os arquivos para a branch `main`:

   ```bash
   git init -b main
   git add .
   git commit -m "Sorteador Online"
   git remote add origin https://github.com/SEU-USUARIO/sorteador-online.git
   git push -u origin main
   ```

   Se enviar pelo navegador do GitHub, confirme que a pasta oculta `.github/workflows` foi incluída.
2. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.
3. Em **Actions**, acompanhe o workflow **Publicar no GitHub Pages**. Ao terminar, o site fica em `https://SEU-USUARIO.github.io/sorteador-online/`.

A cada push na `main` o site é publicado de novo. Também dá para executar o workflow manualmente (**Actions → Publicar no GitHub Pages → Run workflow**).

O workflow copia só os arquivos do site para `_site` e troca `__SITE_URL__` pelo endereço real do Pages (canonical, Open Graph, dados estruturados, sitemap e robots), inclusive com domínio próprio. Se o passo "Configurar o Pages" falhar com "Get Pages site failed", o passo 2 ainda não foi feito.

### Domínio próprio

Em **Settings → Pages → Custom domain**, informe o domínio, crie o registro DNS indicado pelo GitHub e marque **Enforce HTTPS**. Na publicação seguinte, canonical e sitemap já usam o novo domínio.

### Alternativa sem Actions

Em **Source**, escolha **Deploy from a branch** (`main` / root). Nesse modo, troque manualmente `__SITE_URL__` (em `index.html`, `robots.txt` e `sitemap.xml`) e `__LASTMOD__` (em `sitemap.xml`), com a barra final na URL: `https://SEU-USUARIO.github.io/sorteador-online/`.

## SEO

Title, meta description, canonical, Open Graph, dados estruturados `WebApplication`, HTML semântico (H1, H2, H3), favicon, `sitemap.xml` e `robots.txt`. O texto indexável (como usar, transparência e perguntas frequentes) fica visível abaixo da área de sorteio. O `robots.txt` só é lido na raiz do domínio: em sites de projeto (`usuario.github.io/repositorio/`) ele não tem efeito, então envie o `sitemap.xml` no Google Search Console e no Bing Webmaster Tools.

## Privacidade

Listas, planilhas, logomarca e resultados são processados no navegador e não são enviados a servidores. Histórico e configuração ficam no `localStorage` e a logomarca no `IndexedDB`, só neste navegador e dispositivo (sem sincronização). Tudo pode ser apagado no app (Transparência → Apagar dados locais). Solicitações externas: Google Fonts (fonte Inter) e SheetJS, necessário apenas para XLS/XLSX; CSV e sorteios funcionam sem ele. Para eliminar esses CDNs, baixe a fonte e o `xlsx.full.min.js` para `assets/vendor/` e ajuste as tags em `index.html`.

## Limitações conhecidas

- A aleatoriedade criptográfica do navegador não substitui auditoria ou certificação independente (a página Transparência explica isso).
- Limites: intervalo de até 1.000.000 de números, 1.000 ganhadores por sorteio, arquivos de até 5 MB e logomarca PNG, JPG ou WebP de até 2 MB.
- Sem Fullscreen API (como no iPhone), o botão Tela cheia ativa um modo de foco que oculta as barras.
- XLS/XLSX dependem do carregamento do SheetJS.
- Imprimir/PDF do histórico usa a impressão do navegador.
- Não há testes automatizados; use o checklist abaixo.

## Checklist de testes manuais

- **Fundamental:** ao abrir a página, preencher uma lista, importar uma planilha e confirmar a configuração, nenhum resultado aparece. Só o clique em SORTEAR gera resultado.
- **Sorteio:** um número no intervalo; vários números sem repetição; nomes por vírgula e por linha; múltiplos ganhadores; repetição ativada e desativada; reiniciar a lista; lista esgotada desabilita o botão; intervalo inválido e quantidade excedente mostram mensagem.
- **Arquivos:** CSV (vírgula, ponto e vírgula, tabulação), XLS, XLSX, planilha com várias abas, uma coluna, linhas inteiras com separador personalizado, acentos (UTF-8 e Windows-1252), linhas vazias, duplicados (manter e remover), arquivo inválido, vazio ou acima de 5 MB.
- **Interface:** logomarca (carregar, substituir, remover, usar sem ela e recarregar a página), recolher e expandir a configuração, Lista (pesquisa e sorteados), Histórico (consultar, exportar CSV, imprimir/PDF, limpar), Tutorial, Transparência, Tela cheia, celular e desktop.
