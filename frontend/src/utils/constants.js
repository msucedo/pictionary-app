export const COLORS = [
    '#000000',
    '#FF0000',
    '#00FF00',
    '#0000FF',
    '#FFFF00',
    '#FF00FF',
    '#00FFFF',
    '#FFFFFF'
]

export const CANVAS_CONFIG = {
    WIDTH: 800,
    HEIGHT: 600,
    LINE_CAP: 'round',
    LINE_JOIN: 'round'
}

export const TIMER_CONFIG = {
    TICK_TOCK_THRESHOLD: 10,
    CLOSE_GUESS_DURATION: 2000
}

export const CONFETTI_CONFIG = {
    CORRECT_GUESS: {
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
    },
    GAME_OVER: {
        duration: 3000,
        particleCount: 2,
        spread: 55
    }
}

export const MIN_PLAYERS = 2
export const DEFAULT_MAX_ROUNDS = 3
export const DEFAULT_TIME = 60
