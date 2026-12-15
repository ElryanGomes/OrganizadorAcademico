
import { Estudante } from "../dominio/Estudante.js";
import { Workspace } from "../dominio/Workspace.js";

import type {
    EstudanteDTO,
    WorkspaceDTO
} from "../dominio/dtos.js";

function serializarWorkspace(
    workspace: Workspace
): WorkspaceDTO {

    const dados: WorkspaceDTO = {
        // Dados básicos do Workspace.
        codigo: workspace.codigo,
        nome: workspace.nome,
        professor: workspace.professor,

        // Obtém os itens acadêmicos do Workspace.
        // O map percorre cada item e transforma o objeto de domínio
        // no DTO correspondente, chamando converterParaSalvar() no próprio item.
        itens: workspace.listarItens().map(
            (item) => item.converterParaSalvar()
        )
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

    return {
        nome: estudante.nome,

        // Obtém todos os Workspaces do estudante.
        // O map percorre cada Workspace e o converte para DTO.
        // Para isso, utiliza a função serializarWorkspace() que criamos.
        workspaces: estudante.listarWorkspaces().map(
            (workspace) => serializarWorkspace(workspace)
        )
    };
}