import { AtividadePratica } from "../dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "../dominio/Lembrete.js";
import { ItemAcademico } from "../dominio/ItemAcademico.js";
import { Workspace } from "../dominio/Workspace.js";
import { Estudante } from "../dominio/Estudante.js";
import type { AtividadePraticaDTO, TrabalhoEmGrupoDTO, LembreteDTO, ItemAcademicoDTO, WorkspaceDTO, EstudanteDTO } from "../dominio/dtos.js";
import { validarDados } from "./validar-dados.js";

export function converterData(data: string): Date {
    const dataConvertida = new Date(`${data}T00:00`);

    if (Number.isNaN(dataConvertida.getTime())) {
        throw new Error(`Data inválida: ${data}`);
    }

    return dataConvertida;
}

export function hidratarAtividade(dto: AtividadePraticaDTO): AtividadePratica {
    let dataConclusao: Date | undefined = undefined;
    if (dto.dataConclusao) {
        dataConclusao = converterData(dto.dataConclusao);
    }

    const atividade = new AtividadePratica(
        dto.titulo,
        dto.descricao,
        dto.workspaceId,
        converterData(dto.dataLimite),
        dto.origem,
        dto.id,
        converterData(dto.dataCriacao),
        dto.linkEntrega,
        dataConclusao
    );

    for (const item of dto.checklist) {
        atividade.adicionarItemChecklist(item);
    }

    return atividade;
}

export function hidratarTrabalho(dto: TrabalhoEmGrupoDTO): TrabalhoEmGrupo {
    let dataConclusao: Date | undefined = undefined;
    if (dto.dataConclusao) {
        dataConclusao = converterData(dto.dataConclusao);
    }

    const trabalho = new TrabalhoEmGrupo(
        dto.titulo,
        dto.descricao,
        dto.workspaceId,
        converterData(dto.dataLimite),
        dto.colegasDeEquipe,
        dto.papelDoAluno,
        dto.id,
        converterData(dto.dataCriacao),
        dataConclusao
    );

    for (const etapa of dto.etapas) {
        trabalho.adicionarEtapa(etapa);
    }

    return trabalho;
}

export function hidratarLembrete(dto: LembreteDTO): Lembrete {
    let dataAviso: Date | undefined = undefined;
    if (dto.dataAviso) {
        dataAviso = converterData(dto.dataAviso);
    }

    return new Lembrete(
        dto.titulo,
        dto.descricao,
        dto.workspaceId,
        dto.etiqueta,
        dataAviso,
        dto.id,
        converterData(dto.dataCriacao),
        dto.fixado,
        dto.arquivado
    );
}

export function hidratarItem(dto: ItemAcademicoDTO): ItemAcademico {
    switch (dto.tipo) {
        case "ATIVIDADE_PRATICA":
            return hidratarAtividade(dto);
        case "TRABALHO_EM_GRUPO":
            return hidratarTrabalho(dto);
        case "LEMBRETE":
            return hidratarLembrete(dto);
    }
}

export function hidratarWorkspace(dto: WorkspaceDTO): Workspace {
    const workspace = new Workspace(dto.codigo, dto.nome, dto.professor, dto.salaOuLink, dto.horario);

    for (const itemDTO of dto.itens) {
        workspace.adicionarItem(hidratarItem(itemDTO));
    }

    return workspace;
}

export function hidratarEstudante(dto: EstudanteDTO): Estudante {
    const estudante = new Estudante(dto.nome);

    for (const workspaceDTO of dto.workspaces) {
        estudante.adicionarWorkspace(hidratarWorkspace(workspaceDTO));
    }

    return estudante;
}

export function carregarDadosIniciais(): Workspace[] {
    const dados = validarDados();
    const workspaces: Workspace[] = [];

    for (const workspaceDTO of dados.workspaces) {
        workspaces.push(hidratarWorkspace(workspaceDTO));
    }

    return workspaces;
}