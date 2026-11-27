# Estância Mirante — website do lançamento

Site estático de página única, mobile-first e sem dependências de build. HTML, CSS e JS puros, com fontes locais.

```
index.html          estrutura e textos
css/style.css       sistema visual (tokens no topo)
js/config.js        ← configuração central: contatos, imagens, filme, plantas, localização
js/main.js          renderização a partir da configuração, movimento e interações
assets/img/         imagens em WebP (800 e 1600 px)
assets/fonts/       Cormorant Garamond + Manrope (woff2)
tours/              visitas 360° autocontidas (uma página HTML por ambiente)
```

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000.

## O que preencher antes de publicar

Tudo fica em `js/config.js`. **Campo vazio = elemento oculto.** O site nunca mostra dados inventados.

| O quê | Campo | Efeito |
|---|---|---|
| WhatsApp | `contact.whatsapp` (só dígitos, ex.: `5512999999999`) | ativa os botões de contato, o CTA fixo e o botão do menu |
| Corretor | `contact.agentName`, `creci`, `phoneDisplay`, `email` | bloco de identificação abaixo dos botões |
| Apresentação | `downloads.book` | botão "Baixar apresentação" |
| Filme | `film.src` (MP4 1080p H.264) | troca a prévia em imagens pelo player sob demanda |
| Clipe do quintal | `clips.backyard` (MP4 curto, mudo) | vídeo em loop no fundo da seção "Ao ar livre" |
| Plantas | `plans[].src` + `planDownload` | visualizador com alternância cotada/mobiliada e zoom |
| Visitas 360° | `tours[]` (arquivo em `tours/` + poster) | seção "Visita 360°"; com 2 ou mais, aparece a lista de ambientes |
| Área construída | `areas.builtArea` (m², ex.: `86.5`) | substitui a área do terreno no destaque da seção Arquitetura |
| Slideshow do hero | `heroSlides[]` (chave da imagem, legenda, enquadramento) + `heroInterval` | ordem e tempo das imagens de abertura |
| Localização | `location.confirmed: true` + campos | endereço, mapa e distâncias |

### Adicionar as imagens que faltam

O site já espera estes arquivos. Basta salvá-los em `assets/img/` com os nomes abaixo (duas larguras cada) que eles aparecem sozinhos, no lugar certo da narrativa e na galeria:

- `a01-fachada-dia-800.webp` / `-1600.webp` → entra na galeria (o slideshow do hero é definido em `heroSlides`)
- `a02-sala-cozinha-…` → imagem panorâmica em "Cada espaço tem um propósito"
- `a03-suite-…` → capítulo "A suíte"
- `a07-banheiro-social-…`, `a09-corredor-…`

Para converter:

```bash
python3 -c "from PIL import Image; im=Image.open('A01.png').convert('RGB'); [im.resize((w, round(im.height*w/im.width)), Image.LANCZOS).save(f'assets/img/a01-fachada-dia-{w}.webp', quality=80, method=6) for w in (800,1600)]"
```

Para vídeos web, a partir do master 4K:

```bash
ffmpeg -i master.mp4 -vf scale=1920:-2 -c:v libx264 -crf 23 -preset slow -movflags +faststart -c:a aac -b:a 128k assets/video/filme-residencia-1080.mp4
```

## Publicar

Qualquer hospedagem estática serve: Netlify, Vercel, Cloudflare Pages ou GitHub Pages. Publique a pasta raiz.

Depois de publicar, troque `og:image` no `index.html` por uma URL absoluta (`https://seudominio.com.br/assets/img/og-cover.jpg`) para o preview funcionar no WhatsApp. Quando a fachada A01 chegar, gere um novo `og-cover.jpg` (1200×630) a partir dela.

## Testado

Larguras de 360, 390, 430, 768 e 1440 px, sem rolagem horizontal e sem erros no console. O site respeita `prefers-reduced-motion`, tem foco visível e navegação por teclado no lightbox e no menu.
