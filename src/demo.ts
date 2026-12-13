import { Workspace } from "./dominio/Workspace.js";
import { ItemAcademico } from "./dominio/ItemAcademico.js";
import { AtividadePratica } from "./dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "./dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "./dominio/Lembrete.js";

function mostrar(titulo: string, itens: ItemAcademico[]): void {
    console.log(`\n${titulo}`);
    for (const item of itens) {
        console.log(`- ${item.obterExibicaoFormatada()}`);
    }
}

const poo = new Workspace("POO", "Programação Orientada a Objetos", "Iallen Gábio");
console.log(`Disciplina criada: ${poo.nome}`);

const lista1 = new AtividadePratica("Lista 1", "Exercícios de herança", "POO", new Date("2027-06-30T00:00"), "PROFESSOR");
const lista0 = new AtividadePratica("Lista 0", "Exercícios de classes", "POO", new Date("2026-11-20T00:00"), "PROFESSOR");
const estudo = new AtividadePratica("Revisar polimorfismo", "Resumo da videoaula", "POO", new Date("2027-06-15T00:00"), "AUTOESTUDO");
const trabalho = new TrabalhoEmGrupo("Trabalho final", "Organizador Acadêmico", "POO", new Date("2027-06-20T00:00"), ["Ana", "Bruno"], "Desenvolvedor");
trabalho.adicionarEtapa({ titulo: "Implementar o domínio", responsavel: "Ana", entregue: false });
const lembrete = new Lembrete("Prova na sexta", "Estudar herança", "POO", "Aviso de Aula");

poo.adicionarItem(lista1);
poo.adicionarItem(lista0);
poo.adicionarItem(estudo);
poo.adicionarItem(trabalho);
poo.adicionarItem(lembrete);

mostrar("TODOS OS ITENS", poo.listarItens());

estudo.marcarComoConcluida();
lembrete.alternarFixacao();

console.log(`\nRevisar polimorfismo está concluída? ${estudo.estaConcluido()}`);
console.log(`Prova na sexta está fixada? ${lembrete.estaFixado()}`);

mostrar("PENDENTES", poo.listarPendentes());
mostrar("CONCLUÍDOS", poo.listarConcluidos());
mostrar("ATRASADOS", poo.listarAtrasados());
mostrar("LEMBRETES FIXADOS", poo.filtrarLembretesFixados());
mostrar("BUSCA POR 'herança'", poo.buscarPorTexto("herança"));

mostrar("POR PRAZO", poo.ordenarPorPrazo());
mostrar("POR DATA DE CRIAÇÃO", poo.ordenarPorDataCriacao());
mostrar("POR ORIGEM", poo.ordenarPorOrigem());

console.log(`\nTAXA DE CONCLUSÃO: ${poo.calcularTaxaConclusao()}%`);