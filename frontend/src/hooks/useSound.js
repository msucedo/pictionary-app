import { soundManager } from '../utils/sounds'
import { useGameContext } from '../context/GameContext'

export const useSound = () => {
    const { setIsMuted } = useGameContext()

    const toggleMute = () => {
        const newMutedState = soundManager.toggleMute()
        setIsMuted(newMutedState)
    }

    return {
        toggleMute
    }
}
