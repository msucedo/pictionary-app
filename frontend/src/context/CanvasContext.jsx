import { createContext, useContext, useState, useRef } from 'react'

const CanvasContext = createContext()

export const useCanvasContext = () => {
    const context = useContext(CanvasContext)
    if (!context) {
        throw new Error('useCanvasContext must be used within CanvasProvider')
    }
    return context
}

export const CanvasProvider = ({ children }) => {
    const [isDrawing, setIsDrawing] = useState(false)
    const [color, setColor] = useState('#000000')
    const [lineWidth, setLineWidth] = useState(2)

    const canvasRef = useRef(null)
    const ctxRef = useRef(null)

    const value = {
        isDrawing,
        setIsDrawing,
        color,
        setColor,
        lineWidth,
        setLineWidth,
        canvasRef,
        ctxRef
    }

    return <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
}
