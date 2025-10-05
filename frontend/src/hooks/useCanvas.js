import { useEffect } from 'react'
import { useCanvasContext } from '../context/CanvasContext'
import { useGameContext } from '../context/GameContext'
import { socket } from '../utils/config/socket'
import { getCanvasCoordinates } from '../utils/helpers'
import { CANVAS_CONFIG } from '../utils/constants'

export const useCanvas = () => {
    const { canvasRef, ctxRef, isDrawing, setIsDrawing, color, lineWidth } = useCanvasContext()
    const { currentDrawer, joined } = useGameContext()

    // Initialize canvas
    useEffect(() => {
        if (!canvasRef.current) return

        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        ctx.lineCap = CANVAS_CONFIG.LINE_CAP
        ctx.lineJoin = CANVAS_CONFIG.LINE_JOIN
        ctxRef.current = ctx
    }, [joined])

    const startDrawing = (e) => {
        if (socket.id !== currentDrawer) return

        if (e.type === 'touchstart') {
            e.preventDefault()
        }

        const { x, y } = getCanvasCoordinates(e, canvasRef.current)

        setIsDrawing(true)
        const ctx = ctxRef.current
        ctx.beginPath()
        ctx.moveTo(x, y)

        socket.emit('start-drawing', { x, y })
    }

    const draw = (e) => {
        if (!isDrawing || socket.id !== currentDrawer) return

        if (e.type === 'touchmove') {
            e.preventDefault()
        }

        const { x, y } = getCanvasCoordinates(e, canvasRef.current)

        const ctx = ctxRef.current
        ctx.strokeStyle = color
        ctx.lineWidth = lineWidth
        ctx.lineTo(x, y)
        ctx.stroke()

        socket.emit('drawing', { x, y, color, lineWidth })
    }

    const stopDrawing = () => {
        if (!isDrawing) return
        setIsDrawing(false)
        const ctx = ctxRef.current
        ctx.closePath()
        socket.emit('stop-drawing')
    }

    const clearCanvas = () => {
        if (socket.id !== currentDrawer) return
        const ctx = ctxRef.current
        const canvas = canvasRef.current
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        socket.emit('clear-canvas')
    }

    return {
        startDrawing,
        draw,
        stopDrawing,
        clearCanvas
    }
}
