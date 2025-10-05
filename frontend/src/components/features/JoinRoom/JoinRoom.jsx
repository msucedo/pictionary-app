import { useState } from 'react'
import { useGame } from '../../../hooks/useGame'
import { useGameContext } from '../../../context/GameContext'

export const JoinRoom = () => {
    const [username, setUsername] = useState('')
    const [roomId, setRoomId] = useState('')
    const { joinRoom } = useGame()

    const handleSubmit = (e) => {
        e.preventDefault()
        joinRoom(username, roomId)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
                <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
                    🎨 Pictionary
                </h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tu nombre
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Ingresa tu nombre"
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Código de sala
                        </label>
                        <input
                            type="text"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            placeholder="Ej: sala123"
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors"
                    >
                        Unirse a la sala
                    </button>
                </form>
            </div>
        </div>
    )
}
