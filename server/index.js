import express from 'express'
import http from 'http'
import { Server as SocketServer } from 'socket.io'
import cors from 'cors'
import { getRandomWord } from './words.js'

// Avatares disponibles
const AVATARS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵']

// Función para obtener un avatar aleatorio
const getRandomAvatar = () => {
    return AVATARS[Math.floor(Math.random() * AVATARS.length)]
}

// Función para normalizar palabras (quitar tildes)
const normalizeWord = (word) => {
    return word.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
}

// Función para calcular distancia de Levenshtein (similitud de palabras)
const levenshteinDistance = (str1, str2) => {
    const matrix = []

    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i]
    }

    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j
    }

    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1]
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // sustitución
                    matrix[i][j - 1] + 1,     // inserción
                    matrix[i - 1][j] + 1      // eliminación
                )
            }
        }
    }

    return matrix[str2.length][str1.length]
}

// Función para verificar si una respuesta está "cerca" de la palabra correcta
const isCloseGuess = (guess, correctWord) => {
    const guessNorm = normalizeWord(guess)
    const correctNorm = normalizeWord(correctWord)

    // 1. Verificar si es exactamente igual sin tildes
    if (guessNorm === correctNorm) {
        return true
    }

    // 2. Verificar plural/singular (agregar o quitar 's' o 'es')
    if (guessNorm + 's' === correctNorm || guessNorm === correctNorm + 's') {
        return true
    }
    if (guessNorm + 'es' === correctNorm || guessNorm === correctNorm + 'es') {
        return true
    }

    // 3. Verificar distancia de Levenshtein (solo 1 letra de diferencia)
    const distance = levenshteinDistance(guessNorm, correctNorm)
    if (distance === 1) {
        return true
    }

    return false
}

const app = express()
const server = http.createServer(app)

// Configurar Socket.IO con CORS
const io = new SocketServer(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
})

app.use(cors())
app.use(express.json())

// Estado del juego
const rooms = new Map()
const players = new Map()

// Configuración del juego
const ROUND_TIME = 60 // segundos por ronda
const MAX_ROUNDS = 3 // rondas totales por partida

io.on('connection', (socket) => {
    console.log(`✅ Usuario conectado: ${socket.id}`)

    // Unirse a una sala
    socket.on('join-room', ({ roomId, username }) => {
        socket.join(roomId)

        const player = {
            id: socket.id,
            username: username || `Player${socket.id.slice(-4)}`,
            avatar: getRandomAvatar(),
            score: 0
        }

        players.set(socket.id, { ...player, roomId })

        // Inicializar sala si no existe
        if (!rooms.has(roomId)) {
            rooms.set(roomId, {
                id: roomId,
                players: [],
                currentDrawer: null,
                currentWord: null,
                round: 0,
                maxRounds: MAX_ROUNDS,
                isPlaying: false,
                timer: null,
                hasGuessed: []
            })
        }

        const room = rooms.get(roomId)
        room.players.push(player)

        // Si es el primer jugador, será el dibujante
        if (room.players.length === 1) {
            room.currentDrawer = socket.id
        }

        console.log(`👤 ${username} se unió a la sala ${roomId} - Total jugadores: ${room.players.length}`)

        // Notificar a todos en la sala
        io.to(roomId).emit('room-update', {
            players: room.players,
            currentDrawer: room.currentDrawer,
            round: room.round,
            maxRounds: room.maxRounds
        })
    })

    // Iniciar juego
    socket.on('start-game', () => {
        const player = players.get(socket.id)
        if (!player) return

        const room = rooms.get(player.roomId)
        if (!room || room.isPlaying) return

        // Necesitamos al menos 2 jugadores
        if (room.players.length < 2) {
            socket.emit('error-message', 'Se necesitan al menos 2 jugadores para empezar')
            return
        }

        room.isPlaying = true
        room.round = 1
        room.currentDrawer = room.players[0].id

        console.log(`🎮 Juego iniciado en sala ${player.roomId}`)
        
        // Actualizar estado primero
        io.to(player.roomId).emit('room-update', {
            players: room.players,
            currentDrawer: room.currentDrawer,
            round: room.round,
            maxRounds: room.maxRounds
        })

        // Iniciar ronda inmediatamente
        startNewRound(room)
    })

    // Eventos de dibujo
    socket.on('start-drawing', (data) => {
        const player = players.get(socket.id)
        if (player) {
            socket.to(player.roomId).emit('start-drawing', data)
        }
    })

    socket.on('drawing', (data) => {
        const player = players.get(socket.id)
        if (player) {
            socket.to(player.roomId).emit('drawing', data)
        }
    })

    socket.on('stop-drawing', () => {
        const player = players.get(socket.id)
        if (player) {
            socket.to(player.roomId).emit('stop-drawing')
        }
    })

    socket.on('clear-canvas', () => {
        const player = players.get(socket.id)
        if (player) {
            io.to(player.roomId).emit('clear-canvas')
        }
    })

    // Chat y detección de respuesta
    socket.on('chat-message', (message) => {
        const player = players.get(socket.id)
        if (!player) return

        const room = rooms.get(player.roomId)
        if (!room) return

        // Si es el dibujante, no puede enviar mensajes (haría trampa)
        if (socket.id === room.currentDrawer) {
            socket.emit('error-message', 'No puedes enviar mensajes mientras dibujas')
            return
        }

        // Si ya adivinó esta ronda, no puede adivinar de nuevo
        if (room.hasGuessed.includes(socket.id)) {
            io.to(player.roomId).emit('chat-message', {
                username: player.username,
                avatar: player.avatar,
                message: message,
                timestamp: new Date().toISOString()
            })
            return
        }

        // Verificar si adivinó la palabra
        const guess = message.toLowerCase().trim()
        const correctWord = room.currentWord.toLowerCase().trim()

        if (guess === correctWord) {
            // ¡CORRECTO!
            const timeLeft = room.timeLeft || 0
            const points = Math.max(50, Math.floor(timeLeft * 2)) // Más puntos si adivina rápido

            // Actualizar puntos
            const playerInRoom = room.players.find(p => p.id === socket.id)
            if (playerInRoom) {
                playerInRoom.score += points
            }

            // Marcar que ya adivinó
            room.hasGuessed.push(socket.id)

            // Notificar a todos
            io.to(player.roomId).emit('correct-guess', {
                username: player.username,
                avatar: player.avatar,
                word: room.currentWord,
                points: points
            })

            // Actualizar scores
            io.to(player.roomId).emit('room-update', {
                players: room.players,
                currentDrawer: room.currentDrawer,
                round: room.round,
                maxRounds: room.maxRounds
            })

            // Si todos adivinaron (excepto el dibujante), pasar a siguiente ronda
            if (room.hasGuessed.length >= room.players.length - 1) {
                clearInterval(room.timer)
                setTimeout(() => {
                    nextRound(room)
                }, 3000) // 3 segundos de pausa
            }

        } else if (isCloseGuess(guess, correctWord)) {
            // ¡ESTÁ CERCA! Enviar notificación SOLO al jugador que escribió
            socket.emit('close-guess')

            // NO enviar el mensaje al chat para no dar pistas
        } else {
            // Respuesta incorrecta, enviar como mensaje normal
            io.to(player.roomId).emit('chat-message', {
                username: player.username,
                avatar: player.avatar,
                message: message,
                timestamp: new Date().toISOString()
            })
        }
    })

    // Desconexión
    socket.on('disconnect', () => {
        const player = players.get(socket.id)
        
        if (player) {
            const { roomId, username } = player
            const room = rooms.get(roomId)
            
            if (room) {
                room.players = room.players.filter(p => p.id !== socket.id)
                
                // Si era el dibujante, pasar turno
                if (room.currentDrawer === socket.id && room.players.length > 0) {
                    clearInterval(room.timer)
                    nextRound(room)
                }

                io.to(roomId).emit('room-update', {
                    players: room.players,
                    currentDrawer: room.currentDrawer,
                    round: room.round,
                    maxRounds: room.maxRounds
                })

                // Eliminar sala si está vacía
                if (room.players.length === 0) {
                    clearInterval(room.timer)
                    rooms.delete(roomId)
                }
            }
            
            players.delete(socket.id)
            console.log(`❌ ${username} desconectado`)
        }
    })
})

