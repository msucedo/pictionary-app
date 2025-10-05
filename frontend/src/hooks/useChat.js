import { useEffect } from 'react'
import { useSocketContext } from '../context/SocketContext'
import { useGameContext } from '../context/GameContext'

export const useChat = () => {
    const { socket } = useSocketContext()
    const { chatMessage, setChatMessage, messagesEndRef } = useGameContext()

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [])

    const sendMessage = (e) => {
        e.preventDefault()
        if (!chatMessage.trim()) return

        socket.emit('chat-message', chatMessage)
        setChatMessage('')
    }

    return {
        sendMessage
    }
}
