import { SocketProvider } from './context/SocketContext'
import { GameProvider } from './context/GameContext'
import { useGameContext } from './context/GameContext'
import { useSocket } from './hooks/useSocket'
import { JoinRoom } from './components/features/JoinRoom/JoinRoom'
import { GameOver } from './components/features/GameOver/GameOver'
import { GameLayout } from './components/features/GameLayout/GameLayout'

function GameController() {
    const { joined, gameOver, winner } = useGameContext()

    // Initialize socket listeners
    useSocket()

    // Render screens based on game state
    if (!joined) return <JoinRoom />
    if (gameOver && winner) return <GameOver />
    return <GameLayout />
}

function App() {
    return (
        <SocketProvider>
            <GameProvider>
                <GameController />
            </GameProvider>
        </SocketProvider>
    )
}

export default App
