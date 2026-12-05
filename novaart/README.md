# NovaArt — portal editorial

Site do portal jornalístico **NovaArt**, uma produção da **Agência NoCorre**.
HTML5, CSS3 e JavaScript puro — sem framework e sem build.

## Páginas

```
index.html                      home
mar-vermelho.html               documentário (4 dias, 40 fotos, vídeo)

ARTE
  quadrinho-brasileiro.html     Pedro Marques Lopes
  podcast-mutantes-shaolin.html Pedro Marques Lopes · podcast + transcrição
  cinema-nacional.html          Matheus Delfino

DIREITOS
  cultura-coisa-de-bairro.html  Guilherme Chagas
  houston-sao-paulo.html        Guilherme Chagas
  favela-vive-ou-sobrevive.html Allan Pinheiro
  ia-designers.html             AUTORIA A CONFIRMAR

ECONOMIA
  giro-economico-quebrada.html  Allan Pinheiro · podcast

ESPORTE
  mulheres-no-futebol.html      Hebert Dabanovich
  futebol-americano.html        Matheus Delfino

LAZER
  domingo-nas-periferias.html   Allan Pinheiro

TENDÊNCIAS
  infancia-era-digital.html     Igor Avilla
  adolescencia.html             Igor Avilla · vídeo no YouTube
  a-pressa-da-noticia.html      Igor Avilla
```

Mais `style.css`, `script.js`, a pasta `assets/` e o `.nojekyll`.
**A pasta `assets/` tem que ficar no mesmo nível do `index.html`.**

## Abertura da home

A primeira tela (`.abertura`, seção 7 do `style.css`) é a capa do documentário
ocupando tudo, inteira clicável, levando para `mar-vermelho.html`. **Não há
título nem sinopse por cima**: a arte já traz o nome e a ficha técnica
impressos, e qualquer texto do site ali briga com os que já estão lá. O `h1`
existe em `.sr-only` — invisível na tela, mas presente para leitor de tela e
para o buscador. O único elemento sobreposto é o botão "Ver o documentário".

O degradê é só nas bordas, para a arte não terminar em corte reto: forte nas
duas laterais, leve em cima e embaixo.

No desktop a capa é `object-fit:cover` — a arte é 16:9 e a tela também fica
perto disso, então praticamente não corta. **Em telas estreitas vira
`contain`**: de pé, cortar deixaria o pôster pela metade, então ele aparece
inteiro e o vermelho preenche o resto, com o botão na faixa de baixo.

**Ao trocar essa imagem**, atualize o `src`/`srcset`, o `width`/`height` da tag
`.abertura__fundo` e o `<link rel="preload">` no topo do `index.html` — senão o
navegador baixa duas imagens.

A seção `.cover-story`, que repetia a capa logo abaixo, e a seção de newsletter
foram removidas a pedido da Agência.

## Assinatura do autor

No fim de cada matéria vai o bloco `.autor` (seção 21 do `style.css`): **só a
foto redonda e o nome de quem assina**. Os retratos ficam em
`assets/autores/<slug>.jpg`, cortados em quadrado, em 320 e 160 px — o
`border-radius:50%` faz o resto.

Hoje o bloco está nas nove matérias de Allan Pinheiro, Igor Avilla, Hebert
Dabanovich e Pedro Marques. As de Guilherme Chagas e Matheus Delfino ficam sem
ele até os retratos chegarem — nas matérias deles a assinatura é o nome real,
o apelido de brincadeira só aparece no Sobre nós.

## Menu suspenso: reportagens e colunas

Cada editoria abre um submenu de duas linhas: **Reportagens**, que leva à
seção da editoria na home, e **Colunas**, hoje marcada como "em breve". É CSS
puro, sem JavaScript.

Para ligar as colunas, abra `menu.py` e ponha o par `('Título',
'arquivo.html')` na lista `colunas` daquela editoria, depois rode o script —
ele reescreve o menu das 16 páginas e o item deixa de ser "em breve"
sozinho. Pelo combinado, Música entra em Arte, Moda em Tendências e Esporte
em Esporte.

## Sobre nós

A seção `#manifesto` virou "Sobre nós": o manifesto em cima e a grade `.equipe`
embaixo, com foto redonda, nome e apresentação de cada jornalista. Quem ainda
não mandou retrato aparece com um monograma das iniciais, de propósito, para a
vaga não passar despercebida.

## Colunas

