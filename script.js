// Variables globales del juego con sistema de estrellas
let gameState = {
    cartas: [],
    mazoJugador: [],
    manoJugador: [],
    vidaJugador: 20,
    vidaOponente: 20,
    estrellasDisponibles: 1,
    estrellasMaximas: 1,
    turnoActual: 'jugador',
    cartasEnCampo: {
        jugador: [],
        oponente: []
    },
    cementerio: {
        jugador: [],
        oponente: []
    },
    turnoNumero: 1
};

// Determinar rareza basada en estrellas
function determinarRareza(estrellas) {
    switch(estrellas) {
        case 1: return 'comun';
        case 2: return 'rara';
        case 3: return 'epica';
        case 4: return 'legendaria';
        case 5: return 'mitica';
        default: return 'comun';
    }
}

// Cargar las cartas desde tu archivo JSON
async function cargarCartas() {
    try {
        const respuesta = await fetch('cartas.json');
        const datos = await respuesta.json();
        
        // Añadir rareza automáticamente basada en estrellas
        gameState.cartas = datos.cartas.map(carta => ({
            ...carta,
            rareza: determinarRareza(carta.estrellas)
        }));
        
        mostrarGaleriaCartas();
    } catch (error) {
        console.error('Error cargando cartas:', error);
        // Datos de ejemplo si hay error
        gameState.cartas = [
            {
                id: 1,
                nombre: "GUERRERO NOVATO",
                tipo: "criatura",
                estrellas: 1,
                ataque: 1,
                defensa: 2,
                imagen: "images/guerrero.jpg",
                texto: "Un aprendiz de guerrero",
                rareza: "comun"
            },
            {
                id: 2,
                nombre: "ARCHERO ÉLITE",
                tipo: "criatura", 
                estrellas: 2,
                ataque: 2,
                defensa: 1,
                imagen: "images/arquero.jpg",
                texto: "Puede atacar desde la distancia",
                rareza: "rara"
            }
        ];
        mostrarGaleriaCartas();
    }
}

// Mostrar galería de cartas en pantalla inicial
function mostrarGaleriaCartas() {
    const galeria = document.getElementById('card-gallery');
    galeria.innerHTML = '';
    
    // Ordenar cartas por estrellas (rareza)
    const cartasOrdenadas = [...gameState.cartas].sort((a, b) => a.estrellas - b.estrellas);
    
    cartasOrdenadas.forEach(carta => {
        const elementoCarta = document.createElement('div');
        elementoCarta.className = `gallery-card ${carta.rareza}`;
        
        // Crear estrellas para la galería
        let estrellasHTML = '';
        for (let i = 0; i < 5; i++) {
            estrellasHTML += i < carta.estrellas ? '★' : '☆';
        }
        
        elementoCarta.innerHTML = `
            <div class="gallery-card-img">
                <div style="width:100%; height:180px; background:linear-gradient(135deg, var(--card-color-1), var(--card-color-2)); border-radius:10px; display:flex; align-items:center; justify-content:center; color:white; font-weight:bold;">
                    ${carta.nombre}
                </div>
            </div>
            <div class="gallery-card-info">
                <div class="gallery-card-name">${carta.nombre}</div>
                <div class="gallery-card-stars" style="color: ${getColorPorRareza(carta.rareza)}">${estrellasHTML}</div>
                <div class="gallery-card-type">${carta.tipo.toUpperCase()} • ${carta.rareza.toUpperCase()}</div>
                ${carta.tipo === 'criatura' ? 
                  `<div style="font-size:11px; margin-top:5px;">⚔${carta.ataque} ❤${carta.defensa}</div>` : 
                  `<div style="font-size:10px; margin-top:5px;">${carta.texto}</div>`
                }
            </div>
        `;
        galeria.appendChild(elementoCarta);
    });
}

// Obtener color por rareza
function getColorPorRareza(rareza) {
    const colores = {
        'comun': '#b0b0b0',
        'rara': '#3498db', 
        'epica': '#9b59b6',
        'legendaria': '#e67e22',
        'mitica': '#ffd700'
    };
    return colores[rareza] || '#b0b0b0';
}

