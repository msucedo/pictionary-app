import { WordDisplay } from './WordDisplay'
import { DrawingControls } from './DrawingControls'
import { CanvasBoard } from './CanvasBoard'

export const Canvas = () => {
    return (
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-4">
            <WordDisplay />
            <DrawingControls />
            <CanvasBoard />
        </div>
    )
}
