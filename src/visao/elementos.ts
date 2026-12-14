export function criar<Nome extends keyof HTMLElementTagNameMap>(
    nome: Nome,
    classe = "",
    texto = ""
): HTMLElementTagNameMap[Nome] {
    const elemento = document.createElement(nome);
    elemento.className = classe;
    elemento.textContent = texto;
    return elemento;
}

export function criarIcone(nome: string): HTMLElement {
    const icone = criar("i", `bi bi-${nome}`);
    icone.setAttribute("aria-hidden", "true");
    return icone;
}

export function criarBotao(texto: string, classe: string, aoClicar: () => void, icone = ""): HTMLButtonElement {
    const botao = criar("button", classe);
    botao.type = "button";

    if (icone) {
        botao.appendChild(criarIcone(icone));
    }

    if (texto) {
        botao.append(icone ? ` ${texto}` : texto);
    }

    botao.addEventListener("click", aoClicar);
    return botao;
}

export function criarBarra(porcentagem: number, rotulo: string): HTMLElement {
    const barra = criar("div", "progress barra");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-label", rotulo);
    barra.setAttribute("aria-valuenow", String(porcentagem));
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");

    const preenchimento = criar("div", "progress-bar");
    preenchimento.style.width = `${porcentagem}%`;
    barra.appendChild(preenchimento);
    return barra;
}

export function formatarData(data: Date): string {
    return data.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
}