// Iniciar el juego
function startGame() {
    // Ocultar pantalla inicio, mostrar juego
    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    
    // Crear mazo inicial (2 copias de cada carta, máximo 30 cartas)
    gameState.mazoJugador = [];
    gameState.cartas.forEach(carta => {
        for (let i = 0; i < 2; i++) {
            if (gameState.mazoJugador.length < 30) {
                gameState.mazoJugador.push({
                    ...carta, 
                    idUnico: `${carta.id}-${i}`,
                    puedeAtacar: false,
                    defendiendo: false
                });
            }
        }
    });
    
    // Mezclar mazo
    gameState.mazoJugador = mezclarArray(gameState.mazoJugador);
    
    // Robar mano inicial (5 cartas)
    gameState.manoJugador = [];
    for (let i = 0; i < 5; i++) {
        robarCarta();
    }
    
    // Reiniciar estado del juego
    gameState.vidaJugador = 20;
    gameState.vidaOponente = 20;
    gameState.estrellasDisponibles = 1;
    gameState.estrellasMaximas = 1;
    gameState.turnoNumero = 1;
    gameState.cartasEnCampo.jugador = [];
    gameState.cartasEnCampo.oponente = [];
    
    actualizarInterfaz();
    añadirLog('¡El juego ha comenzado! Tu turno.');
}

// Mezclar array (para el mazo)
function mezclarArray(array) {
    const nuevoArray = [...array];
    for (let i = nuevoArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [nuevoArray[i], nuevoArray[j]] = [nuevoArray[j], nuevoArray[i]];
    }
    return nuevoArray;
}

// Robar una carta
function robarCarta() {
    if (gameState.mazoJugador.length > 0) {
        const cartaRobada = gameState.mazoJugador.pop();
        gameState.manoJugador.push(cartaRobada);
        añadirLog(`Robaste: ${cartaRobada.nombre}`);
        return true;
    } else {
        añadirLog('¡No quedan cartas en el mazo!');
        return false;
    }
}

// Actualizar display de estrellas disponibles
function actualizarEstrellasDisplay() {
    const starsDisplay = document.getElementById('stars-display');
    if (starsDisplay) {
        starsDisplay.innerHTML = '';
        
        const contenedorEstrellas = document.createElement('div');
        contenedorEstrellas.className = 'stars-available';
        
        for (let i = 1; i <= 5; i++) {
            const starElement = document.createElement('div');
            starElement.className = `star-available ${i <= gameState.estrellasDisponibles ? '' : 'used'}`;
            starElement.textContent = '★';
            contenedorEstrellas.appendChild(starElement);
        }
        
        starsDisplay.appendChild(contenedorEstrellas);
        
        const textoEstrellas = document.createElement('span');
        textoEstrellas.textContent = `Estrellas: ${gameState.estrellasDisponibles}/${gameState.estrellasMaximas}`;
        textoEstrellas.style.marginLeft = '10px';
        starsDisplay.appendChild(textoEstrellas);
    }
}

// Crear elemento visual de carta
function crearElementoCarta(carta, index, ubicacion) {
    const divCarta = document.createElement('div');
    divCarta.className = `card ${carta.tipo} ${carta.rareza} ${ubicacion === 'mano' ? 'can-play' : ''}`;
    
    // Crear estrellas de coste
    const estrellasHTML = crearEstrellasHTML(carta.estrellas, carta.rareza);
    
    let statsHTML = '';
    if (carta.tipo === 'criatura') {
        const puedeAtacar = carta.puedeAtacar ? 'puede-atacar' : 'no-puede-atacar';
        statsHTML = `
            <div class="card-stats ${puedeAtacar}">
                <span>⚔${carta.ataque}</span>
                <span>❤${carta.defensa}</span>
            </div>
        `;
    }
    
    divCarta.innerHTML = `
        <div class="card-cost stars">${carta.estrellas}★</div>
        <div class="card-inner">
            <div class="card-name">${carta.nombre}</div>
            <div class="stars-container">${estrellasHTML}</div>
            <div class="card-text">${carta.texto}</div>
            ${statsHTML}
        </div>
    `;
    
    // Solo hacer clickable si está en mano, es tu turno y tienes estrellas suficientes
    const puedeJugar = ubicacion === 'mano' && 
                      gameState.turnoActual === 'jugador' && 
                      gameState.estrellasDisponibles >= carta.estrellas;
    
    if (puedeJugar) {
        divCarta.style.cursor = 'pointer';
        divCarta.onclick = () => jugarCarta(index);
    } else if (ubicacion === 'mano') {
        divCarta.style.opacity = '0.6';
        divCarta.style.cursor = 'not-allowed';
    }
    
    // Añadir clase para animación de nueva carta
    if (ubicacion === 'mano') {
        divCarta.classList.add('new-card');
        setTimeout(() => divCarta.classList.remove('new-card'), 500);
    }
    
    return divCarta;
}

