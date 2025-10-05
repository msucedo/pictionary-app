import { createContext, useContext } from 'react'
import { socket } from '../utils/config/socket'

const SocketContext = createContext()

export const useSocketContext = () => {
    const context = useContext(SocketContext)
    if (!context) {
        throw new Error('useSocketContext must be used within SocketProvider')
    }
    return context
}

export const SocketProvider = ({ children }) => {
    const value = {
        socket
    }

    return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}
