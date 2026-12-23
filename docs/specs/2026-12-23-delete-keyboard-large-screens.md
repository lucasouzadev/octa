# Spec: telas de apagar, teclado e telas grandes

## Objetivo
Cada tela se adapta ao aparelho: o desenho não cobre o texto, o botão principal continua à vista com o teclado aberto, e tablet/desktop não usam folha no rodapé.

## Pronto quando
1. Telas de apagar (vídeo, vídeo fora do ar, coleção): desenho, texto e botões não se sobrepõem em 320x568, 390x844, 844x390, 834x1194 e 1440x900.
2. Celular em pé: desenho em cima, texto embaixo. Deitado: lado a lado. Tela grande: conjunto centralizado, botões lado a lado.
3. Vídeo sem miniatura mostra um cartão cheio no lugar da imagem.
4. Lixeira e busca usam formas cheias, no desenho escolhido. O desenho da busca fica centralizado.
5. Teclado: em /add, /c/new e Editar vídeo, campo em foco e botão principal ficam inteiros na área visível (alturas simuladas 315, 508 e 190). "Colar" tem pelo menos 44px, e o texto de exemplo do link não fica cortado em 320px.
6. Tablet e desktop: Mais ações e Mover abrem como menu ao lado do botão; Organizar e Editar vídeo abrem em painel central, sem alça de arrastar. Esc e clique fora fecham; o foco volta ao botão.
7. Celular: a folha continua como hoje.
8. pnpm check, pnpm test e a suíte E2E completa passam.

## Fora de escopo
Player, miniaturas, 3D, API, textos do app, PR, merge e deploy.

## Escolhas padrão
- Apagar em tela grande continua em laranja de tela cheia, porque é a tela de ação já aprovada.
- "Tela grande" = largura e altura de pelo menos 600px. Celular deitado continua com folha.

## Registro
Atualizar DESIGN.md, OWNER_DECISIONS.md, AGENTS.md seção 4 e sheet-rule.spec.ts: a regra "mesmo layout em toda tela" passa a ter a exceção de menus e painéis.

## Não provado por teste automático
O teclado real do iPhone/iPad cobre a página em vez de encolhê-la. Precisa de teste físico.
