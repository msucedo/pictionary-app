import { createContext, useContext, useState, useRef } from 'react'

const ChatContext = createContext()

export const useChatContext = () => {
    const context = useContext(ChatContext)
    if (!context) {
        throw new Error('useChatContext must be used within ChatProvider')
    }
    return context
}

export const ChatProvider = ({ children }) => {
    const [messages, setMessages] = useState([])
    const [chatMessage, setChatMessage] = useState('')
    const messagesEndRef = useRef(null)

    const value = {
        messages,
        setMessages,
        chatMessage,
        setChatMessage,
        messagesEndRef
    }

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
