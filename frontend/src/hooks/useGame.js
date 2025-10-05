import { socket } from '../utils/config/socket'
import { useGameContext } from '../context/GameContext'

export const useGame = () => {
    const { setJoined, currentDrawer } = useGameContext()

    const joinRoom = (username, roomId) => {
        if (!username.trim() || !roomId.trim()) return
        socket.emit('join-room', { roomId, username })
        setJoined(true)
    }

    const startGame = () => {
        socket.emit('start-game')
    }

    const isMyTurn = socket.id === currentDrawer

    return {
        joinRoom,
        startGame,
        isMyTurn
    }
}
