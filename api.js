import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

export async function cadastrarUsuario(dadosUsuario) {
    const resposta = await api.post("/usuarios", dadosUsuario);
    return resposta.data;
}

export async function autenticarUsuario(credenciais) {
    const resposta = await api.post("/usuarios/login", credenciais);
    return resposta.data;
}

export function obterMensagemErro(erro) {
    const dados = erro.response?.data;

    if (typeof dados === "string" && dados.trim()) {
        return dados;
    }

    if (dados?.mensagem) {
        return dados.mensagem;
    }

    if (dados?.message) {
        return dados.message;
    }

    if (dados?.detail) {
        return dados.detail;
    }

    if (Array.isArray(dados?.errors) && dados.errors.length > 0) {
        return dados.errors
            .map((item) => item.defaultMessage || item.message)
            .filter(Boolean)
            .join(" ");
    }

    if (erro.response?.status === 401) {
        return "E-mail ou senha incorretos.";
    }

    if (erro.response?.status === 409) {
        return "Este e-mail ou telefone já está cadastrado.";
    }

    return "Não foi possível concluir a solicitação. Verifique sua conexão e tente novamente.";
}
