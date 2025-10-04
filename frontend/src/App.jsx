import { useState, useEffect, useRef } from 'react'
import io from 'socket.io-client'
import confetti from 'canvas-confetti'
import { soundManager } from './utils/sounds'

const socket = io('http://localhost:3000')

function App() {
    const [username, setUsername] = useState('')
    const [roomId, setRoomId] = useState('')
    const [joined, setJoined] = useState(false)
    const [players, setPlayers] = useState([])
    const [currentDrawer, setCurrentDrawer] = useState(null)
    const [isDrawing, setIsDrawing] = useState(false)
    const [color, setColor] = useState('#000000')
    const [lineWidth, setLineWidth] = useState(2)
    const [messages, setMessages] = useState([])
    const [chatMessage, setChatMessage] = useState('')
    
    // Estados del juego
    const [gameStarted, setGameStarted] = useState(false)
    const [currentWord, setCurrentWord] = useState(null)
    const [wordHint, setWordHint] = useState('')
    const [currentRound, setCurrentRound] = useState(0)
    const [maxRounds, setMaxRounds] = useState(3)
    const [timeLeft, setTimeLeft] = useState(60)
    const [gameOver, setGameOver] = useState(false)
    const [winner, setWinner] = useState(null)
    const [showCloseGuess, setShowCloseGuess] = useState(false)
    const [isMuted, setIsMuted] = useState(false)

    const canvasRef = useRef(null)
    const ctxRef = useRef(null)
    const messagesEndRef = useRef(null)

    // Inicializar canvas
    useEffect(() => {
        if (!canvasRef.current) return
        
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctxRef.current = ctx
    }, [joined])

    // Socket events
    useEffect(() => {
        socket.on('room-update', ({ players: updatedPlayers, currentDrawer: drawer, round, maxRounds: max }) => {
            setPlayers(updatedPlayers)
            setCurrentDrawer(drawer)
            if (round) setCurrentRound(round)
            if (max) setMaxRounds(max)
        })

        socket.on('round-start', ({ round, drawer, drawerAvatar, timeLeft: time }) => {
            setGameStarted(true)
            setCurrentRound(round)
            setTimeLeft(time)
            setGameOver(false)

            setMessages(prev => [...prev, {
                system: true,
                message: `🎨 Ronda ${round} - ${drawerAvatar} ${drawer} está dibujando`,
                timestamp: new Date().toISOString()
            }])
        })

        socket.on('your-word', (word) => {
            setCurrentWord(word)
            setWordHint('')
        })

        socket.on('word-hint', (hint) => {
            setCurrentWord(null)
            setWordHint(hint)
        })

        socket.on('timer-update', (time) => {
            setTimeLeft(time)

            // Sonido tick-tock en los últimos 10 segundos
            if (time === 10) {
                soundManager.startTickTock()
            } else if (time === 0) {
                soundManager.stopTickTock()
            }
        })

        socket.on('correct-guess', ({ username, avatar, word, points }) => {
            setMessages(prev => [...prev, {
                system: true,
                message: `🎉 ${avatar} ${username} adivinó la palabra "${word}" y ganó ${points} puntos!`,
                timestamp: new Date().toISOString()
            }])

            // Sonido ding cuando alguien adivina
            soundManager.playDing()

            // Animación de confetti cuando alguien adivina
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            })
        })

        socket.on('time-up', ({ word }) => {
            soundManager.stopTickTock()
            // Sonido de transición cuando termina el turno
            soundManager.playTransition()

            setMessages(prev => [...prev, {
                system: true,
                message: `⏰ Se acabó el tiempo. La palabra era: "${word}"`,
                timestamp: new Date().toISOString()
            }])
        })

        socket.on('game-over', ({ winner: gameWinner, players: finalPlayers }) => {
            setGameOver(true)
            setWinner(gameWinner)
            setPlayers(finalPlayers)
            setGameStarted(false)

            // Detener tick-tock si está sonando
            soundManager.stopTickTock()

            // Sonido fanfarria cuando hay un ganador
            if (gameWinner) {
                soundManager.playFanfare()
            }

            // Confetti celebration cuando termina el juego
            const duration = 3000
            const end = Date.now() + duration

            const frame = () => {
                confetti({
                    particleCount: 2,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 }
                })
                confetti({
                    particleCount: 2,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 }
                })

                if (Date.now() < end) {
                    requestAnimationFrame(frame)
                }
            }
            frame()
        })

        socket.on('start-drawing', (data) => {
            const ctx = ctxRef.current
            if (!ctx) return
            ctx.beginPath()
            ctx.moveTo(data.x, data.y)
        })

        socket.on('drawing', (data) => {
            const ctx = ctxRef.current
            if (!ctx) return
            ctx.strokeStyle = data.color
            ctx.lineWidth = data.lineWidth
            ctx.lineTo(data.x, data.y)
            ctx.stroke()
        })

        socket.on('stop-drawing', () => {
            const ctx = ctxRef.current
            if (!ctx) return
            ctx.closePath()
        })

        socket.on('clear-canvas', () => {
            const ctx = ctxRef.current
            const canvas = canvasRef.current
            if (!ctx || !canvas) return
            ctx.clearRect(0, 0, canvas.width, canvas.height)
        })

        socket.on('chat-message', (data) => {
            setMessages(prev => [...prev, data])
        })

        socket.on('error-message', (message) => {
            alert(message)
        })

        socket.on('close-guess', () => {
            // Sonido whoosh cuando aparece "cerca"
            soundManager.playWhoosh()

            setShowCloseGuess(true)
            setTimeout(() => {
                setShowCloseGuess(false)
            }, 2000)
        })

        return () => {
            socket.off('room-update')
            socket.off('round-start')
            socket.off('your-word')
            socket.off('word-hint')
            socket.off('timer-update')
            socket.off('correct-guess')
            socket.off('time-up')
            socket.off('game-over')
            socket.off('start-drawing')
            socket.off('drawing')
            socket.off('stop-drawing')
            socket.off('clear-canvas')
            socket.off('chat-message')
            socket.off('error-message')
            socket.off('close-guess')
        }
    }, [])

    // Auto-scroll chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const joinRoom = (e) => {
        e.preventDefault()
        if (!username.trim() || !roomId.trim()) return
        
        socket.emit('join-room', { roomId, username })
        setJoined(true)
    }

    const startGame = () => {
        socket.emit('start-game')
    }

    const getCanvasCoordinates = (e) => {
        const canvas = canvasRef.current
        const rect = canvas.getBoundingClientRect()

        const scaleX = canvas.width / rect.width
        const scaleY = canvas.height / rect.height

        // Soporte para touch y mouse
        let clientX, clientY
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX
            clientY = e.touches[0].clientY
        } else {
            clientX = e.clientX
            clientY = e.clientY
        }

        const x = (clientX - rect.left) * scaleX
        const y = (clientY - rect.top) * scaleY

        return { x, y }
    }

    const startDrawing = (e) => {
        if (socket.id !== currentDrawer) return

        // Prevenir comportamiento por defecto en touch
        if (e.type === 'touchstart') {
            e.preventDefault()
        }

        const { x, y } = getCanvasCoordinates(e)

        setIsDrawing(true)
        const ctx = ctxRef.current
        ctx.beginPath()
        ctx.moveTo(x, y)

        socket.emit('start-drawing', { x, y })
    }

    const draw = (e) => {
        if (!isDrawing || socket.id !== currentDrawer) return

        // Prevenir scroll mientras se dibuja
        if (e.type === 'touchmove') {
            e.preventDefault()
        }

        const { x, y } = getCanvasCoordinates(e)

        const ctx = ctxRef.current
        ctx.strokeStyle = color
        ctx.lineWidth = lineWidth
        ctx.lineTo(x, y)
        ctx.stroke()

        socket.emit('drawing', { x, y, color, lineWidth })
    }

    const stopDrawing = () => {
        if (!isDrawing) return
        setIsDrawing(false)
        const ctx = ctxRef.current
        ctx.closePath()
        socket.emit('stop-drawing')
    }

    const clearCanvas = () => {
        if (socket.id !== currentDrawer) return
        const ctx = ctxRef.current
        const canvas = canvasRef.current
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        socket.emit('clear-canvas')
    }

    const sendMessage = (e) => {
        e.preventDefault()
        if (!chatMessage.trim()) return

        socket.emit('chat-message', chatMessage)
        setChatMessage('')
    }

    const toggleMute = () => {
        const newMutedState = soundManager.toggleMute()
        setIsMuted(newMutedState)
    }

    const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF']

    if (!joined) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
                    <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
                        🎨 Pictionary
                    </h1>
                    <form onSubmit={joinRoom} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tu nombre
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Ingresa tu nombre"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Código de sala
                            </label>
                            <input
                                type="text"
                                value={roomId}
                                onChange={(e) => setRoomId(e.target.value)}
                                placeholder="Ej: sala123"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors"
                        >
                            Unirse a la sala
                        </button>
                    </form>
                </div>
            </div>
        )
    }

    const isMyTurn = socket.id === currentDrawer

    // Pantalla de fin de juego
    if (gameOver && winner) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-2xl">
                    <h1 className="text-5xl font-bold text-center mb-8 text-gray-800">
                        🏆 ¡Juego Terminado!
                    </h1>
                    <div className="text-center mb-8">
                        <div className="text-6xl mb-4">{winner.avatar || '🏆'}</div>
                        <div className="text-3xl font-bold text-purple-600 mb-2">
                            Ganador: {winner.username}
                        </div>
                        <div className="text-6xl font-bold text-yellow-500">
                            {winner.score} puntos
                        </div>
                    </div>
                    
                    <div className="bg-gray-100 rounded-lg p-6 mb-6">
                        <h2 className="text-2xl font-bold mb-4">Puntuaciones Finales</h2>
                        <ul className="space-y-3">
                            {players
                                .sort((a, b) => b.score - a.score)
                                .map((player, index) => (
                                    <li key={player.id} className="flex justify-between items-center bg-white p-3 rounded">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl font-bold text-gray-400">
                                                {index + 1}.
                                            </span>
                                            <span className="text-2xl">{player.avatar || '👤'}</span>
                                            <span className="font-semibold">{player.username}</span>
                                        </div>
                                        <span className="text-xl font-bold text-purple-600">
                                            {player.score} pts
                                        </span>
                                    </li>
                                ))}
                        </ul>
                    </div>

                    <button
                        onClick={() => window.location.reload()}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors"
                    >
                        Jugar de nuevo
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-purple-600 text-white p-4 shadow-lg">
                <div className="container mx-auto flex justify-between items-center flex-wrap gap-2">
                    <div>
                        <h1 className="text-2xl font-bold">🎨 Pictionary - Sala: {roomId}</h1>
                        <div className="text-sm">
                            {gameStarted
                                ? `Ronda ${currentRound}/${maxRounds}`
                                : 'Esperando para comenzar...'
                            }
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleMute}
                            className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg font-bold transition-colors"
                            title={isMuted ? 'Activar sonidos' : 'Silenciar sonidos'}
                        >
                            {isMuted ? '🔇' : '🔊'}
                        </button>
                        {gameStarted && (
                            <div className="text-center">
                                <div className="text-3xl font-bold">⏱️ {timeLeft}s</div>
                            </div>
                        )}
                        {!gameStarted && players.length >= 2 && (
                            <button
                                onClick={startGame}
                                className="bg-green-500 hover:bg-green-600 px-6 py-2 rounded-lg font-bold"
                            >
                                Iniciar Juego
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="container mx-auto p-4">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                    {/* Jugadores */}
                    <div className="bg-white rounded-lg shadow p-4">
                        <h2 className="text-xl font-bold mb-4">Jugadores ({players.length})</h2>
                        {players.length < 2 && !gameStarted && (
                            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 rounded mb-4 text-sm">
                                Se necesitan al menos 2 jugadores
                            </div>
                        )}
                        <ul className="space-y-2">
                            {players
                                .sort((a, b) => b.score - a.score)
                                .map((player) => (
                                    <li
                                        key={player.id}
                                        className={`p-3 rounded ${
                                            player.id === currentDrawer
                                                ? 'bg-purple-100 border-2 border-purple-500'
                                                : 'bg-gray-100'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">{player.avatar || '👤'}</span>
                                            <div className="flex-1">
                                                <div className="font-semibold">{player.username}</div>
                                                <div className="text-sm text-gray-600">
                                                    {player.id === currentDrawer && '✏️ Dibujando'}
                                                    {player.id === socket.id && ' (Tú)'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-lg font-bold text-purple-600 mt-1">
                                            {player.score} pts
                                        </div>
                                    </li>
                                ))}
                        </ul>
                    </div>

                    {/* Canvas */}
                    <div className="lg:col-span-2 bg-white rounded-lg shadow p-4">
                        {/* Palabra / Pista */}
                        {gameStarted && (
                            <div className="mb-4 text-center">
                                {isMyTurn ? (
                                    <div className="bg-green-100 border-2 border-green-500 p-4 rounded-lg">
                                        <div className="text-sm text-gray-600">¡Tu turno! Dibuja esta palabra:</div>
                                        <div className="text-3xl font-bold text-green-700">
                                            {currentWord || 'Cargando...'}
                                        </div>
                                    </div>
                                ) : wordHint ? (
                                    <div className="bg-blue-100 border-2 border-blue-500 p-4 rounded-lg">
                                        <div className="text-sm text-gray-600">Adivina la palabra:</div>
                                        <div className="text-3xl font-bold text-blue-700 tracking-widest">
                                            {wordHint}
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        )}

                        {/* Controles */}
                        {isMyTurn && gameStarted && (
                            <div className="mb-4 space-y-3">
                                <div className="flex gap-2 items-center flex-wrap">
                                    <span className="font-semibold">Colores:</span>
                                    {colors.map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setColor(c)}
                                            className={`w-8 h-8 rounded-full border-2 ${
                                                color === c ? 'border-black scale-110' : 'border-gray-300'
                                            } ${c === '#FFFFFF' ? 'border-gray-400' : ''}`}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                </div>
                                <div className="flex gap-4 items-center">
                                    <span className="font-semibold">Grosor:</span>
                                    <input
                                        type="range"
                                        min="1"
                                        max="20"
                                        value={lineWidth}
                                        onChange={(e) => setLineWidth(e.target.value)}
                                        className="flex-1"
                                    />
                                    <span className="w-8">{lineWidth}px</span>
                                    <button
                                        onClick={clearCanvas}
                                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
                                    >
                                        Limpiar
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Canvas */}
                        <div className="relative">
                            <canvas
                                ref={canvasRef}
                                width={800}
                                height={600}
                                className="border-4 border-gray-300 bg-white cursor-crosshair w-full touch-none"
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={stopDrawing}
                                onTouchCancel={stopDrawing}
                            />
                            {!isMyTurn && (
                                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center rounded">
                                    <p className="text-white text-2xl font-bold">
                                        {gameStarted ? 'Esperando tu turno...' : 'Esperando que inicie el juego...'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Chat */}
                    <div className="bg-white rounded-lg shadow flex flex-col h-[700px] relative">
                        {/* Mensaje "Estás cerca" */}
                        {showCloseGuess && (
                            <div className="absolute top-16 left-0 right-0 z-50 flex justify-center px-4">
                                <div className="bg-yellow-400 text-yellow-900 font-bold px-6 py-3 rounded-lg shadow-lg close-guess-animation text-center">
                                    🔥 ¡Estás cerca!
                                </div>
                            </div>
                        )}

                        <div className="p-4 border-b">
                            <h2 className="text-xl font-bold">💬 Chat</h2>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`${msg.system
                                        ? 'bg-yellow-100 p-2 rounded text-center font-semibold text-sm'
                                        : 'bg-gray-100 p-2 rounded'
                                    } ${msg.message?.includes('adivinó la palabra') ? 'correct-guess-animation' : ''}`}
                                >
                                    {msg.system ? (
                                        <div>{msg.message}</div>
                                    ) : (
                                        <div className="flex items-start gap-2">
                                            <span className="text-xl">{msg.avatar || '👤'}</span>
                                            <div className="flex-1">
                                                <div className="font-semibold text-sm text-purple-600">
                                                    {msg.username}
                                                </div>
                                                <div className="text-sm">{msg.message}</div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                        <form onSubmit={sendMessage} className="p-4 border-t">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={chatMessage}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    placeholder={isMyTurn ? "No puedes enviar mensajes mientras dibujas" : "Escribe tu respuesta..."}
                                    className="flex-1 px-3 py-2 border rounded focus:outline-none focus:border-purple-500"
                                    disabled={isMyTurn || !gameStarted}
                                />
                                <button
                                    type="submit"
                                    disabled={isMyTurn || !gameStarted}
                                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-4 py-2 rounded"
                                >
                                    Enviar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default App
