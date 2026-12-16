# Painel local de produtos · Eliana Tricot

Ferramenta local para cadastrar peças, fotos e links de compra no catálogo do site.
Roda **somente no seu computador** (`127.0.0.1:8787`) e conversa direto com o banco Neon.

## Em 5 passos

1. **Instale os requisitos** (uma vez só): Python 3.11+ e Node.js 22+, depois rode na pasta do projeto:
   ```bash
   python3 -m pip install -r tools/produtos/requirements.txt
   ```
2. **Confira o arquivo `.env.local`** na raiz do projeto. Ele precisa ter a linha
   `DATABASE_URL=...` com o role de administração do catálogo (diferente do role somente leitura
   usado pelo site). Esse arquivo nunca é versionado nem aparece no navegador.
3. **Abra o painel**:
   ```bash
   python tools/produtos/app.py
   ```
   No Windows também dá para dar duplo clique em `iniciar.bat`; no macOS/Linux, em `iniciar.command`.
4. **Copie o endereço completo** mostrado no terminal (ele inclui um token aleatório que muda a cada
   execução) e abra no navegador: `http://127.0.0.1:8787/?token=...`.
5. **Cadastre a peça**: preencha nome, categoria, descrição, preço (opcional), fotos (arraste e
   solte), links do TikTok Shop/Shopee e clique em **Salvar no Neon**. Depois clique em
   **Publicar catálogo** para enviar as fotos pelo Git e rodar o deploy.

## O que o painel faz

- Gera o slug automático a partir do nome (editável antes de salvar).
- Converte as fotos para **WebP** em até 1080 px de largura e miniatura de 480 px, removendo EXIF/GPS.
- Salva os arquivos em `public/products/<slug>/` com nome gerado pelo servidor.
- Permite reordenar fotos, definir a capa (primeira foto) e escrever o texto alternativo (`alt`).
- Valida os links na hora com a mesma allowlist do site:
  - **TikTok Shop:** `tiktok.com`, `www.tiktok.com`, `shop.tiktok.com`, `vm.tiktok.com`, `vt.tiktok.com`.
  - **Shopee:** `shopee.com.br`, `s.shopee.com.br`, `shp.ee`.
  - Sempre `https://`, sem usuário/senha e sem porta.
- Mostra a pré-visualização do card e do modal antes de salvar.
- Salva produto, fotos e links no Neon em uma única transação e exibe “✔ salvo”.
- Lista os produtos para editar, ativar/desativar, reordenar ou excluir (com confirmação).
- **Publicar catálogo** executa apenas comandos fixos: `git add public/products`,
  `git commit -m "chore(produtos): atualiza fotos do catálogo"`, `git push` e `npm run deploy`
  (quando o script existir). O log aparece na tela.

## Segurança

- Escuta apenas em `127.0.0.1`, porta fixa `8787`.
- Exige token aleatório por execução, enviado no cabeçalho `X-Panel-Token`, e valida `Host` e `Origin`.
- Lê `DATABASE_URL` de `.env.local`; a string nunca é registrada em log nem enviada ao navegador.
- Usa o role `eliana_admin`, separado do `eliana_app` (somente leitura) que o site usa.
- Todas as consultas são parametrizadas; uploads têm limite de 10 MB e são verificados com Pillow.
- O nome dos arquivos enviados é gerado pelo servidor; texto do usuário nunca vai para um shell.
- O site lê o catálogo do Neon com cache curto (60 s em memória); após salvar, a peça aparece
  em até cerca de um minuto sem precisar mexer no código.

## Alternativa futura: Cloudflare R2

Hoje as fotos ficam em `public/products/<slug>/` e viajam com o deploy do Worker, o que mantém a
CSP simples (`img-src 'self'`) e os arquivos versionados. Se o catálogo crescer muito, é possível
migrar as fotos para um bucket **Cloudflare R2** (com domínio próprio ou rota `/media/*` no Worker),
mantendo no banco apenas as URLs e ajustando `img-src` na CSP. O painel já grava caminhos relativos
validados por regex, então a troca ficaria restrita à função de upload e à validação de URL.
