import { Estudante } from "../src/dominio/Estudante.js";
import { Workspace } from "../src/dominio/Workspace.js";
import { AtividadePratica } from "../src/dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "../src/dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "../src/dominio/Lembrete.js";
import { serializarEstudante } from "../src/persistencia/serializacao.js";
import { hidratarWorkspace } from "../src/persistencia/hidratacao.js";

// Cria um estudante para o teste.
const estudante = new Estudante("Jhonatan");

// Cria um Workspace.
const poo = new Workspace(
    "POO",
    "Programação Orientada a Objetos",
    "Iallen Gábio"
);

// Cria uma atividade prática.
const atividade = new AtividadePratica(
    "Lista 1",
    "Exercícios de herança",
    "POO",
    new Date("2027-06-30T00:00"),
    "PROFESSOR"
);

// Cria uma atividade prática que será concluída.
const atividadeConcluida = new AtividadePratica(
    "Exercício de polimorfismo",
    "Implementar exemplos de polimorfismo",
    "POO",
    new Date("2027-07-10T00:00"),
    "AUTOESTUDO"
);

// Marca a atividade como concluída.
// Esse método também registra a data de conclusão.
atividadeConcluida.marcarComoConcluida();

// Cria um trabalho em grupo.
const trabalho = new TrabalhoEmGrupo(
    "Trabalho final",
    "Organizador Acadêmico",
    "POO",
    new Date("2027-06-20T00:00"),
    ["Ana", "Bruno"],
    "Desenvolvedor"
);


// Adiciona etapas ao trabalho em grupo.
trabalho.adicionarEtapa({
    titulo: "Desenvolvimento do sistema",
    responsavel: "Ana",
    entregue: true
});

trabalho.adicionarEtapa({
    titulo: "Documentação do projeto",
    responsavel: "Bruno",
    entregue: false
});

// Cria um lembrete.
const lembrete = new Lembrete(
    "Prova na sexta",
    "Estudar herança",
    "POO",
    "Aviso de Aula"
);


// Cria um lembrete com data de aviso.
const lembreteCompleto = new Lembrete(
    "Entrega do trabalho",
    "Não esquecer de enviar o trabalho de POO",
    "POO",
    "Importante",
    new Date("2027-07-15T00:00")
);

// Ativa a fixação do lembrete.
lembreteCompleto.alternarFixacao();

// Arquiva o lembrete.
lembreteCompleto.arquivar();

// Adiciona os três itens ao Workspace.
poo.adicionarItem(atividade);
poo.adicionarItem(trabalho);
poo.adicionarItem(lembrete);
poo.adicionarItem(atividadeConcluida);
poo.adicionarItem(lembreteCompleto);

// Adiciona o Workspace ao estudante.
estudante.adicionarWorkspace(poo);

// Converte o estudante para EstudanteDTO.
const estudanteDTO = serializarEstudante(estudante);

// Exibe o resultado da serialização.
console.log(
    JSON.stringify(estudanteDTO, null, 2)
);


// Recupera o primeiro Workspace do DTO.
const primeiroWorkspaceDTO = estudanteDTO.workspaces[0];

// Verifica se o Workspace realmente existe.
if (primeiroWorkspaceDTO === undefined) {
    throw new Error("Nenhum Workspace encontrado no DTO.");
}

// Recupera o Workspace a partir do DTO.
const workspaceHidratado = hidratarWorkspace(primeiroWorkspaceDTO);

// Cria um novo estudante utilizando o nome original.
const estudanteHidratado = new Estudante(estudanteDTO.nome);

// Adiciona o Workspace recuperado ao novo estudante.
estudanteHidratado.adicionarWorkspace(workspaceHidratado);

// Serializa novamente o estudante recuperado.
const estudanteSerializadoNovamente = serializarEstudante(
    estudanteHidratado
);

// Compara o DTO original com o DTO gerado novamente.
const resultadoOriginal = JSON.stringify(estudanteDTO);
const resultadoFinal = JSON.stringify(estudanteSerializadoNovamente);

console.log(
    "\nOs dados foram preservados?",
    resultadoOriginal === resultadoFinal
);