// Crear HTML para mostrar estrellas
function crearEstrellasHTML(numEstrellas, rareza) {
    let estrellasHTML = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= numEstrellas) {
            estrellasHTML += '<span class="star">★</span>';
        } else {
            estrellasHTML += '<span class="star empty">☆</span>';
        }
    }
    return estrellasHTML;
}

// Jugar una carta de la mano
function jugarCarta(indiceMano) {
    const carta = gameState.manoJugador[indiceMano];
    
    if (gameState.estrellasDisponibles >= carta.estrellas) {
        // Gastar estrellas
        gameState.estrellasDisponibles -= carta.estrellas;
        
        // Aplicar efectos inmediatos
        if (carta.tipo === 'hechizo') {
            aplicarEfectoHechizo(carta);
        } else if (carta.tipo === 'criatura') {
            // Poner criatura en campo de batalla
            const cartaEnCampo = {
                ...carta,
                puedeAtacar: false, // No puede atacar el mismo turno
                defendiendo: false,
                idUnico: `${carta.id}-${Date.now()}`
            };
            gameState.cartasEnCampo.jugador.push(cartaEnCampo);
            
            // Aplicar efecto de entrada si tiene
            if (carta.habilidades && carta.habilidades.includes('daño-entrada')) {
                gameState.vidaOponente -= 1;
                añadirLog(`<span class="damage">${carta.nombre} hizo 1 de daño al entrar al campo</span>`);
            }
        }
        
        // Remover de mano
        gameState.manoJugador.splice(indiceMano, 1);
        
        // Añadir al log
        añadirLog(`<span style="color: ${getColorPorRareza(carta.rareza)}">Jugaste: ${carta.nombre} (${carta.estrellas}★)</span>`);
        
        actualizarInterfaz();
        verificarFinJuego();
    } else {
        alert(`Necesitas ${carta.estrellas} estrellas para jugar esta carta. Tienes ${gameState.estrellasDisponibles}.`);
    }
}

// Aplicar efecto de hechizo
function aplicarEfectoHechizo(carta) {
    if (carta.efecto === 'dano') {
        gameState.vidaOponente -= carta.valor;
        añadirLog(`<span class="damage">${carta.nombre} hizo ${carta.valor} de daño al oponente</span>`);
    } else if (carta.efecto === 'curacion') {
        gameState.vidaJugador += carta.valor;
        añadirLog(`<span class="heal">${carta.nombre} curó ${carta.valor} puntos de vida</span>`);
    } else if (carta.efecto === 'revivir') {
        // Lógica para revivir criatura (simplificada)
        if (gameState.cementerio.jugador.length > 0) {
            const criaturaRevivida = gameState.cementerio.jugador.pop();
            gameState.cartasEnCampo.jugador.push({
                ...criaturaRevivida,
                puedeAtacar: false
            });
            añadirLog(`<span class="heal">${carta.nombre} revivió a ${criaturaRevivida.nombre}</span>`);
        }
    }
    
    verificarFinJuego();
}

// Atacar con una criatura
function atacarConCriatura(indiceCriatura) {
    const criatura = gameState.cartasEnCampo.jugador[indiceCriatura];
    
    if (criatura && criatura.puedeAtacar) {
        gameState.vidaOponente -= criatura.ataque;
        criatura.puedeAtacar = false;
        
        añadirLog(`<span class="damage">${criatura.nombre} atacó por ${criatura.ataque} de daño</span>`);
        actualizarInterfaz();
        verificarFinJuego();
    }
}

