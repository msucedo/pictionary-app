export const ChatMessage = ({ msg }) => {
    if (msg.system) {
        return (
            <div
                className={`bg-yellow-100 p-2 rounded text-center font-semibold text-sm ${
                    msg.message?.includes('adivinó la palabra') ? 'correct-guess-animation' : ''
                }`}
            >
                {msg.message}
            </div>
        )
    }

    return (
        <div className="bg-gray-100 p-2 rounded">
            <div className="flex items-start gap-2">
                <span className="text-xl">{msg.avatar || '👤'}</span>
                <div className="flex-1">
                    <div className="font-semibold text-sm text-purple-600">
                        {msg.username}
                    </div>
                    <div className="text-sm">{msg.message}</div>
                </div>
            </div>
        </div>
    )
}
