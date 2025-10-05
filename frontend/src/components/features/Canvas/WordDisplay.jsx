import { useGameContext } from '../../../context/GameContext'
import { useGame } from '../../../hooks/useGame'

export const WordDisplay = () => {
    const { gameStarted, currentWord, wordHint } = useGameContext()
    const { isMyTurn } = useGame()

    if (!gameStarted) return null

    return (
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
    )
}
