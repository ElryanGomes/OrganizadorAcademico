import type { Estudante } from "../dominio/Estudante.js";
import type { EstudanteDTO } from "../persistencia/dtos.js";
import { hidratarEstudante } from "../persistencia/hidratacao.js";
import { serializarEstudante } from "../persistencia/serializacao.js";
import { validarDados } from "../persistencia/validar-dados.js";

const CHAVE = "organizador-academico";

export function carregarEstudante(): Estudante {
    const textoSalvo = localStorage.getItem(CHAVE);

    if (textoSalvo === null) {
        return hidratarEstudante(validarDados());
    }

    try {
        const dados: EstudanteDTO = JSON.parse(textoSalvo);
        return hidratarEstudante(dados);
    } catch {
        return hidratarEstudante(validarDados());
    }
}

export function salvarEstudante(estudante: Estudante): void {
    const dados = serializarEstudante(estudante);
    localStorage.setItem(CHAVE, JSON.stringify(dados));
}

export function restaurarDados(): void {
    localStorage.removeItem(CHAVE);
}