As 15 colunas são páginas `coluna-<slug>.html`, geradas por `gerar_colunas.py`
a partir de `colunas.json`. Elas usam `domingo-nas-periferias.html` como molde,
então cabeçalho, menu e rodapé saem de lá e continuam iguais aos do resto do
site. O que distingue uma coluna de uma reportagem: filete vermelho no topo,
chapéu "Coluna · <Editoria>" e nenhuma foto de capa.

As fotos das colunas de Moda são da Getty Images, com licença confirmada pela
Agência, e estão creditadas em cada legenda. Na coluna de street style, o Word
não trazia as fotos posicionadas: o par de cada tendência foi montado pelo
conteúdo da imagem (zebra, bermuda, transparência, lenço e laranja).

`colunas.html` é a vitrine: foto redonda, área, mini bio e as colunas de cada
colunista.

No menu suspenso, **Colunas só aparece onde existe coluna cadastrada** — hoje
Arte, Esporte, Política e Tendências. Direitos, Economia e Lazer mostram só
Reportagens. Isso é automático: `menu.py` lê a lista `colunas` de cada editoria
e omite a linha quando está vazia.

| Editoria | Colunista | Colunas |
|---|---|---|
| Política | Cauã Dezordi | 4 |
| Arte (Música) | Bruno Hoffmann | 4 |
| Esporte | Amanda Alves | 2 |
| Esporte | João Dalvi | 1 |
| Tendências (Moda) | Kayan Brito | 4 |

## Infográfico padrão

O bloco `.dado` (seção 23 do `style.css`) substituiu as imagens de infográfico
em `a-pressa-da-noticia.html`. É HTML, não imagem: escala em qualquer tela, o
leitor de tela lê os números e dá para traduzir ou copiar. Cada linha tem
rótulo, valor e uma barra cuja largura vem da variável `--barra` no `style`. A
última linha usa `.dado__linha--fecho`, que inverte o contraste.

Para reaproveitar em outra matéria, copie o bloco e troque os valores.

## Carrosséis

O trilho (`.carousel__track`) é um **scroller de verdade** — `overflow-x:auto`
com `scroll-snap-type:x mandatory` —, não um `translateX` comandado pelo
JavaScript. Navegar é rolar: a seta, a bolinha e o dedo passam todos pelo mesmo
caminho, e o índice sai sempre do `scrollLeft`, então nunca saem de sincronia.

O esmaecimento vem da animação `carrossel-passagem` (seção 22 do `style.css`),
presa à posição com `animation-timeline:view(inline)`. O slide entra deslocado
16% e transparente, fica inteiro no centro e sai para o outro lado esmaecendo.
Como é dirigido pela rolagem, acompanha o dedo em vez de rodar num tempo fixo.
Quem anima é o `<figure>`, não o `<li>`: o `<li>` é o alvo do scroll-snap, e
transformá-lo atrapalharia o encaixe.

Só animamos `opacity` e `transform`, que a GPU resolve sozinha.

**Navegador sem suporte** a animação dirigida por rolagem: o `script.js` detecta
com `CSS.supports` e refaz o mesmo efeito com `Element.animate()` pausado, cujo
tempo é atualizado conforme a posição. Mesma curva, para não haver duas
aparências. Nada de polyfill.

**`prefers-reduced-motion`**: sem esmaecimento, sem deslocamento, sem passagem
automática e rolagem sem suavização — o carrossel continua inteiro e navegável.

## Desempenho

Cada foto tem versões de 400, 800, 1200 e 1600 px geradas ao lado do original
(`capa.jpg`, `capa-400.jpg`, `capa-800.jpg`…). O `srcset` de cada `<img>` deixa
o navegador baixar só a que cabe na tela. **Se trocar uma foto, gere as
variantes de novo** — senão o navegador continua servindo as antigas.

| | antes | depois |
|---|---|---|
| Home no celular | 401 KB | **147 KB** |
| Home no desktop | 569 KB | **480 KB** |
| Logo horizontal | 106 KB | **16 KB** |
| Logo vertical | 131 KB | **25 KB** |

Todas as imagens levam `width` e `height` (a página não "pula" enquanto
carrega) e `loading="lazy"`, menos a foto da abertura, que é pré-carregada
com `fetchpriority="high"` porque é o primeiro elemento da tela.

Testamos `content-visibility:auto` nas seções e **não** ficou: não houve ganho
de FCP e ele desalinhava a rolagem das âncoras do menu. O comentário na seção
20 do `style.css` registra isso para ninguém tentar de novo.

