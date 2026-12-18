# Sistema de design — Nova Era

Documento de referência das decisões visuais. Implementação em `src/styles/global.css` e `src/config/site.ts`.

## 1. Conceito

**“A coroa feita de blocos.”** A identidade parte de uma coroa original construída em voxels, apoiada sobre uma pequena ilha flutuante de grama e pedra. O símbolo é geométrico e em degraus (lê bem em 16 px); a ilustração do hero é uma cena isométrica gerada por script, com cubos em ouro, grama dessaturada e pedra.

O conceito evita o portal cenográfico, gradientes roxo/azul, neon, glassmorphism indiscriminado e excesso de cards. O site é editorial: tipografia grande, linhas finas, muito espaço negativo e o dourado reservado a ações, detalhes e estados.

## 2. Paleta (tokens)

| Token | Hex | Uso |
| --- | --- | --- |
| `--ink-950` | `#0B0B0D` | Fundo principal |
| `--ink-900` | `#101012` | Seções elevadas, cartões, rodapé de cartões |
| `--ink-850` | `#141417` | Superfícies secundárias |
| `--ink-800` | `#1A1A1E` | Bordas suaves, botões fantasma |
| `--ink-700` | `#26262B` | Bordas de painéis e divisores |
| `--ink-600` | `#3A3A41` | Bordas de botão secundário |
| `--bone-50` | `#F7F3EA` | Títulos e texto de maior ênfase |
| `--bone-100` | `#EDE8DC` | Texto padrão |
| `--bone-200` | `#D6D0C2` | Parágrafos de apoio |
| `--bone-300` | `#B8B2A4` | Texto secundário |
| `--bone-400` | `#9A9487` | Metadados e legendas |
| `--gold-200` | `#F8E3AE` | Hover de links e destaques |
| `--gold-300` | `#F0D48A` | Links, rótulos de seção |
| `--gold-400` | `#E3B85C` | Ação primária, marcadores, foco |
| `--gold-500` | `#C9963A` | Hover de bordas |
| `--gold-600` | `#A87A2C` | Detalhes |
| `--gold-700` | `#6E4F1C` | Bordas de estados pendentes |
| `--moss-400` | `#9BB877` | Estado “disponível” (loja/contato) |
| `--moss-600` | `#5B7442` | Borda de estado disponível |

Contraste: texto principal `#F7F3EA` sobre `#0B0B0D` ≈ 17:1; texto secundário `#B8B2A4` ≈ 9,4:1; metadados `#9A9487` ≈ 6,3:1; botão primário `#0B0B0D` sobre `#E3B85C` ≈ 10:1. A verificação automatizada com axe-core (WCAG 2.1 AA) não encontrou violações críticas ou sérias.

## 3. Tipografia

- **Títulos:** Bricolage Grotesque Variable (200–800), auto-hospedada. Peso 650–700, entrelinha 0.98–1.04, letter-spacing −0.025 a −0.035em.
- **Texto:** Instrument Sans Variable (400–700), auto-hospedada. Corpo 17 px, entrelinha 1.65.
- **Escala:** H1 do hero `clamp(2.75rem, 11vw, 4.75rem)`; H2 de seção `clamp(2rem, 4.2vw, 3.25rem)`; H3 `1.375rem`; corpo `1.0625rem`; apoio `0.9375rem`; metadados `0.8125rem`; rótulos `0.875rem`.
- **Regras:** `text-wrap: balance` em títulos, `text-wrap: pretty` em parágrafos, largura de leitura ≤ 62–68ch, sem caixa alta em blocos de texto.

## 4. Layout e espaçamento