// Terminar turno
function endTurn() {
    if (gameState.turnoActual !== 'jugador') return;
    
    gameState.turnoActual = 'oponente';
    document.getElementById('turn-indicator').textContent = 'Turno del Oponente';
    añadirLog('--- Terminaste tu turno ---');
    
    // Preparar criaturas para nuevo turno
    gameState.cartasEnCampo.jugador.forEach(criatura => {
        criatura.puedeAtacar = true;
    });
    
    // Simular turno del oponente
    setTimeout(turnoOponente, 1500);
}

// Turno del oponente (IA básica)
function turnoOponente() {
    // Oponente gana estrellas (máximo 5)
    gameState.estrellasMaximas = Math.min(gameState.estrellasMaximas + 1, 5);
    const estrellasOponente = gameState.estrellasMaximas;
    
    añadirLog(`<span class="life-up">Oponente tiene ${estrellasOponente} estrellas</span>`);
    
    // El oponente juega cartas aleatorias si puede
    const cartasDisponibles = gameState.cartas.filter(c => 
        c.estrellas <= estrellasOponente
    );
    
    let estrellasUsadas = 0;
    const cartasParaJugar = [];
    
    // Seleccionar cartas aleatorias que el oponente pueda pagar
    while (estrellasUsadas < estrellasOponente && cartasDisponibles.length > 0) {
        const cartaAleatoria = cartasDisponibles[Math.floor(Math.random() * cartasDisponibles.length)];
        if (estrellasUsadas + cartaAleatoria.estrellas <= estrellasOponente) {
            cartasParaJugar.push(cartaAleatoria);
            estrellasUsadas += cartaAleatoria.estrellas;
        } else {
            break;
        }
    }
    
    // Jugar las cartas seleccionadas
    cartasParaJugar.forEach(carta => {
        setTimeout(() => {
            if (carta.tipo === 'hechizo' && carta.efecto === 'dano') {
                gameState.vidaJugador -= carta.valor;
                añadirLog(`<span class="damage">Oponente jugó: ${carta.nombre} - Te hizo ${carta.valor} de daño</span>`);
            } else if (carta.tipo === 'criatura') {
                gameState.cartasEnCampo.oponente.push({
                    ...carta,
                    puedeAtacar: true,
                    idUnico: `${carta.id}-${Date.now()}`
                });
                añadirLog(`<span style="color: ${getColorPorRareza(carta.rareza)}">Oponente invocó: ${carta.nombre}</span>`);
            }
            actualizarInterfaz();
        }, 1000);
    });
    
    // El oponente ataca con sus criaturas
    setTimeout(() => {
        let dañoTotal = 0;
        gameState.cartasEnCampo.oponente.forEach(criatura => {
            if (criatura.puedeAtacar) {
                gameState.vidaJugador -= criatura.ataque;
                dañoTotal += criatura.ataque;
                criatura.puedeAtacar = false;
            }
        });
        
        if (dañoTotal > 0) {
            añadirLog(`<span class="damage">¡Ataque enemigo! Recibiste ${dañoTotal} de daño</span>`);
        }
        
        // Finalizar turno del oponente
        setTimeout(finalizarTurnoOponente, 1000);
    }, 2000);
}

// Finalizar turno del oponente
function finalizarTurnoOponente() {
    gameState.turnoActual = 'jugador';
    gameState.turnoNumero++;
    
    // Jugador gana estrellas
    gameState.estrellasMaximas = Math.min(gameState.estrellasMaximas + 1, 5);
    gameState.estrellasDisponibles = gameState.estrellasMaximas;
    
    // Robar carta
    robarCarta();
    
    document.getElementById('turn-indicator').textContent = 'Tu Turno';
    añadirLog(`<span class="life-up">--- Turno ${gameState.turnoNumero} - Tienes ${gameState.estrellasDisponibles} estrellas ---</span>`);
    
    actualizarInterfaz();
    verificarFinJuego();
}

