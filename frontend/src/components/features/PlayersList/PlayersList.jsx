import { socket } from '../../../utils/config/socket'
import { useGameContext } from '../../../context/GameContext'
import { sortPlayersByScore } from '../../../utils/helpers'
import { MIN_PLAYERS } from '../../../utils/constants'

export const PlayersList = () => {
    const { players, currentDrawer, gameStarted } = useGameContext()

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="text-xl font-bold mb-4">Jugadores ({players.length})</h2>
            {players.length < MIN_PLAYERS && !gameStarted && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 rounded mb-4 text-sm">
                    Se necesitan al menos {MIN_PLAYERS} jugadores
                </div>
            )}
            <ul className="space-y-2">
                {sortPlayersByScore(players).map((player) => (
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
    )
}
