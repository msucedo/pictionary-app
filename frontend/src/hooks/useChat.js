import { useEffect } from 'react'
import { socket } from '../utils/config/socket'
import { useChatContext } from '../context/ChatContext'

export const useChat = () => {
    const { chatMessage, setChatMessage, messagesEndRef, setMessages } = useChatContext()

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
