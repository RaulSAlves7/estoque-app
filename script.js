// Funções localStorage
function salvarDados(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
  }
  function carregarDados(chave, padrao = []) {
    return JSON.parse(localStorage.getItem(chave)) || padrao;
  }
  
  // Dados iniciais
  const produtosIniciais = [
    { nome: "Régua", entrada: 6, saida: 4 },
    { nome: "Lápis", entrada: 15, saida: 12 },
    { nome: "Caderno", entrada: 50, saida: 22 },
    { nome: "Cola", entrada: 15, saida: 0 },
    { nome: "Caneta", entrada: 125, saida: 11 },
    { nome: "Papel", entrada: 10, saida: 4 }
  ];
  const lancamentosIniciais = [
    { data: "2025-01-01", tipo: "ENTRADA", desc: "COMPRA", produto: "Caneta", qtd: 10 },
    { data: "2025-01-01", tipo: "ENTRADA", desc: "COMPRA", produto: "Lápis", qtd: 15 },
    { data: "2025-01-01", tipo: "ENTRADA", desc: "COMPRA", produto: "Régua", qtd: 5 },
    { data: "2025-01-01", tipo: "ENTRADA", desc: "COMPRA", produto: "Cola", qtd: 15 },
    { data: "2025-01-01", tipo: "ENTRADA", desc: "COMPRA", produto: "Caderno", qtd: 50 },
    { data: "2025-01-02", tipo: "SAÍDA", desc: "VENDA", produto: "Caneta", qtd: 1 },
    { data: "2025-01-02", tipo: "SAÍDA", desc: "VENDA", produto: "Régua", qtd: 4 },
    { data: "2025-01-02", tipo: "ENTRADA", desc: "DEVOLUÇÃO", produto: "Régua", qtd: 1 },
    { data: "2025-01-02", tipo: "ENTRADA", desc: "COMPRA", produto: "Caneta", qtd: 15 },
    { data: "2025-01-02", tipo: "ENTRADA", desc: "COMPRA", produto: "Caneta", qtd: 100 },
    { data: "2025-01-02", tipo: "SAÍDA", desc: "VENDA", produto: "Caderno", qtd: 22 },
    { data: "2024-01-02", tipo: "SAÍDA", desc: "VENDA", produto: "Lápis", qtd: 3 },
    { data: "2024-01-02", tipo: "SAÍDA", desc: "VENDA", produto: "Lápis", qtd: 4 },
    { data: "2025-01-03", tipo: "SAÍDA", desc: "VENDA", produto: "Lápis", qtd: 5 },
    { data: "2025-01-04", tipo: "ENTRADA", desc: "COMPRA", produto: "Papel", qtd: 10 },
    { data: "2025-01-05", tipo: "SAÍDA", desc: "VENDA", produto: "Papel", qtd: 4 },
    { data: "2025-08-19", tipo: "SAÍDA", desc: "VENDA", produto: "Caneta", qtd: 10 }
  ];
  
  // Carregar dados ou iniciar
  let produtos = carregarDados("produtos", produtosIniciais);
  let lancamentos = carregarDados("lancamentos", lancamentosIniciais);
  
  // Recalcula estoque somando entradas e saídas dos lançamentos
  function recalcularEstoque() {
    produtos = [];
    lancamentos.forEach(l => {
      let item = produtos.find(p => p.nome.toLowerCase() === l.produto.toLowerCase());
      if (!item) {
        item = { nome: l.produto, entrada: 0, saida: 0 };
        produtos.push(item);
      }
      if (l.tipo === "ENTRADA") item.entrada += Number(l.qtd);
      else if (l.tipo === "SAÍDA") item.saida += Number(l.qtd);
    });
    salvarDados("produtos", produtos);
  }
  
  // Render tabela estoque
  function renderEstoque() {
    const tbody = document.querySelector("#estoqueTable tbody");
    tbody.innerHTML = "";
    produtos.forEach(p => {
      const saldo = p.entrada - p.saida;
      const situacao = saldo <= 5 ? "COMPRAR" : "OK";
      const alarme = saldo <= 5 ? "🔴" : "🟢";
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${p.nome}</td><td>${p.entrada}</td><td>${p.saida}</td><td>${saldo}</td><td>${situacao}</td><td>${alarme}</td>`;
      tbody.appendChild(tr);
    });
  }
  
  // Render tabela lançamentos com botão remover
  function renderLancamentos() {
    const tbody = document.querySelector("#lancamentosTable tbody");
    tbody.innerHTML = "";
    lancamentos.forEach((l, idx) => {
      const dataFormatada = new Date(l.data).toLocaleDateString('pt-BR');
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${dataFormatada}</td><td>${l.tipo}</td><td>${l.desc}</td><td>${l.produto}</td><td>${l.qtd}</td>
        <td><button onclick="removerLancamento(${idx})">Remover</button></td>`;
      tbody.appendChild(tr);
    });
  }
  
  // Adicionar lançamento e atualizar dados
  function adicionarLancamento(data, tipo, desc, produto, qtd) {
    lancamentos.push({ data, tipo, desc, produto, qtd: Number(qtd) });
    salvarDados("lancamentos", lancamentos);
    recalcularEstoque();
    salvarDados("produtos", produtos);
    renderLancamentos();
    renderEstoque();
  }
  
  // Remover lançamento e atualizar dados
  function removerLancamento(index) {
    lancamentos.splice(index, 1);
    salvarDados("lancamentos", lancamentos);
    recalcularEstoque();
    salvarDados("produtos", produtos);
    renderLancamentos();
    renderEstoque();
  }
  
  // Alterna entre as seções
  document.getElementById("btnLancamentos").addEventListener("click", () => {
    document.getElementById("lancamentosSection").style.display = "block";
    document.getElementById("estoqueSection").style.display = "none";
    setActiveBtn("btnLancamentos");
  });
  document.getElementById("btnEstoque").addEventListener("click", () => {
    document.getElementById("lancamentosSection").style.display = "none";
    document.getElementById("estoqueSection").style.display = "block";
    setActiveBtn("btnEstoque");
  });
  
  function setActiveBtn(id) {
    document.querySelectorAll(".menu button").forEach(btn => {
      btn.id === id ? btn.classList.add("active") : btn.classList.remove("active");
    });
  }
  
  // Evento submit do formulário
  document.getElementById("formLancamento").addEventListener("submit", e => {
    e.preventDefault();
    const data = document.getElementById("data").value;
    const tipo = document.getElementById("tipo").value;
    const desc = document.getElementById("desc").value.trim();
    const produto = document.getElementById("produto").value.trim();
    const qtd = document.getElementById("qtd").value;
  
    if(!data || !tipo || !desc || !produto || !qtd) {
      alert("Preencha todos os campos!");
      return;
    }
  
    adicionarLancamento(data, tipo, desc, produto, qtd);
  
    e.target.reset();
    // Opcional: manter data atual
    document.getElementById("data").value = new Date().toISOString().slice(0,10);
  });
  
  // Inicializa com data atual e renderiza tabelas
  window.onload = () => {
    document.getElementById("data").value = new Date().toISOString().slice(0,10);
    recalcularEstoque();
    renderLancamentos();
    renderEstoque();
  };
  