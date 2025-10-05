import { createContext, useContext, useState } from 'react'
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

    const value = {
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
        setIsMuted
    }

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
