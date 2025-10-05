import { createContext, useContext, useState, useRef } from 'react'
import { DEFAULT_MAX_ROUNDS, DEFAULT_TIME } from '../utils/constants'

const GameContext = createContext()

export const useGameContext = () => {
    const context = useContext(GameContext)
    if (!context) {
        throw new Error('useGameContext must be used within GameProvider')
    }
    return context
}

export const GameProvider = ({ children }) => {
    // Game state
    const [username, setUsername] = useState('')
    const [roomId, setRoomId] = useState('')
    const [joined, setJoined] = useState(false)
    const [players, setPlayers] = useState([])
    const [currentDrawer, setCurrentDrawer] = useState(null)

    const [gameStarted, setGameStarted] = useState(false)
    const [currentWord, setCurrentWord] = useState(null)
    const [wordHint, setWordHint] = useState('')
    const [currentRound, setCurrentRound] = useState(0)
    const [maxRounds, setMaxRounds] = useState(DEFAULT_MAX_ROUNDS)
    const [timeLeft, setTimeLeft] = useState(DEFAULT_TIME)
    const [gameOver, setGameOver] = useState(false)
    const [winner, setWinner] = useState(null)

    const [showCloseGuess, setShowCloseGuess] = useState(false)
    const [isMuted, setIsMuted] = useState(false)

    // Canvas state
    const [isDrawing, setIsDrawing] = useState(false)
    const [color, setColor] = useState('#000000')
    const [lineWidth, setLineWidth] = useState(2)
    const canvasRef = useRef(null)
    const ctxRef = useRef(null)

    // Chat state
    const [messages, setMessages] = useState([])
    const [chatMessage, setChatMessage] = useState('')
    const messagesEndRef = useRef(null)

    const value = {
        // Game
        username,
        setUsername,
        roomId,
        setRoomId,
        joined,
        setJoined,
        players,
        setPlayers,
        currentDrawer,
        setCurrentDrawer,
        gameStarted,
        setGameStarted,
        currentWord,
        setCurrentWord,
        wordHint,
        setWordHint,
        currentRound,
        setCurrentRound,
        maxRounds,
        setMaxRounds,
        timeLeft,
        setTimeLeft,
        gameOver,
        setGameOver,
        winner,
        setWinner,
        showCloseGuess,
        setShowCloseGuess,
        isMuted,
        setIsMuted,
        // Canvas
        isDrawing,
        setIsDrawing,
        color,
        setColor,
        lineWidth,
        setLineWidth,
        canvasRef,
        ctxRef,
        // Chat
        messages,
        setMessages,
        chatMessage,
        setChatMessage,
        messagesEndRef
    }

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
