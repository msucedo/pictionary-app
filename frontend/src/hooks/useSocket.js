import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { socket } from '../utils/config/socket'
import { soundManager } from '../utils/sounds'
import { useGameContext } from '../context/GameContext'
import { useChatContext } from '../context/ChatContext'
import { useCanvasContext } from '../context/CanvasContext'
import { TIMER_CONFIG, CONFETTI_CONFIG } from '../utils/constants'

export const useSocket = () => {
    const {
        setPlayers,
        setCurrentDrawer,
        setCurrentRound,
        setMaxRounds,
        setGameStarted,
        setCurrentWord,
        setWordHint,
        setTimeLeft,
        setGameOver,
        setWinner,
        setShowCloseGuess
    } = useGameContext()

    const { setMessages } = useChatContext()
    const { ctxRef, canvasRef } = useCanvasContext()

    useEffect(() => {
        // Room updates
        socket.on('room-update', ({ players: updatedPlayers, currentDrawer: drawer, round, maxRounds: max }) => {
            setPlayers(updatedPlayers)
            setCurrentDrawer(drawer)
            if (round) setCurrentRound(round)
            if (max) setMaxRounds(max)
        })

        // Round start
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

        // Word events
        socket.on('your-word', (word) => {
            setCurrentWord(word)
            setWordHint('')
        })

        socket.on('word-hint', (hint) => {
            setCurrentWord(null)
            setWordHint(hint)
        })

        // Timer
        socket.on('timer-update', (time) => {
            setTimeLeft(time)

            if (time === TIMER_CONFIG.TICK_TOCK_THRESHOLD) {
                soundManager.startTickTock()
            } else if (time === 0) {
                soundManager.stopTickTock()
            }
        })

        // Correct guess
        socket.on('correct-guess', ({ username, avatar, word, points }) => {
            setMessages(prev => [...prev, {
                system: true,
                message: `🎉 ${avatar} ${username} adivinó la palabra "${word}" y ganó ${points} puntos!`,
                timestamp: new Date().toISOString()
            }])

            soundManager.playDing()

            confetti({
                particleCount: CONFETTI_CONFIG.CORRECT_GUESS.particleCount,
                spread: CONFETTI_CONFIG.CORRECT_GUESS.spread,
                origin: CONFETTI_CONFIG.CORRECT_GUESS.origin
            })
        })

        // Time up
        socket.on('time-up', ({ word }) => {
            soundManager.stopTickTock()
            soundManager.playTransition()

            setMessages(prev => [...prev, {
                system: true,
                message: `⏰ Se acabó el tiempo. La palabra era: "${word}"`,
                timestamp: new Date().toISOString()
            }])
        })

        // Game over
        socket.on('game-over', ({ winner: gameWinner, players: finalPlayers }) => {
            setGameOver(true)
            setWinner(gameWinner)
            setPlayers(finalPlayers)
            setGameStarted(false)

            soundManager.stopTickTock()

            if (gameWinner) {
                soundManager.playFanfare()
            }

            // Confetti celebration
            const duration = CONFETTI_CONFIG.GAME_OVER.duration
            const end = Date.now() + duration

            const frame = () => {
                confetti({
                    particleCount: CONFETTI_CONFIG.GAME_OVER.particleCount,
                    angle: 60,
                    spread: CONFETTI_CONFIG.GAME_OVER.spread,
                    origin: { x: 0 }
                })
                confetti({
                    particleCount: CONFETTI_CONFIG.GAME_OVER.particleCount,
                    angle: 120,
                    spread: CONFETTI_CONFIG.GAME_OVER.spread,
                    origin: { x: 1 }
                })

                if (Date.now() < end) {
                    requestAnimationFrame(frame)
                }
            }
            frame()
        })

        // Drawing events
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

        // Chat
        socket.on('chat-message', (data) => {
            setMessages(prev => [...prev, data])
        })

        socket.on('error-message', (message) => {
            alert(message)
        })

        // Close guess
        socket.on('close-guess', () => {
            soundManager.playWhoosh()
            setShowCloseGuess(true)
            setTimeout(() => {
                setShowCloseGuess(false)
            }, TIMER_CONFIG.CLOSE_GUESS_DURATION)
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

    return socket
}
