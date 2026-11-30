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
cinema nacional, mulheres no futebol, futebol americano, a favela vive,
IA x designers, o domingo nas periferias e o podcast Giro Econômico.
Quando chegarem fotos reais, basta substituir o arquivo `capa.jpg` da pasta.

## O que ainda falta

| Item | Onde | Observação |
|---|---|---|
| Autoria de IA x designers | `ia-designers.html` | hoje assina “Redação NovaArt” |
| Foto do Douglas Biankato | `a-pressa-da-noticia.html` | marcada no original, não veio no material |
| Fotos do quadrinho | `quadrinho-brasileiro.html` | o texto cita 4 fotos, só a capa foi enviada |
| Créditos por foto | `mar-vermelho.html` | alternam entre Guilherme Chagas e Pedro Marques |
| Documentário completo | `mar-vermelho.html` | hoje é o trecho de 20 s |
| Números e dados | todas as matérias | nenhuma estatística foi conferida pela produção do site |
| Páginas de editoria | — | as editorias são seções da home; quando houver volume, criar `arte.html`, `esporte.html` etc. |
| Domínio | `canonical` e `og:url` | trocar `https://novaart.com.br/` |
| Newsletter e busca | `script.js` | falta ligar ao back-end |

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
