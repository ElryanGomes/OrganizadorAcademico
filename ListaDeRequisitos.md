# Lista de requisitos — AcademiaFlow (Organizador Acadêmico)

## Regras de ouro [PDF §1.1, §4, §6.2]

- O Domínio não conhece a Visão: nenhuma classe de `src/dominio/` usa `document`, `window`, `alert` ou `localStorage`.
- A Visão não decide regras: a tela só chama métodos do Domínio e exibe o resultado.
- TypeScript estrito, sem `any`.
- Polimorfismo de verdade: sem `if/switch/instanceof` para checar tipo.
- Todo integrante explica o Domínio na arguição ("foi a IA que fez" = nota zero no critério individual).

---

## 1. Entregáveis e Git [PDF §7.2]

- [x] ENT-01 Repositório Git remoto criado.
- [x] ENT-02 Todos os integrantes commitam: o histórico mostra a equipe toda.
- [x] ENT-03 `README.md` com instruções `npm install` e `npm start`.
- [x] ENT-04 `docs/diagrama.puml` e imagem exportada (PNG ou SVG) no repositório.
- [x] ENT-05 `src/dados-iniciais.json` no repositório.
- [x] ENT-06 Clonar do zero e rodar `npm install` e `npm start` sem ajuste manual.

## 2. Configuração do projeto [PDF §4, §7.2]

- [x] CFG-01 Pastas `src/dominio`, `src/persistencia`, `src/visao`, `docs`.
- [x] CFG-02 `tsconfig.json` com `"strict": true`.
- [x] CFG-03 `.gitignore` com `node_modules` e a pasta de build.
- [x] CFG-04 `npm start` compila e abre a aplicação no navegador [Grupo].
- [x] CFG-05 `npm run demo` exercita só o Domínio no console [Grupo] (o PDF diz que o Domínio deve ser "testável via código ou console").

## 3. Diagrama de classes UML [PDF §7.2, §7.1.3]

- [x] UML-01 Documenta as classes do Domínio: `ItemAcademico` (abstrata), `AtividadePratica`, `TrabalhoEmGrupo`, `Lembrete`, `Workspace`, `Estudante`, `Dashboard`.
- [x] UML-02 Atributos com visibilidade e tipo, métodos com visibilidade, parâmetros e retorno; abstratos marcados.
- [x] UML-03 Relacionamentos: herança, composição `Workspace` 1 → 0..* `ItemAcademico`, agregação `Estudante` 1 → 0..* `Workspace`, composição dos tipos auxiliares (`ItemChecklist`, `EtapaTrabalho`).
- [x] UML-04 Tipos do diagrama em TypeScript (`string`, `number`, `Array<>`, `Map<string, number>`).
- [x] UML-05 Código e diagrama iguais ("fidelidade ao diagrama" é critério de avaliação). Atualizar o `.puml` a cada mudança de assinatura.
- [ ] UML-06 Todos conseguem explicar cada seta e decisão.

