import { Workspace } from "./dominio/Workspace.js";
import { ItemAcademico } from "./dominio/ItemAcademico.js";

function mostrar(titulo: string, itens: ItemAcademico[]): void {
    console.log(`\n${titulo}`);
    for (const item of itens) {
        console.log(`- ${item.obterExibicaoFormatada()}`);
    }
}

const poo = new Workspace("POO", "Programação Orientada a Objetos", "Iallen Gábio");
console.log(`Disciplina criada: ${poo.nome}`);

mostrar("TODOS OS ITENS", poo.listarItens());