// Variables globales
let audioContext;
let audioPlayer;
let isPlaying = false;

// Función para inicializar el audio
function initAudio() {
    try {
        audioPlayer = document.getElementById('backgroundMusic');
        if (!audioPlayer) return;
        
        // Configuración inicial del reproductor
        audioPlayer.volume = 0.5;
        audioPlayer.muted = false;
        
        // Crear contexto de audio
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaElementSource(audioPlayer);
        source.connect(audioContext.destination);
        
        console.log('Audio inicializado correctamente');
    } catch (error) {
        console.error('Error al inicializar el audio:', error);
    }
}

// Función para reproducir audio
async function playAudio() {
    if (!audioPlayer) return;
    
    try {
        // Si el contexto de audio está suspendido, reanudarlo
        if (audioContext && audioContext.state === 'suspended') {
            await audioContext.resume();
        }
        
        // Reproducir el audio
        await audioPlayer.play();
        isPlaying = true;
        console.log('Reproduciendo audio...');
    } catch (error) {
        console.error('Error al reproducir el audio:', error);
        // Mostrar mensaje al usuario para que interactúe
        alert('Por favor, haz clic en la página para reproducir el audio');
    }
}

// Función para pausar el audio
function pauseAudio() {
    if (!audioPlayer) return;
    audioPlayer.pause();
    isPlaying = false;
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
    let isEnvelopeOpen = false;

    // Asegurarse de que el sobre comience cerrado
    if (envelope) {
        envelope.classList.remove('open');
        envelope.style.pointerEvents = 'auto';
    }
    
    // Asegurarse de que el modal comience cerrado
    if (letterModal) {
        letterModal.style.display = 'none';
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
                    playIcon.classList.remove('fa-play');
                    playIcon.classList.add('fa-pause');
                });
            } else {
                pauseAudio();
                playIcon.classList.remove('fa-pause');
                playIcon.classList.add('fa-play');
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
        }, 300);
        
        // Reproducir el audio
        await playAudio();
        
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
    window.addEventListener('click', (event) => {
        if (event.target === letterModal) {
            closeLetter();
        }
    });
    
    // Permitir la reproducción de audio al hacer clic en cualquier parte de la página
    const enableAudio = () => {
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume().then(() => {
                console.log('Audio habilitado después de la interacción del usuario');
            });
        }
        // Eliminar este event listener después de la primera interacción
        document.removeEventListener('click', enableAudio);
        document.removeEventListener('touchstart', enableAudio);
    };

    // Agregar event listeners para habilitar el audio
    document.addEventListener('click', enableAudio);
    document.addEventListener('touchstart', enableAudio);
});
