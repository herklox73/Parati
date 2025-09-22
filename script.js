// Variables globales
let audioContext;
let audioPlayer;
let isPlaying = false;
let isEnvelopeOpen = false;

// Función para inicializar el audio
function initAudio() {
    try {
        audioPlayer = document.getElementById('backgroundMusic');
        if (!audioPlayer) return;
        
        // Configuración inicial del reproductor
        audioPlayer.volume = 0.5;
        audioPlayer.preload = 'auto';
        
        console.log('Audio inicializado correctamente');
        
    } catch (error) {
        console.error('Error al inicializar el audio:', error);
    }
}

// Función para reproducir audio
async function playAudio() {
    if (!audioPlayer) {
        console.error('El reproductor de audio no está disponible');
        return Promise.reject('Reproductor de audio no disponible');
    }
    
    try {
        await audioPlayer.play();
        isPlaying = true;
        console.log('Reproduciendo audio...');
        return Promise.resolve();
    } catch (error) {
        console.error('Error al reproducir el audio:', error);
        return Promise.reject(error);
    }
}

// Función para pausar el audio
function pauseAudio() {
    if (!audioPlayer) return;
    audioPlayer.pause();
    isPlaying = false;
}

// Crear estrellas
function createStars() {
    const particlesContainer = document.querySelector('.particles-container');
    if (!particlesContainer) return;
    
    // Limpiar partículas existentes
    particlesContainer.innerHTML = '';
    
    // Crear 30 partículas
    for (let i = 0; i < 30; i++) {
        createParticle(particlesContainer, i);
    }
}

function createParticle(container, index) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Tamaño aleatorio
    const size = Math.random() * 5 + 2; // Entre 2px y 7px
    
    // Posición aleatoria en la parte inferior de la pantalla
    const posX = Math.random() * 100;
    
    // Retraso de animación aleatorio
    const delay = Math.random() * 10; // Hasta 10 segundos de retraso
    
    // Duración de la animación (entre 10 y 25 segundos)
    const duration = 10 + Math.random() * 15;
    
    // Opacidad aleatoria
    const opacity = 0.3 + Math.random() * 0.7;
    
    // Aplicar estilos a la partícula
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${posX}%`;
    particle.style.bottom = '0';
    particle.style.animationDelay = `${delay}s`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.opacity = opacity;
    
    // Color aleatorio (tonos pasteles)
    const colors = [
        'rgba(255, 192, 203, 0.8)',  // Rosa claro
        'rgba(255, 218, 185, 0.8)',  // Melocotón
        'rgba(221, 160, 221, 0.8)',  // Ciruela
        'rgba(255, 228, 196, 0.8)',  // Bisque
        'rgba(255, 222, 173, 0.8)'   // Nácar
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.background = randomColor;
    
    // Añadir la partícula al contenedor
    container.appendChild(particle);
    
    // Eliminar la partícula después de que termine la animación
    setTimeout(() => {
        if (particle.parentNode === container) {
            container.removeChild(particle);
            // Crear una nueva partícula
            createParticle(container, index);
        }
    }, (duration + delay) * 1000);
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar audio
    initAudio();
    
    // Elementos de la interfaz
    const mainFlower = document.querySelector('.main-flower img');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const playIcon = playPauseBtn?.querySelector('i');
    const envelope = document.getElementById('envelope');
    const letterModal = document.getElementById('letterModal');
    const closeBtn = document.getElementById('closeModal');

    // Asegurarse de que el sobre comience cerrado
    if (envelope) {
        envelope.classList.remove('open');
        envelope.style.pointerEvents = 'auto';
    }
    
    // Asegurarse de que el modal comience cerrado
    if (letterModal) {
        letterModal.style.display = 'none';
        letterModal.classList.remove('open');
    }

    // Control de volumen
    if (volumeSlider && audioPlayer) {
        volumeSlider.addEventListener('input', function() {
            audioPlayer.volume = this.value;
        });
    }
    
    // Control de reproducción
    if (playPauseBtn && playIcon && audioPlayer) {
        playPauseBtn.addEventListener('click', function() {
            if (audioPlayer.paused) {
                playAudio().then(() => {
                    if (playIcon) {
                        playIcon.classList.remove('fa-play');
                        playIcon.classList.add('fa-pause');
                    }
                }).catch(e => {
                    console.error('Error al reproducir:', e);
                });
            } else {
                pauseAudio();
                if (playIcon) {
                    playIcon.classList.remove('fa-pause');
                    playIcon.classList.add('fa-play');
                }
            }
        });
    }

    // Abrir la carta
    async function openLetter() {
        if (isEnvelopeOpen) return;
        
        // Deshabilitar clics adicionales mientras se abre
        if (envelope) {
            envelope.style.pointerEvents = 'none';
            envelope.classList.add('open');
        }
        
        // Mostrar el modal después de un retraso
        setTimeout(() => {
            if (letterModal) {
                letterModal.style.display = 'flex';
                // Forzar reflow
                void letterModal.offsetWidth;
                letterModal.classList.add('open');
            }
        }, 400);
        
        // Reproducir el audio
        try {
            await playAudio();
        } catch (error) {
            console.error('Error al reproducir el audio:', error);
        }
        
        isEnvelopeOpen = true;
    }

    // Cerrar la carta
    function closeLetter() {
        if (!isEnvelopeOpen) return;
        
        // Cerrar el modal
        if (letterModal) {
            letterModal.classList.remove('open');
        }
        
        // Cerrar el sobre después de un pequeño retraso
        setTimeout(() => {
            if (envelope) {
                envelope.classList.remove('open');
                // Habilitar clics nuevamente después de cerrar
                setTimeout(() => {
                    if (envelope) {
                        envelope.style.pointerEvents = 'auto';
                    }
                }, 500);
            }
            
            // Ocultar el modal después de la animación
            if (letterModal) {
                setTimeout(() => {
                    letterModal.style.display = 'none';
                }, 300);
            }
            
            // Pausar el audio
            pauseAudio();
        }, 200);
        
        isEnvelopeOpen = false;
    }

    // Event listeners
    if (envelope) {
        envelope.addEventListener('click', openLetter);
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeLetter);
    }

    // Cerrar al hacer clic fuera del modal
    if (letterModal) {
        letterModal.addEventListener('click', (event) => {
            if (event.target === letterModal) {
                closeLetter();
            }
        });
    }
    
    // Función para habilitar el audio
    function enableAudio() {
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume().then(() => {
                console.log('Audio habilitado después de la interacción del usuario');
            });
        }
        // Eliminar este event listener después de la primera interacción
        document.removeEventListener('click', enableAudio);
        document.removeEventListener('touchstart', enableAudio);
    }

    // Agregar event listeners para habilitar el audio
    document.addEventListener('click', enableAudio);
    document.addEventListener('touchstart', enableAudio);
    
    // Efecto de brillo en la flor principal
    if (mainFlower) {
        setTimeout(() => {
            mainFlower.style.transform = 'scale(1.05)';
            mainFlower.style.filter = 'drop-shadow(0 0 25px rgba(255, 105, 180, 0.9))';
            
            setTimeout(() => {
                mainFlower.style.transform = 'scale(1)';
                mainFlower.style.filter = 'drop-shadow(0 0 15px rgba(255, 105, 180, 0.7))';
            }, 1000);
        }, 1500);
    }
    
    // Iniciar efectos
    createStars();
    
    // Actualizar partículas al redimensionar la ventana
    window.addEventListener('resize', function() {
        const container = document.querySelector('.particles-container');
        if (container) {
            container.innerHTML = '';
            createStars();
        }
    });
});