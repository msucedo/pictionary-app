/**
 * Get canvas coordinates from mouse or touch event
 */
export const getCanvasCoordinates = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    let clientX, clientY
    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
    } else {
        clientX = e.clientX
        clientY = e.clientY
    }

    const x = (clientX - rect.left) * scaleX
    const y = (clientY - rect.top) * scaleY

    return { x, y }
}

/**
 * Sort players by score (descending)
 */
export const sortPlayersByScore = (players) => {
    return [...players].sort((a, b) => b.score - a.score)
}
