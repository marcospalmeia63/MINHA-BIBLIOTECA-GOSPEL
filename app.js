const listaEl = document.getElementById('lista-musicas');
const buscaEl = document.getElementById('busca');
const seletorColetaneas = document.getElementById('seletor-coletaneas');
const contadorEl = document.getElementById('contador-musicas');
const navInicioBtn = document.getElementById('nav-inicio');
const navFavoritosBtn = document.getElementById('nav-favoritos');
const textoFavoritosEl = document.getElementById('texto-favoritos');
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
let modoFavoritos = false;

// Carregar favoritos e músicas offline salvos no dispositivo
let favoritos = JSON.parse(localStorage.getItem('meus_favoritos_gospel')) || [];
let offlineSalvas = JSON.parse(localStorage.getItem('musicas_offline_gospel')) || [];

function salvarFavoritos() {
    localStorage.setItem('meus_favoritos_gospel', JSON.stringify(favoritos));
    atualizarContadorFavoritos();
}

function atualizarContadorFavoritos() {
    const validos = favoritos.filter(arq => biblioteca.some(m => m.arquivo === arq));
    textoFavoritosEl.textContent = `❤️ Favoritos (${validos.length})`;
}

// Alternar favorito sem disparar o play da música
function alternarFavorito(event, arquivo) {
    event.stopPropagation();
    if (favoritos.includes(arquivo)) {
        favoritos = favoritos.filter(item => item !== arquivo);
    } else {
        favoritos.push(arquivo);
    }
    salvarFavoritos();
    filtrarMusicas();
}

// Salvar ou remover música da memória offline do celular
async function alternarOffline(event, arquivo) {
    event.stopPropagation();
    const urlFinal = encodeURI(arquivo);
    const cache = await caches.open('biblioteca-gospel-v1');

    if (offlineSalvas.includes(arquivo)) {
        await cache.delete(urlFinal);
        offlineSalvas = offlineSalvas.filter(item => item !== arquivo);
        alert("Música removida do modo offline.");
    } else {
        try {
            alert("Baixando música para ouvir sem internet... Aguarde.");
            await cache.add(urlFinal);
            offlineSalvas.push(arquivo);
            alert("Pronto! Música salva para ouvir sem internet.");
        } catch (e) {
            alert("Erro ao baixar para offline. Verifique sua conexão.");
        }
    }
    localStorage.setItem('musicas_offline_gospel', JSON.stringify(offlineSalvas));
    filtrarMusicas();
}

// Atualizar texto do contador no topo
function atualizarContador() {
    const total = biblioteca.length;
    const exibidas = musicasFiltradas.length;
    
    if (exibidas === total && !modoFavoritos) {
        contadorEl.textContent = `${total} ${total === 1 ? 'música' : 'músicas'}`;
    } else {
        contadorEl.textContent = `${exibidas} de ${total} músicas`;
    }
}

// Montar menu "Todas as Coletâneas" com a contagem entre parênteses
function criarMenuColetaneas() {
    const contagemPorCategoria = {};
    biblioteca.forEach(m => {
        contagemPorCategoria[m.categoria] = (contagemPorCategoria[m.categoria] || 0) + 1;
    });

    seletorColetaneas.innerHTML = "";

    const optTodas = document.createElement('option');
    optTodas.value = "Todas";
    optTodas.textContent = `📁 Todas as Coletâneas (${biblioteca.length})`;
    seletorColetaneas.appendChild(optTodas);

    Object.keys(contagemPorCategoria).sort().forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = `🎵 ${cat} (${contagemPorCategoria[cat]})`;
        seletorColetaneas.appendChild(opt);
    });

    seletorColetaneas.onchange = (e) => {
        categoriaSelecionada = e.target.value;
        modoFavoritos = false;
        atualizarBotoesNavegacao();
        filtrarMusicas();
    };
}

