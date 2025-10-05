import { Header } from '../Header/Header'
import { PlayersList } from '../PlayersList/PlayersList'
import { Canvas } from '../Canvas/Canvas'
import { Chat } from '../Chat/Chat'

export const GameLayout = () => {
    return (
        <div className="min-h-screen bg-gray-100">
            <Header />
            <div className="container mx-auto p-4">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                    <PlayersList />
                    <Canvas />
                    <Chat />
                </div>
            </div>
        </div>
    )
}