// Actualizar toda la interfaz
function actualizarInterfaz() {
    // Actualizar información del jugador
    document.getElementById('your-life').textContent = gameState.vidaJugador;
    document.getElementById('opponent-life').textContent = gameState.vidaOponente;
    
    // Actualizar display de estrellas
    actualizarEstrellasDisplay();
    
    // Actualizar mano del jugador
    const manoElemento = document.getElementById('your-hand');
    manoElemento.innerHTML = '';
    
    if (gameState.manoJugador.length === 0) {
        manoElemento.innerHTML = '<div style="color:#666; text-align:center;">No tienes cartas en la mano</div>';
    } else {
        gameState.manoJugador.forEach((carta, index) => {
            const elementoCarta = crearElementoCarta(carta, index, 'mano');
            manoElemento.appendChild(elementoCarta);
        });
    }
    
    // Actualizar campo de batalla
    actualizarCampoBatalla();
    
    // Actualizar contador de mazo
    const infoMazo = document.querySelector('.player-info span:last-child');
    if (infoMazo) {
        infoMazo.textContent = `Mazo: ${gameState.mazoJugador.length}`;
    }
}

// Actualizar campo de batalla
function actualizarCampoBatalla() {
    const campoJugador = document.getElementById('your-battlefield');
    const campoOponente = document.getElementById('opponent-battlefield');
    
    campoJugador.innerHTML = '';
    campoOponente.innerHTML = '';
    
    // Cartas del jugador en campo
    if (gameState.cartasEnCampo.jugador.length === 0) {
        campoJugador.innerHTML = '<div style="color:#666; text-align:center;">No tienes criaturas en el campo</div>';
    } else {
        gameState.cartasEnCampo.jugador.forEach((criatura, index) => {
            const elementoCarta = crearElementoCarta(criatura, index, 'campo');
            
            // Hacer clickeable si puede atacar
            if (criatura.puedeAtacar && gameState.turnoActual === 'jugador') {
                elementoCarta.style.cursor = 'pointer';
                elementoCarta.onclick = () => atacarConCriatura(index);
                elementoCarta.style.borderColor = '#e74c3c';
            }
            
            campoJugador.appendChild(elementoCarta);
        });
    }
    
    // Cartas del oponente en campo
    if (gameState.cartasEnCampo.oponente.length === 0) {
        campoOponente.innerHTML = '<div style="color:#666; text-align:center;">El oponente no tiene criaturas</div>';
    } else {
        gameState.cartasEnCampo.oponente.forEach((criatura, index) => {
            const elementoCarta = crearElementoCarta(criatura, index, 'campo-oponente');
            campoOponente.appendChild(elementoCarta);
        });
    }
}

// Añadir mensaje al log
function añadirLog(mensaje) {
    const log = document.getElementById('action-log');
    const elementoMensaje = document.createElement('div');
    elementoMensaje.innerHTML = mensaje;
    log.appendChild(elementoMensaje);
    log.scrollTop = log.scrollHeight;
}

// Verificar si el juego terminó
function verificarFinJuego() {
    if (gameState.vidaJugador <= 0) {
        setTimeout(() => {
            alert('¡Has perdido! El oponente te ha derrotado.');
            showStartScreen();
        }, 500);
    } else if (gameState.vidaOponente <= 0) {
        setTimeout(() => {
            alert('¡Has ganado! Has derrotado al oponente.');
            showStartScreen();
        }, 500);
    }
}

// Volver a pantalla inicial
function showStartScreen() {
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('start-screen').classList.add('active');
    
    // Limpiar log
    document.getElementById('action-log').innerHTML = '';
}

// Inicializar el juego cuando se carga la página
window.onload = cargarCartas;

// Añadir estilos CSS dinámicos para las rarezas
const style = document.createElement('style');
style.textContent = `
    .card.comun { --card-color-1: #95a5a6; --card-color-2: #bdc3c7; }
    .card.rara { --card-color-1: #3498db; --card-color-2: #2980b9; }
    .card.epica { --card-color-1: #9b59b6; --card-color-2: #8e44ad; }
    .card.legendaria { --card-color-1: #e67e22; --card-color-2: #d35400; }
    .card.mitica { --card-color-1: #ffd700; --card-color-2: #ffed4e; }
    
    .card-stats.puede-atacar { background: rgba(231, 76, 60, 0.3); }
    .card-stats.no-puede-atacar { background: rgba(255, 255, 255, 0.2); }
`;
document.head.appendChild(style);