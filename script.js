
let tarefas = JSON.parse(localStorage.getItem("tarefasKanban")) || [];

const formTarefa = document.getElementById("formTarefa");
const idTarefa = document.getElementById("idTarefa");
const titulo = document.getElementById("titulo");
const descricao = document.getElementById("descricao");
const prioridade = document.getElementById("prioridade");
const prazo = document.getElementById("prazo");
const botaoSalvar = document.getElementById("botaoSalvar");
const botaoCancelar = document.getElementById("botaoCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");

let grafico;

const situacoes = ["A fazer", "Em andamento", "Concluída"];

function salvarDados() {
    localStorage.setItem("tarefasKanban", JSON.stringify(tarefas));
}

function sincronizarEstadoQuadro() {
    salvarDados();

    const colunas = [
        { nome: "A fazer", id: "fazer" },
        { nome: "Em andamento", id: "andamento" },
        { nome: "Concluída", id: "concluidas" }
    ];

    let sequenciaVisualTarefas = tarefas;

    colunas.forEach(coluna => {
        const elemento = document.getElementById(coluna.id);

        elemento.innerHTML = "";

        const tarefasColuna = sequenciaVisualTarefas.filter(
            tarefa => tarefa.situacao === coluna.nome
        );

        if (tarefasColuna.length === 0) {
            elemento.innerHTML = '<p class="vazio">Nenhuma tarefa</p>';
        }

        tarefasColuna.forEach(tarefa => {
            const cartao = document.createElement("div");

            cartao.className = `cartao prioridade-${tarefa.prioridade}`;

            const tituloCartao = document.createElement("h3");
            tituloCartao.textContent = tarefa.titulo;

            const descricaoCartao = document.createElement("p");
            descricaoCartao.textContent = tarefa.descricao;

            const prioridadeCartao = document.createElement("small");
            prioridadeCartao.textContent = `Prioridade: ${tarefa.prioridade}`;

            const prazoCartao = document.createElement("small");
            prazoCartao.textContent = `Prazo: ${tarefa.prazo}`;

            const acoes = document.createElement("div");
            acoes.className = "acoes";

            const botaoEditar = document.createElement("button");
            botaoEditar.textContent = "Editar";
            botaoEditar.className = "editar";
            botaoEditar.addEventListener("click", () => editarTarefa(tarefa.id));

            const botaoExcluir = document.createElement("button");
            botaoExcluir.textContent = "Excluir";
            botaoExcluir.className = "excluir";
            botaoExcluir.addEventListener("click", () => excluirTarefa(tarefa.id));

            const indice = situacoes.indexOf(tarefa.situacao);

            if (indice > 0) {
                const anterior = document.createElement("button");
                anterior.textContent = "← Voltar";
                anterior.className = "mover";
                anterior.addEventListener("click", () => moverTarefa(tarefa.id, indice - 1));
                acoes.appendChild(anterior);
            }

            if (indice < situacoes.length - 1) {
                const proxima = document.createElement("button");
                proxima.textContent = "Avançar →";
                proxima.className = "mover";
                proxima.addEventListener("click", () => moverTarefa(tarefa.id, indice + 1));
                acoes.appendChild(proxima);
            }

            acoes.appendChild(botaoEditar);
            acoes.appendChild(botaoExcluir);

            cartao.appendChild(tituloCartao);
            cartao.appendChild(descricaoCartao);
            cartao.appendChild(prioridadeCartao);
            cartao.appendChild(prazoCartao);
            cartao.appendChild(acoes);

            elemento.appendChild(cartao);
        });
    });

    atualizarIndicadores();
    atualizarGrafico();
}

formTarefa.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const registroTarefaKanban = {
        id: idTarefa.value || crypto.randomUUID(),
        titulo: titulo.value.trim(),
        descricao: descricao.value.trim(),
        prioridade: prioridade.value,
        prazo: prazo.value,
        situacao: "A fazer"
    };

    if (idTarefa.value) {
        const indice = tarefas.findIndex(
            tarefa => tarefa.id === idTarefa.value
        );

        registroTarefaKanban.situacao = tarefas[indice].situacao;

        tarefas[indice] = registroTarefaKanban;
    } else {
        tarefas.push(registroTarefaKanban);
    }

    formTarefa.reset();
    idTarefa.value = "";

    botaoSalvar.textContent = "Cadastrar tarefa";
    botaoCancelar.hidden = true;
    tituloFormulario.textContent = "Cadastrar tarefa";

    sincronizarEstadoQuadro();
});

function editarTarefa(id) {
    const tarefa = tarefas.find(tarefa => tarefa.id === id);

    if (!tarefa) return;

    idTarefa.value = tarefa.id;
    titulo.value = tarefa.titulo;
    descricao.value = tarefa.descricao;
    prioridade.value = tarefa.prioridade;
    prazo.value = tarefa.prazo;

    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;
    tituloFormulario.textContent = "Editar tarefa";

    formTarefa.scrollIntoView({ behavior: "smooth" });
}

botaoCancelar.addEventListener("click", function() {
    formTarefa.reset();
    idTarefa.value = "";

    botaoSalvar.textContent = "Cadastrar tarefa";
    botaoCancelar.hidden = true;
    tituloFormulario.textContent = "Cadastrar tarefa";
});

function excluirTarefa(id) {
    // Confirmação da remoção definitiva da atividade
    if (confirm("Deseja realmente excluir esta tarefa?")) {
        tarefas = tarefas.filter(tarefa => tarefa.id !== id);

        sincronizarEstadoQuadro();
    }
}

function moverTarefa(id, novoIndice) {
    const tarefa = tarefas.find(tarefa => tarefa.id === id);

    if (!tarefa) return;

    tarefa.situacao = situacoes[novoIndice];

    sincronizarEstadoQuadro();
}

function atualizarIndicadores() {
    document.getElementById("totalTarefas").textContent = tarefas.length;

    document.getElementById("totalFazer").textContent =
        tarefas.filter(tarefa => tarefa.situacao === "A fazer").length;

    document.getElementById("totalAndamento").textContent =
        tarefas.filter(tarefa => tarefa.situacao === "Em andamento").length;

    document.getElementById("totalConcluidas").textContent =
        tarefas.filter(tarefa => tarefa.situacao === "Concluída").length;
}

function atualizarGrafico() {
    const dados = situacoes.map(situacao =>
        tarefas.filter(tarefa => tarefa.situacao === situacao).length
    );

    if (grafico) {
        grafico.data.datasets[0].data = dados;
        grafico.update();
        return;
    }

    const contexto = document.getElementById("graficoTarefas");

    grafico = new Chart(contexto, {
        type: "doughnut",
        data: {
            labels: situacoes,
            datasets: [{
                data: dados,
                backgroundColor: [
                    "#7546a8",
                    "#e5a000",
                    "#28a745"
                ],
                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

sincronizarEstadoQuadro();
