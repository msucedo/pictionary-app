import { useGameContext } from '../../../context/GameContext'
import { useGame } from '../../../hooks/useGame'
import { useSound } from '../../../hooks/useSound'
import { MIN_PLAYERS } from '../../../utils/constants'

export const Header = () => {
    const {
        roomId,
        gameStarted,
        currentRound,
        maxRounds,
        timeLeft,
        players,
        isMuted
    } = useGameContext()

    const { startGame } = useGame()
    const { toggleMute } = useSound()

    return (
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
                    {!gameStarted && players.length >= MIN_PLAYERS && (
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
    )
}
