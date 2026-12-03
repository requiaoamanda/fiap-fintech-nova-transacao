"use strict";

// Projeto acadêmico: altera a interface e mostra uma revisão.
// Não realiza Pix, pagamento de boleto, transferência ou acesso a contas reais.

const form = document.querySelector("#form-transacao");
const seletorOperacao = document.querySelector("#operacao");
const seletorConta = document.querySelector("#conta");
const modalidadeTransferencia = document.querySelector("#modalidade-transferencia");
const bancoDestino = document.querySelector("#banco-destino");
const tipoContaDestino = document.querySelector("#tipo-conta-destino");
const agenciaDestino = document.querySelector("#agencia-destino");
const digitoAgencia = document.querySelector("#digito-agencia");
const numeroContaDestino = document.querySelector("#numero-conta-destino");
const digitoContaDestino = document.querySelector("#digito-conta-destino");
const titularDestino = document.querySelector("#titular-destino");
const documentoDestino = document.querySelector("#documento-destino");
const campoValor = document.querySelector("#valor");
const campoData = document.querySelector("#data");
const campoDescricao = document.querySelector("#descricao");
const campoPix = document.querySelector("#chave-pix");
const campoBoleto = document.querySelector("#linha-digitavel");
const erroFormulario = document.querySelector("#erro-formulario");
const dialogo = document.querySelector("#dialogo");

const operacoes = {
  saida: [
    { valor: "pix", rotulo: "Enviar Pix" },
    { valor: "boleto", rotulo: "Pagar boleto" },
    { valor: "transferencia", rotulo: "Transferência bancária" },
  ],
  entrada: [
    { valor: "receber-pix", rotulo: "Receber Pix (solicitação)" },
    { valor: "dados-bancarios", rotulo: "Consultar dados para recebimento" },
  ],
};

function tipoAtual() {
  return document.querySelector('input[name="tipo"]:checked').value;
}

function textoSelecionado(select) {
  return select.options[select.selectedIndex]?.textContent ?? "—";
}

function textoSeguro(valor, alternativa = "Não informado") {
  return valor.trim() || alternativa;
}

function moeda(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0
    ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(numero)
    : "Não definido";
}

function dataFormatada(valor) {
  if (!valor) return "—";
  const [ano, mes, dia] = valor.split("-");
  return `${dia}/${mes}/${ano}`;
}

function configurarDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  campoData.value = `${ano}-${mes}-${dia}`;
}

function preencherOperacoes() {
  const lista = operacoes[tipoAtual()];
  // As opções são fixas e definidas no próprio projeto.
  seletorOperacao.replaceChildren();
  for (const item of lista) {
    const option = document.createElement("option");
    option.value = item.valor;
    option.textContent = item.rotulo;
    seletorOperacao.appendChild(option);
  }
  atualizarCampos();
}

function atualizarCampos() {
  const tipo = tipoAtual();
  const operacao = seletorOperacao.value;
  const saida = tipo === "saida";

  for (const grupo of document.querySelectorAll("[data-campos]")) {
    const ativo = grupo.dataset.campos === operacao;
    grupo.hidden = !ativo;
    grupo.disabled = !ativo; // Impede validação de campos ocultos.
  }

  document.querySelector("#label-conta").textContent = saida
    ? "Conta de origem" : "Conta de recebimento";
  document.querySelector("#grupo-data").hidden = !saida;
  campoData.disabled = !saida;
  campoData.required = saida;
  campoValor.required = saida || operacao === "receber-pix";
  document.querySelector("#revisar").textContent = saida
    ? "Revisar operação" : "Visualizar solicitação";
  document.querySelector("#dados-conta-recebimento").textContent =
    textoSelecionado(seletorConta);

  limparErro();
  atualizarResumo();
}

function dadosTransferencia() {
  const banco = textoSeguro(bancoDestino.value, "Banco não informado");
  const agencia = textoSeguro(agenciaDestino.value, "—") + (digitoAgencia.value.trim() ? `-${digitoAgencia.value.trim()}` : "");
  const conta = textoSeguro(numeroContaDestino.value, "—") + (digitoContaDestino.value.trim() ? `-${digitoContaDestino.value.trim()}` : "");
  const titular = textoSeguro(titularDestino.value, "Titular não informado");
  const documento = documentoDestino.value.replace(/\D/g, "");
  const docExibido = documento.length >= 4 ? `••••${documento.slice(-4)}` : "Não informado";
  return `${textoSelecionado(modalidadeTransferencia)}\n${titular} · CPF/CNPJ ${docExibido}\n${banco}\n${textoSelecionado(tipoContaDestino)} · Ag. ${agencia} · Conta ${conta}`;
}

