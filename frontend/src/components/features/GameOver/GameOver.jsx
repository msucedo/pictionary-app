import { useGameContext } from '../../../context/GameContext'
import { sortPlayersByScore } from '../../../utils/helpers'

export const GameOver = () => {
    const { winner, players } = useGameContext()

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
                        {sortPlayersByScore(players).map((player, index) => (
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
