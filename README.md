# ARES — site

Site estático do ARES, produto de inteligência comercial que encontra e atende os compradores de um produto. Primeiro caso: Split Jurídico (em piloto). A partir de R$ 1.800 por mês.

- `index.html` — página principal
- `prototipo.html` + `proto.js` — protótipo interativo (dados fictícios; livro de decisões com SHA-256 encadeado via Web Crypto)
- `tools/og.py` — gera a imagem de compartilhamento durante a publicação.
- `assets.tgz.b64` — logo, ícones e imagem de compartilhamento (descompactados pelo workflow)
- Publicação: `.github/workflows/deploy.yml` monta o site e publica no branch `gh-pages`.

Endereço: https://ares.seabrasil.com.br/

Contato: sebastiaong@hotmail.com (mailto nos botões da chamada final).

Protótipo — dados fictícios, sem integração real com tribunais.
