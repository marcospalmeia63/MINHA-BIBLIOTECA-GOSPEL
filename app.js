const listaEl = document.getElementById('lista-musicas');
const buscaEl = document.getElementById('busca');
const filtrosEl = document.getElementById('filtros-categorias');
const audio = document.getElementById('audio-player');
const btnPlay = document.getElementById('btn-play');
const btnAnterior = document.getElementById('btn-anterior');
const btnProximo = document.getElementById('btn-proximo');
const tituloAtualEl = document.getElementById('titulo-atual');
const artistaAtualEl = document.getElementById('artista-atual');
const barraProgresso = document.getElementById('barra-progresso');
const tempoAtualEl = document.getElementById('tempo-atual');
const tempoTotalEl = document.getElementById('tempo-total');

let musicasFiltradas = [...biblioteca];
let indiceAtual = -1;
let categoriaSelecionada = "Todas";

// Gerar botões de categorias automaticamente
function criarFiltros() {
    const categorias = ["Todas", ...new Set(biblioteca.map(m => m.categoria))];
    filtrosEl.innerHTML = "";
    categorias.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `filtro-btn ${cat === categoriaSelecionada ? 'ativo' : ''}`;
        btn.textContent = cat;
        btn.onclick = () => {
            categoriaSelecionada = cat;
            criarFiltros();
            filtrarMusicas();
        };
        filtrosEl.appendChild(btn);
    });
}

// Renderizar lista na tela
function renderizarLista() {
    listaEl.innerHTML = "";
    musicasFiltradas.forEach((musica) => {
        const li = document.createElement('li');
        li.className = 'musica-item';
        if (indiceAtual !== -1 && biblioteca[indiceAtual] === musica) {
            li.classList.add('tocando');
        }
        li.innerHTML = `
            <div class="musica-info">
                <strong>${musica.titulo}</strong>
                <span>${musica.artista} • ${musica.categoria}</span>
            </div>
            <span>▶️</span>
        `;
        li.onclick = () => tocarMusica(biblioteca.indexOf(musica));
        listaEl.appendChild(li);
    });
}

// Filtrar por texto e categoria
function filtrarMusicas() {
    const termo = buscaEl.value.toLowerCase();
    musicasFiltradas = biblioteca.filter(m => {
        const bateCategoria = categoriaSelecionada === "Todas" || m.categoria === categoriaSelecionada;
        const bateTexto = m.titulo.toLowerCase().includes(termo) || m.artista.toLowerCase().includes(termo);
        return bateCategoria && bateTexto;
    });
    renderizarLista();
}

// Tocar música
function tocarMusica(index) {
    indiceAtual = index;
    const musica = biblioteca[indiceAtual];
    audio.src = musica.arquivo;
    tituloAtualEl.textContent = musica.titulo;
    artistaAtualEl.textContent = musica.artista;
    audio.play();
    btnPlay.textContent = "⏸️";
    renderizarLista();
}

btnPlay.onclick = () => {
    if (indiceAtual === -1 && biblioteca.length > 0) {
        tocarMusica(0);
        return;
    }
    if (audio.paused) {
        audio.play();
        btnPlay.textContent = "⏸️";
    } else {
        audio.pause();
        btnPlay.textContent = "▶️";
    }
};

btnProximo.onclick = () => {
    if (biblioteca.length === 0) return;
    let proximo = (indiceAtual + 1) % biblioteca.length;
    tocarMusica(proximo);
};

btnAnterior.onclick = () => {
    if (biblioteca.length === 0) return;
    let anterior = (indiceAtual - 1 + biblioteca.length) % biblioteca.length;
    tocarMusica(anterior);
};

// Avançar automaticamente ao terminar
audio.onended = () => btnProximo.click();

// Atualizar barra de tempo
audio.ontimeupdate = () => {
    if (!isNaN(audio.duration)) {
        barraProgresso.value = (audio.currentTime / audio.duration) * 100;
        tempoAtualEl.textContent = formatarTempo(audio.currentTime);
        tempoTotalEl.textContent = formatarTempo(audio.duration);
    }
};

barraProgresso.oninput = () => {
    if (!isNaN(audio.duration)) {
        audio.currentTime = (barraProgresso.value / 100) * audio.duration;
    }
};

function formatarTempo(segundos) {
    const min = Math.floor(segundos / 60);
    const seg = Math.floor(segundos % 60);
    return `${min}:${seg < 10 ? '0' : ''}${seg}`;
}

buscaEl.oninput = filtrarMusicas;

// Inicializar
criarFiltros();
renderizarLista();
