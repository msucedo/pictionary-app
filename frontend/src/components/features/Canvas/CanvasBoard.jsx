import { useCanvasContext } from '../../../context/CanvasContext'
import { useGameContext } from '../../../context/GameContext'
import { useGame } from '../../../hooks/useGame'
import { useCanvas } from '../../../hooks/useCanvas'
import { CANVAS_CONFIG } from '../../../utils/constants'

export const CanvasBoard = () => {
    const { canvasRef } = useCanvasContext()
    const { gameStarted } = useGameContext()
    const { isMyTurn } = useGame()
    const { startDrawing, draw, stopDrawing } = useCanvas()

    return (
        <div className="relative">
            <canvas
                ref={canvasRef}
                width={CANVAS_CONFIG.WIDTH}
                height={CANVAS_CONFIG.HEIGHT}
                className="border-4 border-gray-300 bg-white cursor-crosshair w-full touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                onTouchCancel={stopDrawing}
            />
            {!isMyTurn && (
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center rounded">
                    <p className="text-white text-2xl font-bold">
                        {gameStarted ? 'Esperando tu turno...' : 'Esperando que inicie el juego...'}
                    </p>
                </div>
            )}
        </div>
    )
}
