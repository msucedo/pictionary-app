// Lista de palabras para el juego
export const WORDS = [
    // Animales
    'gato', 'perro', 'elefante', 'jirafa', 'león', 'tigre', 'mono', 'conejo',
    'pez', 'pájaro', 'caballo', 'vaca', 'cerdo', 'oveja', 'ratón', 'serpiente',
    
    // Objetos
    'casa', 'coche', 'avión', 'barco', 'bicicleta', 'silla', 'mesa', 'lámpara',
    'teléfono', 'computadora', 'reloj', 'libro', 'lápiz', 'tijeras', 'guitarra',
    
    // Naturaleza
    'árbol', 'flor', 'sol', 'luna', 'estrella', 'nube', 'montaña', 'río',
    'océano', 'playa', 'volcán', 'isla',
    
    // Comida
    'pizza', 'hamburguesa', 'helado', 'pastel', 'manzana', 'plátano', 'uva',
    'naranja', 'pan', 'queso', 'huevo', 'agua',
    
    // Otros
    'pelota', 'paraguas', 'zapato', 'sombrero', 'gafas', 'corona', 'corazón',
    'estrella', 'cohete', 'robot', 'dinosaurio', 'castillo'
]

// Obtener una palabra aleatoria
export const getRandomWord = () => {
    const randomIndex = Math.floor(Math.random() * WORDS.length)
    return WORDS[randomIndex]
}