// Renderizar lista na tela
function renderizarLista() {
    listaEl.innerHTML = "";
    
    if (musicasFiltradas.length === 0) {
        listaEl.innerHTML = `<li style="text-align:center; color:#888; padding:30px 10px;">Nenhuma música encontrada nesta lista.</li>`;
        atualizarContador();
        return;
    }

    musicasFiltradas.forEach((musica) => {
        const li = document.createElement('li');
        li.className = 'musica-item';
        if (indiceAtual !== -1 && biblioteca[indiceAtual] === musica) {
            li.classList.add('tocando');
        }
        
        const ehFav = favoritos.includes(musica.arquivo);
        const ehOff = offlineSalvas.includes(musica.arquivo);
        
        li.innerHTML = `
            <div class="musica-info">
                <strong>${musica.titulo}</strong>
                <span>${musica.artista} • ${musica.categoria}</span>
            </div>
            <div class="acoes-item">
                <button class="btn-off" title="Salvar Offline" style="background:none;border:none;font-size:1.2rem;cursor:pointer;">${ehOff ? '✅' : '📥'}</button>
                <button class="btn-fav" title="Favoritar">${ehFav ? '❤️' : '🤍'}</button>
                <span>▶️</span>
            </div>
        `;
        
        li.querySelector('.btn-off').onclick = (e) => alternarOffline(e, musica.arquivo);
        li.querySelector('.btn-fav').onclick = (e) => alternarFavorito(e, musica.arquivo);
        
        li.onclick = () => tocarMusica(biblioteca.indexOf(musica));
        listaEl.appendChild(li);
    });
    atualizarContador();
}

// Filtrar por texto, coletânea e favoritos
function filtrarMusicas() {
    const termo = buscaEl.value.toLowerCase();
    musicasFiltradas = biblioteca.filter(m => {
        const bateFavorito = !modoFavoritos || favoritos.includes(m.arquivo);
        const bateCategoria = modoFavoritos || categoriaSelecionada === "Todas" || m.categoria === categoriaSelecionada;
        const bateTexto = m.titulo.toLowerCase().includes(termo) || m.artista.toLowerCase().includes(termo);
        return bateFavorito && bateCategoria && bateTexto;
    });
    renderizarLista();
}

function atualizarBotoesNavegacao() {
    if (modoFavoritos) {
        navFavoritosBtn.classList.add('ativo');
        navInicioBtn.classList.remove('ativo');
    } else {
        navInicioBtn.classList.add('ativo');
        navFavoritosBtn.classList.remove('ativo');
    }
}

// Botão Casinha (Início): volta ao topo suavemente e limpa filtros se estiver em Favoritos
navInicioBtn.onclick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (modoFavoritos) {
        modoFavoritos = false;
        categoriaSelecionada = "Todas";
        seletorColetaneas.value = "Todas";
        buscaEl.value = "";
        atualizarBotoesNavegacao();
        filtrarMusicas();
    }
};

// Botão Favoritos (Direita)
navFavoritosBtn.onclick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    modoFavoritos = true;
    atualizarBotoesNavegacao();
    filtrarMusicas();
};

// Tocar música
function tocarMusica(index) {
    indiceAtual = index;
    const musica = biblioteca[indiceAtual];
    const urlFinal = encodeURI(musica.arquivo);
    audio.src = urlFinal;
    tituloAtualEl.textContent = musica.titulo;
    artistaAtualEl.textContent = musica.artista;
    
    audio.play().catch(erro => {
        alert("Não foi possível carregar o áudio:\n" + urlFinal);
    });
    
    btnPlay.textContent = "⏸️";
    renderizarLista();
}

btnPlay.onclick = () => {
    if (indiceAtual === -1 && musicasFiltradas.length > 0) {
        tocarMusica(biblioteca.indexOf(musicasFiltradas[0]));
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
    if (musicasFiltradas.length === 0) return;
    const posAtualNaFiltrada = musicasFiltradas.indexOf(biblioteca[indiceAtual]);
    const proximaPos = (posAtualNaFiltrada + 1) % musicasFiltradas.length;
    tocarMusica(biblioteca.indexOf(musicasFiltradas[proximaPos]));
};

btnAnterior.onclick = () => {
    if (musicasFiltradas.length === 0) return;
    const posAtualNaFiltrada = musicasFiltradas.indexOf(biblioteca[indiceAtual]);
    const anteriorPos = (posAtualNaFiltrada - 1 + musicasFiltradas.length) % musicasFiltradas.length;
    tocarMusica(biblioteca.indexOf(musicasFiltradas[anteriorPos]));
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
criarMenuColetaneas();
atualizarContadorFavoritos();
renderizarLista();
