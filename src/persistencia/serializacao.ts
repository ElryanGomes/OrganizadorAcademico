
import { Estudante } from "../dominio/Estudante.js";
import { Workspace } from "../dominio/Workspace.js";

import type {
    EstudanteDTO,
    WorkspaceDTO,
    ItemAcademicoDTO
} from "../dominio/dtos.js";

function serializarWorkspace(
    workspace: Workspace
): WorkspaceDTO {

    const itens: ItemAcademicoDTO[] = [];

    // Percorre cada item e transforma o objeto de domínio
    // no DTO correspondente, chamando converterParaSalvar() no próprio item.
    for (const item of workspace.listarItens()) {
        itens.push(item.converterParaSalvar());
    }

    const dados: WorkspaceDTO = {
        // Dados básicos do Workspace.
        codigo: workspace.codigo,
        nome: workspace.nome,
        professor: workspace.professor,

        itens: itens
    };

    // Dados opcionais do Workspace.
    // Só são incluídos se existirem.
    if (workspace.salaOuLink !== undefined) {
        dados.salaOuLink = workspace.salaOuLink;
    }

    if (workspace.horario !== undefined) {
        dados.horario = workspace.horario;
    }

    return dados;
}


export function serializarEstudante(
    estudante: Estudante
): EstudanteDTO {

    const workspaces: WorkspaceDTO[] = [];

    // Percorre cada Workspace e o converte para DTO,
    // utilizando a função serializarWorkspace() que criamos.
    for (const workspace of estudante.listarWorkspaces()) {
        workspaces.push(serializarWorkspace(workspace));
    }

    return {
        nome: estudante.nome,
        workspaces: workspaces
    };
}