// Función para iniciar una nueva ronda
function startNewRound(room) {
    // Limpiar canvas
    io.to(room.id).emit('clear-canvas')
    
    // Nueva palabra
    room.currentWord = getRandomWord()
    room.hasGuessed = []
    room.timeLeft = ROUND_TIME

    console.log(`🎯 Ronda ${room.round} - Dibujante: ${room.currentDrawer} - Palabra: ${room.currentWord}`)

    // Enviar palabra SOLO al dibujante
    io.to(room.currentDrawer).emit('your-word', room.currentWord)

    // Enviar pista a todos los DEMÁS jugadores (no al dibujante)
    const hint = room.currentWord.replace(/./g, '_ ')
    room.players.forEach(player => {
        if (player.id !== room.currentDrawer) {
            io.to(player.id).emit('word-hint', hint)
        }
    })

    // Notificar nueva ronda a TODOS
    const drawer = room.players.find(p => p.id === room.currentDrawer)
    const drawerName = drawer?.username || 'Alguien'
    const drawerAvatar = drawer?.avatar || '👤'
    io.to(room.id).emit('round-start', {
        round: room.round,
        drawer: drawerName,
        drawerAvatar: drawerAvatar,
        timeLeft: ROUND_TIME
    })

    // Iniciar timer
    room.timer = setInterval(() => {
        room.timeLeft--
        
        io.to(room.id).emit('timer-update', room.timeLeft)

        if (room.timeLeft <= 0) {
            clearInterval(room.timer)
            
            // Revelar palabra
            io.to(room.id).emit('time-up', {
                word: room.currentWord
            })

            // Siguiente ronda después de 3 segundos
            setTimeout(() => {
                nextRound(room)
            }, 3000)
        }
    }, 1000)
}

// Función para pasar a la siguiente ronda
function nextRound(room) {
    if (!room || !room.isPlaying) return

    // Verificar si el juego terminó
    if (room.round >= room.maxRounds) {
        endGame(room)
        return
    }

    // Siguiente ronda
    room.round++
    
    // Siguiente dibujante (rotar)
    const currentIndex = room.players.findIndex(p => p.id === room.currentDrawer)
    const nextIndex = (currentIndex + 1) % room.players.length
    room.currentDrawer = room.players[nextIndex].id

    // Actualizar sala
    io.to(room.id).emit('room-update', {
        players: room.players,
        currentDrawer: room.currentDrawer,
        round: room.round,
        maxRounds: room.maxRounds
    })

    // Iniciar nueva ronda
    startNewRound(room)
}

// Función para terminar el juego
function endGame(room) {
    clearInterval(room.timer)
    room.isPlaying = false

    // Encontrar ganador (mayor puntaje)
    const winner = room.players.reduce((max, player) => 
        player.score > max.score ? player : max
    )

    // Notificar fin del juego
    io.to(room.id).emit('game-over', {
        winner: winner,
        players: room.players
    })

    console.log(`🏆 Juego terminado en sala ${room.id} - Ganador: ${winner.username}`)
}

const PORT = process.env.PORT || 3000

server.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
})
