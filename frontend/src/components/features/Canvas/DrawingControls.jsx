import { useCanvasContext } from '../../../context/CanvasContext'
import { useGameContext } from '../../../context/GameContext'
import { useGame } from '../../../hooks/useGame'
import { useCanvas } from '../../../hooks/useCanvas'
import { COLORS } from '../../../utils/constants'

export const DrawingControls = () => {
    const { color, setColor, lineWidth, setLineWidth } = useCanvasContext()
    const { gameStarted } = useGameContext()
    const { isMyTurn } = useGame()
    const { clearCanvas } = useCanvas()

    if (!isMyTurn || !gameStarted) return null

    return (
        <div className="mb-4 space-y-3">
            <div className="flex gap-2 items-center flex-wrap">
                <span className="font-semibold">Colores:</span>
                {COLORS.map((c) => (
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
    )
}
