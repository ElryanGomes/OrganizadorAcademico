
import { Estudante } from "../dominio/Estudante.js";
import { Workspace } from "../dominio/Workspace.js";
import { ItemAcademico } from "../dominio/ItemAcademico.js";
import { AtividadePratica } from "../dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "../dominio/Lembrete.js";

import type {
    EstudanteDTO,
    WorkspaceDTO,
    ItemAcademicoDTO,
    AtividadePraticaDTO,
    TrabalhoEmGrupoDTO,
    LembreteDTO
} from "./dtos.js";


function formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}


function serializarAtividadePratica(
    atividade: AtividadePratica
): AtividadePraticaDTO {

    // Armazena a data de conclusão (opcional). Ela pode ser undefined
    // caso a atividade ainda não tenha sido concluída.
    const dataConclusao = atividade.dataConclusao;

    // Armazena o link de entrega, que também é opcional.
    const linkEntrega = atividade.linkEntrega;

    return {
        tipo: "ATIVIDADE_PRATICA",
        id: atividade.id,
        titulo: atividade.titulo,
        descricao: atividade.descricao,
        dataCriacao: formatarData(atividade.dataCriacao),
        workspaceId: atividade.workspaceId,
        dataLimite: formatarData(atividade.obterDataLimite()),
        concluida: atividade.estaConcluido(),

        // O operador ternário verifica se existe uma data de conclusão.
        // Se existir, cria um objeto com a data formatada.
        // Se não existir, retorna um objeto vazio.
        // O spread (...) espalha as propriedades desse objeto
        // dentro do DTO, incluindo dataConclusao somente quando ela existir.
        ...(dataConclusao !== undefined
            ? { dataConclusao: formatarData(dataConclusao) }
            : {}),

        origem: atividade.obterOrigem(),
        checklist: atividade.checklist,

        // Verifica se existe um link de entrega.
        // Se existir, o spread (...) adiciona a propriedade linkEntrega ao DTO.
        // Se não existir, nenhuma propriedade é adicionada.
        ...(linkEntrega !== undefined
            ? { linkEntrega }
            : {})
    };
}



function serializarTrabalhoEmGrupo(
    trabalho: TrabalhoEmGrupo
): TrabalhoEmGrupoDTO {

    // Armazena a data de conclusão, que é opcional.
    const dataConclusao = trabalho.dataConclusao;

    return {
        tipo: "TRABALHO_EM_GRUPO",

        // Dados herdados de ItemAcademico.
        id: trabalho.id,
        titulo: trabalho.titulo,
        descricao: trabalho.descricao,
        dataCriacao: formatarData(trabalho.dataCriacao),
        workspaceId: trabalho.workspaceId,

        // Dados herdados de AtividadePratica.
        dataLimite: formatarData(trabalho.obterDataLimite()),
        concluida: trabalho.estaConcluido(),

        // Se existir uma data de conclusão, ela será incluída no DTO.
        // O spread (...) espalha a propriedade no objeto retornado.
        // Caso contrário, o objeto vazio não adiciona nenhuma propriedade.
        ...(dataConclusao !== undefined
            ? { dataConclusao: formatarData(dataConclusao) }
            : {}),

        // Os getters retornam cópias das listas, preservando as originais.
        colegasDeEquipe: trabalho.colegasDeEquipe,
        papelDoAluno: trabalho.papelDoAluno,
        etapas: trabalho.etapas
    };
}


function serializarLembrete(
    lembrete: Lembrete
): LembreteDTO {

    // Armazena a data de aviso, que é opcional.
    const dataAviso = lembrete.dataAviso;

    return {
        tipo: "LEMBRETE",

        // Dados herdados de ItemAcademico.
        id: lembrete.id,
        titulo: lembrete.titulo,
        descricao: lembrete.descricao,
        dataCriacao: formatarData(lembrete.dataCriacao),
        workspaceId: lembrete.workspaceId,

        // Dados específicos de Lembrete.
        fixado: lembrete.estaFixado(),
        etiqueta: lembrete.etiqueta,
        arquivado: lembrete.arquivado,

        // Se existir uma data de aviso, ela será formatada e incluída.
        // O spread (...) adiciona essa propriedade ao objeto retornado.
        // Se não existir, o objeto vazio não adiciona nenhuma propriedade.
        ...(dataAviso !== undefined
            ? { dataAviso: formatarData(dataAviso) }
            : {})
    };
}


function serializarItemAcademico(
    item: ItemAcademico
): ItemAcademicoDTO {

    // Verifica primeiro se o item é um TrabalhoEmGrupo.
    // Isso precisa acontecer antes de AtividadePratica,
    // pois TrabalhoEmGrupo herda de AtividadePratica.
    if (item instanceof TrabalhoEmGrupo) {
        return serializarTrabalhoEmGrupo(item);
    }

    // Verifica se o item é uma AtividadePratica.
    if (item instanceof AtividadePratica) {
        return serializarAtividadePratica(item);
    }

    // Verifica se o item é um Lembrete.
    if (item instanceof Lembrete) {
        return serializarLembrete(item);
    }

    // Se o item não corresponder a nenhum tipo conhecido,
    // lançamos um erro para evitar uma serialização incorreta.
    throw new Error("Tipo de item acadêmico não reconhecido.");
}


function serializarWorkspace(
    workspace: Workspace
): WorkspaceDTO {

    return {
        // Dados básicos do Workspace.
        codigo: workspace.codigo,
        nome: workspace.nome,
        professor: workspace.professor,

        // Dados opcionais do Workspace.
        // O spread (...) inclui a propriedade somente se ela existir.
        ...(workspace.salaOuLink !== undefined
            ? { salaOuLink: workspace.salaOuLink }
            : {}),

        ...(workspace.horario !== undefined
            ? { horario: workspace.horario }
            : {}),

        // Obtém os itens acadêmicos do Workspace.
        // O map percorre cada item e transforma o objeto de domínio
        // no DTO correspondente, usando a função que criamos anteriormente.
        itens: workspace.listarItens().map(
            (item) => serializarItemAcademico(item)
        )
    };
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