## Cabeçalho

O cabeçalho é `position:fixed` com `padding-top` compensando no `body`. Era
`sticky` e tremia: ao mudar de altura ele mexia no fluxo da página, o que mexia
no scroll, que reativava a mudança de altura — 114 trocas de estado numa única
rolagem. Agora são 2. A faixa de histerese (entra em 90 px, sai em 30 px) e o
`requestAnimationFrame` no `script.js` seguram o resto.

## Menu suspenso

O menu de cada editoria abre no hover em telas de 1081 px para cima
(`@media (hover:hover)`), no toque abre no primeiro toque e navega no segundo,
e no celular vira acordeão (`<details>`). Para mudar o que aparece em cada um,
edite a lista `MENU` e rode o gerador — hoje cada editoria lista as matérias
dela; quando entrarem colunas e reportagens, é só acrescentar na mesma lista.

## Mídia

| Arquivo | Tamanho | Observação |
|---|---|---|
| `assets/mar-vermelho/video.mp4` | 9,8 MB | H.264 1080p, `preload="none"` |
| `assets/podcast-benson/episodio.mp3` | 36 MB | 1 h 17 min, mono 64 kbps |
| `assets/podcast-giro/episodio.mp3` | 3,5 MB | 7 min 38 s, mono 64 kbps |

Áudio e vídeo só baixam quando a pessoa aperta o play. A entrevista da matéria
de adolescência está no YouTube (`qlIz4MuN9h8`), embutida por
youtube-nocookie e carregada só no clique — sem login e sem cookie antes disso.

## Capas ilustradas

Seis matérias vieram sem fotografia e receberam capas vetoriais feitas na
paleta do portal, todas marcadas como “Ilustração: NovaArt” na legenda:
cinema nacional, mulheres no futebol, futebol americano, IA x designers,
o domingo nas periferias e o podcast Giro Econômico. A do Favela Vive já foi
substituída pela fotografia real.
Quando chegarem fotos reais, basta substituir o arquivo `capa.jpg` da pasta.

## O que ainda falta

| Item | Onde | Observação |
|---|---|---|
| Autoria de IA x designers | `ia-designers.html` | hoje assina “Redação NovaArt”, por isso fica sem retrato no fim |
| Foto do Douglas Biankato | `a-pressa-da-noticia.html` | marcada no original, não veio no material |
| Créditos por foto | `mar-vermelho.html` | alternam entre Guilherme Chagas e Pedro Marques |
| Documentário completo | `mar-vermelho.html` | hoje é o trecho de 20 s |
| Números e dados | todas as matérias | nenhuma estatística foi conferida pela produção do site |
| Crédito da foto de capa | `favela-vive-ou-sobrevive.html` | a foto nova entrou sem nome do fotógrafo; a legenda está sem crédito |
| Crédito do carrossel | `quadrinho-brasileiro.html` | o documento aponta uma pasta do Drive para os créditos; as 12 legendas estão sem fotógrafo |
| Legenda de `_MG_0581` | `quadrinho-brasileiro.html` | veio no zip mas não tem legenda, por isso ficou fora do carrossel |
| Retrato e bio de Kayan Brito | `colunas.html` e Sobre nós | monograma no lugar da foto |
| Bios de Bruno Hoffmann, Amanda Alves e João Dalvi | `colunas.html` e Sobre nós | só o Cauã Dezordi mandou apresentação |
| Colunas | menu suspenso e páginas | a estrutura está pronta e vazia; falta o conteúdo |
| Páginas de editoria | — | as editorias são seções da home; quando houver volume, criar `arte.html`, `esporte.html` etc. |
| Domínio | `canonical` e `og:url` | trocar `https://novaart.com.br/` |
| Busca | `script.js` | falta ligar ao back-end |
| Colunas e reportagens no menu | menu suspenso | hoje só lista as matérias de cada editoria |

## Publicação

**GitHub Pages** — arquivos na raiz do repositório, depois
`Settings → Pages → Source: Deploy from a branch → main / (root)`.

**Vercel** — Framework Preset *Other*, sem build command, output `.`

## Acessibilidade

HTML semântico, `alt` em todas as fotos de conteúdo, foco visível, navegação
por teclado, `Esc` fecha busca e menu, carrosséis operáveis pelo teclado e
por arraste, transcrição completa do podcast em texto e respeito a
`prefers-reduced-motion`.

---

Desenvolvido por [Breno Oliveira](https://brenooliveira-six.vercel.app/).