**Diferenças entre o diagrama e o código que ainda precisam ser resolvidas (issue #52):**
- [ ] UML-07 Datas injetáveis (`hoje?: Date`) nos métodos que dependem da data atual.
- [x] UML-08 `TrabalhoEmGrupo` sem duplicar `dataLimite`, `concluida`, `dataConclusao`, `verificarSeAtrasada` e `calcularDiasRestantes`.
- [x] UML-09 `ItemAcademico` do diagrama igual ao código (atributos, getters, `validarTitulo(titulo): void`).
- [x] UML-10 Progresso do checklist em `AtividadePratica`.

## 4. Domínio: `ItemAcademico` [PDF §3.2.1, UML]

- [x] IT-01 Classe `abstract`, não instanciável diretamente.
- [x] IT-02 Atributos protegidos: `id: string` (gerado no cadastro, único, imutável), `titulo: string`, `descricao: string`, `dataCriacao: Date`, `workspaceId: string`.
- [x] IT-03 Validação de título: não vazio nem só espaços.
- [x] IT-04 Validação de descrição [Grupo]: limite definido pelo grupo (ex.: até 500 caracteres).
- [x] IT-05 Consulta do identificador (getter) e `obterResumo(): string`.
- [x] IT-06 Abstrato `obterCategoria(): string`.
- [x] IT-07 Abstrato `estaPendente(): boolean`.
- [x] IT-08 Abstrato `obterExibicaoFormatada(): string`.
- [x] IT-09 Métodos concretos com resposta padrão, sobrescritos pelas filhas [UML]: `estaConcluido(hoje?)`, `estaAtrasado(hoje?)`, `estaFixado()`, `obterDataLimite()`, `obterOrigem()`. Servem para o `Workspace` filtrar e ordenar sem `instanceof`.
- [x] IT-10 `Date` protegido: copiar ao receber e ao devolver.
- [x] IT-11 Sem setters que quebrem invariantes (`id` e `dataCriacao` nunca mudam).
- [ ] IT-12 Saber responder: por que esses três métodos são abstratos?

## 5. Domínio: `AtividadePratica` [PDF §3.2.2, UML]

- [x] AT-01 `dataLimite: Date`.
- [x] AT-02 `concluida: boolean`, inicia `false`.
- [x] AT-03 `dataConclusao?: Date`, preenchida só ao concluir.
- [x] AT-04 `origem: "PROFESSOR" | "AUTOESTUDO"`.
- [x] AT-05 `checklist: Array<{ descricao: string, feita: boolean }>`, opcional, começa vazio.
- [x] AT-06 `linkEntrega?: string`.
- [x] AT-07 `estaPendente()` retorna `true` enquanto `concluida === false`.
- [x] AT-08 `marcarComoConcluida()`: `concluida = true` e `dataConclusao` com a data atual.
- [x] AT-09 `verificarSeAtrasada(hoje?)`: pendente e prazo vencido.
- [x] AT-10 `calcularDiasRestantes(hoje?)`: dias até o prazo.
- [x] AT-11 Checklist: adicionar item, marcar como feito, calcular progresso, sem expor o array.
- [x] AT-12 `obterCategoria()` ("Atividade Prática") e `obterExibicaoFormatada()`.
- [x] AT-13 Sobrescreve `estaConcluido`, `estaAtrasado`, `obterDataLimite` e `obterOrigem`.

## 6. Domínio: `TrabalhoEmGrupo` [PDF §3.2.3, UML]

- [x] TG-01 Herda `dataLimite`, `concluida` e `dataConclusao` de atividade, sem duplicar código.
- [x] TG-02 `colegasDeEquipe: string[]`.
- [x] TG-03 `papelDoAluno: string`.
- [x] TG-04 `etapas: Array<{ titulo: string, responsavel: string, entregue: boolean }>`.
- [x] TG-05 `estaPendente()` retorna `true` enquanto o trabalho não estiver 100% finalizado.
- [x] TG-06 Marcar etapa como entregue (erro claro se a etapa não existir) [Grupo].
- [x] TG-07 Progresso percentual da equipe, tratando zero etapas.
- [x] TG-08 `verificarConclusaoTotal(): boolean` [UML].
- [x] TG-09 Listas internas encapsuladas (cópia ou `ReadonlyArray`).
- [x] TG-10 `obterCategoria()` ("Trabalho em Grupo") e `obterExibicaoFormatada()`.

## 7. Domínio: `Lembrete` [PDF §3.2.4, UML]

- [x] LE-01 `dataAviso?: Date`.
- [x] LE-02 `fixado: boolean`.
- [x] LE-03 `etiqueta: string` (ex.: "Aviso de Aula", "Material Necessário").
- [x] LE-04 `arquivado: boolean` [UML].
- [x] LE-05 `alternarFixacao()` inverte `fixado`.
- [x] LE-06 `arquivar()` e `desarquivar()` [UML].
- [x] LE-07 `estaPendente()` retorna `false` por padrão; `true` só com `dataAviso` futura e lembrete não arquivado.
- [x] LE-08 `obterCategoria()` ("Lembrete") e `obterExibicaoFormatada()`.
- [x] LE-09 Sobrescreve `estaFixado()` e `obterDataLimite()` onde necessário.

## 8. Domínio: `Workspace` [PDF §3.1, UML]

- [x] WS-01 Atributos: `codigo`, `nome`, `professor`, `salaOuLink?`, `horario?`.
- [x] WS-02 `codigo` e `nome` obrigatórios (sem vazio nem só espaços).
- [x] WS-03 Coleção de `ItemAcademico` privada, nunca exposta.
- [x] WS-04 `adicionarItem`, `buscarItemPorId`, `removerItem`, `listarItens` (devolve cópia).
- [x] WS-05 Impedir itens com `id` duplicado e `workspaceId` incoerente ("integridade das coleções", PDF §7.1).
- [x] WS-06 `listarPendentes()`, `listarConcluidos()` e `listarAtrasados(hoje?)`.
- [x] WS-07 `calcularTotalAtividades()`.
- [x] WS-08 `calcularTaxaConclusao()`, tratando workspace sem atividades.
- [x] WS-09 Tudo resolvido por métodos polimórficos, sem `instanceof`.

## 9. Busca, filtros e ordenação [PDF §3.3, UML]

- [x] BF-01 Filtrar atividades pendentes (`listarPendentes`).
- [x] BF-02 Filtrar atividades concluídas (`listarConcluidos`).
- [x] BF-03 Filtrar lembretes fixados (`filtrarLembretesFixados`).
- [x] BF-04 Ordenar por prazo mais próximo (`ordenarPorPrazo`); itens sem prazo vão para o fim.
- [x] BF-05 Ordenar por data de cadastro (`ordenarPorDataCriacao`).
- [x] BF-06 Ordenar por origem (`ordenarPorOrigem`): professor × autoestudo.
- [x] BF-07 Busca textual por título ou descrição (`buscarPorTexto`).
- [x] BF-08 Toda consulta devolve uma lista nova, sem alterar a original.
- [x] BF-09 Nenhuma consulta usa `instanceof` ou `switch` por tipo.

## 10. Painel do estudante: `Estudante` e `Dashboard` [PDF §3.4, UML]

- [x] PN-01 `Estudante`: adicionar, remover, buscar por código e listar workspaces.
- [x] PN-02 Código de workspace único [Grupo].
- [x] PN-03 `Dashboard.obterProximosPrazos()`: pendentes de todos os workspaces, vencendo em 7 dias, ordenados.
- [x] PN-04 `Dashboard.obterAtividadesAtrasadas()`: atrasadas de todas as disciplinas.
- [x] PN-05 `Dashboard.obterLembretesFixados()`: mural de todos os workspaces.
- [x] PN-06 `Dashboard.contarAtividadesConcluidasNaSemana()`.
- [x] PN-07 `Dashboard.contarAtividadesConcluidasNoMes()`.
- [x] PN-08 `Dashboard.contarPendenciasPorDisciplina()`.
- [x] PN-09 Definir "semana" e "mês" e documentar [Grupo].
- [x] PN-10 Saber responder: como a tela pede as tarefas em atraso sem violar o Domínio? [PDF §7.1.4]

## 11. Dados iniciais e persistência [PDF §5]

- [x] DD-01 `dados-iniciais.json` com no mínimo 4 disciplinas reais de ADS.
- [x] DD-02 De 3 a 4 itens por disciplina, misturando atividades, trabalhos em grupo e lembretes com etiqueta.
- [x] DD-03 Situações variadas: pendentes nos próximos dias, concluídas e pelo menos uma em atraso.
- [x] DD-04 Alterações da tela (novas atividades, conclusões, lembretes) salvas no `localStorage`, na camada de Visão.
- [x] DD-05 A informação não se perde ao recarregar a página.
- [x] DD-06 Storage vazio carrega o `dados-iniciais.json` [Grupo].
- [x] DD-07 Recriar instâncias reais das classes a partir do JSON (campo `tipo` + fábrica), fora de `dominio/` [Grupo].
- [x] DD-08 Converter datas texto ↔ `Date` [Grupo].
- [x] DD-09 Tratar JSON corrompido sem quebrar a tela [Grupo].
- [x] DD-10 Resolver o envelhecimento das datas (datas relativas ou ajuste perto da apresentação) [Grupo].

## 12. Camada de Visão [PDF §3.4, §4, §6.1, §7.1.2]

- [x] VI-01 HTML, CSS e script de renderização em `src/visao/`.
- [x] VI-02 Dashboard como tela principal.
- [x] VI-03 Navegação entre workspaces.
- [x] VI-04 Cadastro de atividade, com origem professor ou autoestudo.
- [x] VI-05 Cadastro de lembrete.
- [x] VI-06 Cadastro de trabalho em grupo [Grupo] (o domínio e os dados iniciais o exigem).
- [x] VI-07 Marcar conclusão, checklist e etapas, e fixar/desafixar lembrete.
- [x] VI-08 Filtros, ordenação e busca chamando o Domínio.
- [x] VI-09 Alerta visual de atraso e etiquetas coloridas.
- [x] VI-10 Exibir erros de validação do Domínio (`try/catch` na Visão).
- [x] VI-11 A tela não calcula atraso, progresso, taxa nem ordenação.
- [x] VI-12 Todos sabem explicar como a tela chama o Domínio e onde está o `localStorage`.

## 13. Qualidade e arquitetura [PDF §7.1.3]

- [x] QC-01 `src/dominio/` não importa de `visao/` nem de `persistencia/`.
- [x] QC-02 Zero `document`, `window`, `alert`, `localStorage` em `src/dominio/`.
- [x] QC-03 Zero `any` no projeto.
- [x] QC-04 Zero `instanceof` e `switch` por tipo no Domínio.
- [x] QC-05 Encapsulamento: atributos `private`/`protected`, coleções nunca expostas.
- [x] QC-06 Invariantes validadas no construtor e nos métodos que mudam estado.
- [x] QC-07 Composição e agregação como no UML.
- [x] QC-08 Compila sem erros com `strict` ligado.
- [x] QC-09 Sem código de teste provisório nem `console.log` esquecido.

## 14. Avaliação [PDF §7.1]

- [ ] AV-01 Anotar as datas dos Status Reports (definidas pelo professor).
- [ ] AV-02 Status Reports: mostrar evolução da modelagem, tirar dúvidas conceituais e demonstrar os primeiros métodos de domínio funcionando.
- [ ] AV-03 Apresentação final: navegação entre workspaces, cadastro de atividades (professor e autoestudo), lembretes, conclusões, filtros e Dashboard.
- [ ] AV-04 Ensaiar a demonstração.
- [ ] AV-05 **Arguição individual**: todos respondem, por exemplo: por que esse método é abstrato na base? Onde está garantido o encapsulamento da lista de atividades? Como a tela solicita as tarefas em atraso sem violar as regras de domínio?
- [ ] AV-06 Todos explicam herança, polimorfismo sem `instanceof` e datas injetáveis.
- [ ] AV-07 Simulado de arguição entre os integrantes.

---

## 15. Decisões do grupo

| # | Assunto | Como ficou no código |
| --- | --- | --- |
| 1 | Herança de `TrabalhoEmGrupo` | Herda de `AtividadePratica`, sem duplicar código |
| 2 | Quem conta como "atividade" no total e na taxa de conclusão | Método `contaComoAtividade()`: `false` na base, `true` nas atividades |
| 3 | Concluir uma atividade já concluída | Nada muda, a data de conclusão original é mantida |
| 4 | Trabalho em grupo com todas as etapas entregues | É concluído automaticamente |
| 5 | "Semana" e "mês" | Semana de segunda a domingo; mês do calendário |
| 6 | `contemTexto` em `ItemAcademico` | Não existe: a busca é feita por `buscarPorTexto` no `Workspace` |
| 7 | `null` ou `undefined` nos retornos opcionais | `undefined` |
| 8 | `Estudante` + `Dashboard` ou uma classe só | Duas classes |
| 9 | Prazo no passado ao cadastrar | É aceito |
| 10 | Busca | Ignora maiúsculas (não ignora acentos); busca vazia devolve tudo |

## 16. Ordem do trabalho

| Fase | Tópicos | Marco de saída |
| --- | --- | --- |
| 1. Base | 1, 2, 3 | Repositório rodando, UML corrigido e aprovado |
| 2. Hierarquia | 4, 5, 6, 7 | Quatro classes rodando no console |
| 3. Agregado e consultas | 8, 9 | `Workspace` com filtros, ordenação e busca |
| 4. Painel e dados | 10, 11 | `Estudante` e `Dashboard` calculando; JSON carregando |
| 5. Visão | 12 | Tela completa consumindo só o Domínio |
| 6. Fechamento | 13, 14 | Verificação final, ensaio e simulado de arguição |