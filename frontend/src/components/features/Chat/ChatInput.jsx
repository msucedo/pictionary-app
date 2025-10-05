import { useChatContext } from '../../../context/ChatContext'
import { useGameContext } from '../../../context/GameContext'
import { useGame } from '../../../hooks/useGame'
import { useChat } from '../../../hooks/useChat'

export const ChatInput = () => {
    const { chatMessage, setChatMessage } = useChatContext()
    const { gameStarted } = useGameContext()
    const { isMyTurn } = useGame()
    const { sendMessage } = useChat()

    return (
        <form onSubmit={sendMessage} className="p-4 border-t">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder={isMyTurn ? "No puedes enviar mensajes mientras dibujas" : "Escribe tu respuesta..."}
                    className="flex-1 px-3 py-2 border rounded focus:outline-none focus:border-purple-500"
                    disabled={isMyTurn || !gameStarted}
                />
                <button
                    type="submit"
                    disabled={isMyTurn || !gameStarted}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-4 py-2 rounded"
                >
                    Enviar
                </button>
            </div>
        </form>
    )
}
