import { useEffect } from 'react'
import { useChatContext } from '../../../context/ChatContext'
import { useGameContext } from '../../../context/GameContext'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'

export const Chat = () => {
    const { messages, messagesEndRef } = useChatContext()
    const { showCloseGuess } = useGameContext()

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    return (
        <div className="bg-white rounded-lg shadow flex flex-col h-[700px] relative">
            {/* Close guess notification */}
            {showCloseGuess && (
                <div className="absolute top-16 left-0 right-0 z-50 flex justify-center px-4">
                    <div className="bg-yellow-400 text-yellow-900 font-bold px-6 py-3 rounded-lg shadow-lg close-guess-animation text-center">
                        🔥 ¡Estás cerca!
                    </div>
                </div>
            )}

            <div className="p-4 border-b">
                <h2 className="text-xl font-bold">💬 Chat</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {messages.map((msg, index) => (
                    <ChatMessage key={index} msg={msg} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            <ChatInput />
        </div>
    )
}