function obterDestino() {
  switch (seletorOperacao.value) {
    case "pix": return textoSeguro(campoPix.value, "Chave não informada");
    case "boleto": return textoSeguro(campoBoleto.value, "Código não informado");
    case "transferencia": return dadosTransferencia();
    case "receber-pix": return "Chave Pix de demonstração";
    default: return "Dados bancários fictícios";
  }
}

function atualizarResumo() {
  const tipo = tipoAtual();
  const saida = tipo === "saida";
  document.querySelector("#resumo-tipo").textContent = saida ? "Saída" : "Entrada";
  document.querySelector("#resumo-operacao").textContent = textoSelecionado(seletorOperacao);
  document.querySelector("#resumo-conta-titulo").textContent = saida
    ? "Conta de origem" : "Conta de recebimento";
  document.querySelector("#resumo-conta").textContent = textoSelecionado(seletorConta);
  document.querySelector("#resumo-destino-titulo").textContent = ({
    pix: "Chave Pix", boleto: "Código do boleto", transferencia: "Conta de destino",
    "receber-pix": "Chave de recebimento", "dados-bancarios": "Dados para depósito",
  })[seletorOperacao.value] || "Detalhes";
  document.querySelector("#resumo-destino").textContent = obterDestino();
  document.querySelector("#linha-resumo-data").hidden = !saida;
  document.querySelector("#resumo-data").textContent = dataFormatada(campoData.value);
  document.querySelector("#resumo-descricao").textContent = textoSeguro(campoDescricao.value, "Não informada");
  const resumoValor = document.querySelector("#resumo-valor");
  resumoValor.textContent = moeda(campoValor.value);
  resumoValor.classList.toggle("text-red-600", saida);
  resumoValor.classList.toggle("text-emerald-700", !saida);
}

function mostrarErro(mensagem) {
  erroFormulario.textContent = mensagem;
  erroFormulario.hidden = false;
  erroFormulario.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function limparErro() {
  erroFormulario.hidden = true;
  erroFormulario.textContent = "";
  campoBoleto.setCustomValidity("");
  documentoDestino.setCustomValidity("");
}

function mostrarDialogo(titulo, mensagem) {
  document.querySelector("#dialogo-titulo").textContent = titulo;
  document.querySelector("#dialogo-texto").textContent = mensagem;
  dialogo.showModal();
}

// Toda mudança reflete no resumo, sem gravar dados em servidores.
form.addEventListener("input", atualizarResumo);
form.addEventListener("change", atualizarResumo);
for (const radio of document.querySelectorAll('input[name="tipo"]')) {
  radio.addEventListener("change", preencherOperacoes);
}
seletorOperacao.addEventListener("change", atualizarCampos);
seletorConta.addEventListener("change", atualizarCampos);

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  limparErro();
  if (!form.reportValidity()) return;

  const operacao = seletorOperacao.value;
  if (operacao === "transferencia") {
    const doc = documentoDestino.value.replace(/\D/g, "");
    if (![11, 14].includes(doc.length)) {
      mostrarErro("Informe 11 dígitos para CPF ou 14 para CNPJ do favorecido.");
      documentoDestino.focus();
      return;
    }
    // Validação apenas de formato, sem consultar titularidade, instituição ou dados bancários.
  }
  if (operacao === "boleto") {
    const somenteDigitos = campoBoleto.value.replace(/\D/g, "");
    if (![44, 47, 48].includes(somenteDigitos.length)) {
      mostrarErro("Informe um código de barras com 44 dígitos ou uma linha digitável com 47 ou 48 dígitos.");
      campoBoleto.focus();
      return;
    }
  }

  const saida = tipoAtual() === "saida";
  const mensagem = [
    `Tipo: ${saida ? "Saída" : "Entrada"}`,
    `Operação: ${textoSelecionado(seletorOperacao)}`,
    `${saida ? "Origem" : "Recebimento"}: ${textoSelecionado(seletorConta)}`,
    `Detalhes: ${obterDestino()}`,
    `Valor: ${moeda(campoValor.value)}`,
    ...(saida ? [`Data: ${dataFormatada(campoData.value)}`] : []),
    `Descrição: ${textoSeguro(campoDescricao.value, "Não informada")}`,
  ].join("\n");
  mostrarDialogo(saida ? "Revisão da operação" : "Solicitação demonstrativa", mensagem);
});

form.addEventListener("reset", () => {
  // Após o reset nativo dos campos, restabelece a lista correspondente ao tipo.
  queueMicrotask(() => {
    configurarDataHoje();
    preencherOperacoes();
    atualizarResumo();
  });
});

for (const botao of document.querySelectorAll("[data-menu]")) {
  botao.addEventListener("click", () => {
    mostrarDialogo(botao.dataset.menu, `A seção ${botao.dataset.menu} está prevista para uma próxima versão. Nesta atividade, apenas a tela Nova Transação foi desenvolvida.`);
  });
}

configurarDataHoje();
preencherOperacoes();
