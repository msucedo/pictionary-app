// Lista de palabras para el juego
export const WORDS = [
    // ANIMALES
    'gato', 'perro', 'elefante', 'jirafa', 'león', 'tigre', 'mono', 'conejo',
    'pez', 'pájaro', 'caballo', 'vaca', 'cerdo', 'oveja', 'ratón', 'serpiente',
    'oso', 'lobo', 'zorro', 'cebra', 'hipopótamo', 'rinoceronte', 'cocodrilo',
    'canguro', 'koala', 'panda', 'pingüino', 'delfín', 'ballena', 'tiburón',
    'pulpo', 'medusa', 'cangrejo', 'mariposa', 'abeja', 'hormiga', 'araña',
    'tortuga', 'rana', 'pato', 'gallina', 'búho', 'águila', 'loro',

    // OBJETOS
    'casa', 'coche', 'avión', 'barco', 'bicicleta', 'silla', 'mesa', 'lámpara',
    'teléfono', 'computadora', 'reloj', 'libro', 'lápiz', 'tijeras', 'guitarra',
    'piano', 'tambor', 'trompeta', 'violín', 'micrófono', 'cámara', 'televisión',
    'radio', 'espejo', 'ventana', 'puerta', 'llave', 'candado', 'maleta',
    'mochila', 'bolso', 'cartera', 'cepillo', 'peine', 'toalla', 'jabón',
    'cama', 'almohada', 'manta', 'sofá', 'escritorio', 'estante', 'cuadro',

    // COMIDA
    'pizza', 'hamburguesa', 'helado', 'pastel', 'manzana', 'plátano', 'uva',
    'naranja', 'pan', 'queso', 'huevo', 'agua', 'leche', 'café', 'té',
    'chocolate', 'galleta', 'caramelo', 'fresa', 'sandía', 'piña', 'mango',
    'pera', 'cereza', 'limón', 'tomate', 'zanahoria', 'lechuga', 'papa',
    'arroz', 'pasta', 'sopa', 'ensalada', 'pollo', 'pescado', 'carne',
    'taco', 'burrito', 'sushi', 'donut', 'palomitas', 'hot dog',

    // ACCIONES
    'correr', 'saltar', 'nadar', 'bailar', 'cantar', 'dormir', 'comer',
    'beber', 'leer', 'escribir', 'dibujar', 'pintar', 'pensar', 'soñar',
    'reír', 'llorar', 'gritar', 'susurrar', 'caminar', 'volar', 'trepar',
    'gatear', 'empujar', 'jalar', 'lanzar', 'atrapar', 'patear', 'golpear',
    'aplaudir', 'saludar', 'abrazar', 'besar', 'cocinar', 'limpiar', 'barrer',

    // DEPORTES
    'fútbol', 'basquetbol', 'tenis', 'béisbol', 'voleibol', 'golf', 'boxeo',
    'natación', 'atletismo', 'ciclismo', 'esquí', 'surf', 'patinaje', 'yoga',
    'karate', 'judo', 'escalada', 'buceo', 'remo', 'equitación', 'gimnasia',
    'hockey', 'rugby', 'cricket', 'boliche', 'billar', 'dardos', 'esgrima',

    // PROFESIONES
    'médico', 'enfermero', 'maestro', 'profesor', 'ingeniero', 'arquitecto',
    'abogado', 'juez', 'policía', 'bombero', 'soldado', 'piloto', 'marinero',
    'chef', 'cocinero', 'mesero', 'panadero', 'carnicero', 'pescador', 'granjero',
    'carpintero', 'plomero', 'electricista', 'mecánico', 'pintor', 'fotógrafo',
    'músico', 'cantante', 'actor', 'bailarín', 'escritor', 'periodista', 'científico',
    'dentista', 'veterinario', 'peluquero', 'barbero', 'diseñador', 'programador',

    // LUGARES
    'escuela', 'hospital', 'iglesia', 'museo', 'parque', 'playa', 'montaña',
    'bosque', 'desierto', 'ciudad', 'pueblo', 'aldea', 'granja', 'jardín',
    'biblioteca', 'restaurante', 'café', 'cine', 'teatro', 'estadio', 'gimnasio',
    'piscina', 'aeropuerto', 'estación', 'puerto', 'puente', 'túnel', 'carretera',
    'supermercado', 'tienda', 'mercado', 'farmacia', 'panadería', 'hotel', 'castillo',
    'torre', 'pirámide', 'templo', 'catedral', 'palacio', 'fortaleza',

    // EMOCIONES
    'feliz', 'triste', 'enojado', 'asustado', 'sorprendido', 'emocionado',
    'aburrido', 'cansado', 'nervioso', 'tranquilo', 'orgulloso', 'avergonzado',
    'celoso', 'confundido', 'preocupado', 'aliviado', 'frustrado', 'satisfecho',
    'nostálgico', 'ansioso', 'relajado', 'agradecido', 'decepcionado', 'optimista'
]

// Obtener una palabra aleatoria
export const getRandomWord = () => {
    const randomIndex = Math.floor(Math.random() * WORDS.length)
    return WORDS[randomIndex]
}