- Container: `min(100% − 2×gutter, 1200px)`; gutter 20 px (mobile), 32 px (tablet), 24 px (≥1200 px).
- Grid de 12 colunas conceitual: hero 7/5; “O servidor” 5/7; FAQ 4/7; rodapé 5/3/3/3.
- Espaçamento em múltiplos de 8 px (`--space-1` a `--space-16`). Seções com `clamp(72px, 9vw, 128px)`.
- Breakpoints: 640 px (separadores do hero), 768 px (grade de fatos, FAQ, rodapé em 3 colunas), 900 px (hero em 2 colunas, passos em 3 colunas, menu desktop), 1024 px (rodapé em 4 colunas), 1200 px (ajuste de gutter e título).
- Raios: 6 px (links do menu), 10 px (botões e painéis), 16 px (faixas e cartões), 999 px (pílulas de status).

## 5. Componentes

- **Botões:** primário (ouro), secundário (contorno), fantasma (superfície escura), tamanho pequeno (44 px de altura mínima). Estados hover, active, focus-visible e disabled. Alvo mínimo de 44 px.
- **Cabeçalho:** fixo, fundo translúcido com blur apenas ao rolar; menu mobile em painel com `aria-expanded`, fechamento por Escape e clique em link.
- **Painel de IP:** estado pendente (“Em breve”, botão desativado, ajuda) e estado configurado (endereço real, cópia com confirmação em região `aria-live`).
- **Faixa da loja:** um único bloco convidando para a página separada, que abre em nova aba.
- **FAQ:** `<details>/<summary>` nativo, ícone de mais que gira ao abrir.
- **Loja:** produto em destaque (VIP) em painel de duas colunas com benefícios; demais produtos em lista com divisórias finas (evita grade de cards idênticos). Estados: `Aguardando confirmação`, `Valor preliminar`, `Disponível`, `Em breve`, `Indisponível`.
- **Documentos legais:** cabeçalho com breadcrumb, data, aviso de preparação e blocos tracejados “Pendente de confirmação”.
- **Rodapé:** marca, navegação, institucional, comunidade, aviso de não afiliação em destaque e linha final.

## 6. Movimento

- Uma única entrada orquestrada no hero (título, texto, ações e ilustração em sequência de ~900 ms) e flutuação suave da ilustração (9 s).
- Microinterações de 160–240 ms em botões, links e ícones.
- `prefers-reduced-motion: reduce` desliga animações e transições e força rolagem instantânea.
- Nada de scroll-jacking, bibliotecas de animação ou efeitos que bloqueiem leitura.

## 7. Acessibilidade

- HTML semântico (`header`, `nav`, `main`, `section`, `article`, `footer`), um único `h1` por página, hierarquia de headings.
- Link “Pular para o conteúdo” visível ao focar.
- Foco visível global (`outline: 2px solid var(--gold-300)` com offset).
- Menu mobile com `aria-expanded`, `aria-controls` e rótulo dinâmico.
- Ícones decorativos com `aria-hidden`; links externos indicam “(abre em nova aba)” para leitores de tela.
- Região `role="status" aria-live="polite"` para o resultado da cópia do IP.
- Imagens com `width`, `height` e `alt`; ilustração decorativa do CTA com `alt=""`.
- Contraste AA verificado por axe-core em desktop e mobile.

## 8. Regras para mobile

- Mobile-first: o hero empilha texto e ilustração; a ilustração aparece após o conteúdo principal.
- Sem rolagem horizontal em 360, 390, 768, 1024 e 1366 px (verificado por teste automatizado).
- Separadores do hero ocultos abaixo de 640 px; rodapé em 3 colunas a partir de 768 px e 4 a partir de 1024 px; passos em coluna única até 900 px.
- Alvos de toque principais com ≥ 44 px.

## 9. Voz e conteúdo

- Português do Brasil, frases curtas, voz ativa, sem slogans vazios.
- Tudo que não foi confirmado aparece como pendente: IP (“Em breve”), versão (“1.20.1 (em confirmação)”), preços (“Valor preliminar”), regras (“Ainda não há regras oficiais publicadas”), e-mail e WhatsApp (não publicados).
- Nenhuma estatística, depoimento, contagem de jogadores ou prova social inventada.
