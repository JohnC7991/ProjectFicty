"""
models.py - Capa de Modelos (MVC)
Define las estructuras de datos de la aplicación de yoga.
No utiliza base de datos; los datos se almacenan en memoria.
"""


class Ejercicio:
    """
    Modelo que representa un ejercicio de estiramiento o postura de yoga.
    Atributos:
        id (int): Identificador único del ejercicio.
        nombre (str): Nombre de la postura.
        descripcion (str): Descripción detallada del ejercicio.
        duracion (int): Duración en segundos recomendada.
        beneficios (list): Lista de beneficios del ejercicio.
        nivel (str): Nivel de dificultad (principiante, intermedio, avanzado).
        pose_key (str): Clave para el motor de animación Canvas.
    """

    def __init__(self, id, nombre, descripcion, duracion, beneficios, nivel="principiante", pose_key=""):
        self.id = id
        self.nombre = nombre
        self.descripcion = descripcion
        self.duracion = duracion
        self.beneficios = beneficios
        self.nivel = nivel
        self.pose_key = pose_key

    def to_dict(self):
        """Convierte el objeto a diccionario serializable para JSON."""
        return {
            "id": self.id,
            "nombre": self.nombre,
            "descripcion": self.descripcion,
            "duracion": self.duracion,
            "beneficios": self.beneficios,
            "nivel": self.nivel,
            "pose_key": self.pose_key
        }


class Servicio:
    """
    Modelo que representa un servicio de yoga ofrecido.
    Atributos:
        id (int): Identificador único del servicio.
        nombre (str): Nombre del servicio.
        descripcion (str): Descripción del servicio.
        precio (str): Precio o rango de precios.
        icono (str): Emoji o código de icono representativo.
        duracion_sesion (str): Duración típica de una sesión.
        modalidad (str): Online, presencial o híbrido.
    """

    def __init__(self, id, nombre, descripcion, precio, icono, duracion_sesion, modalidad):
        self.id = id
        self.nombre = nombre
        self.descripcion = descripcion
        self.precio = precio
        self.icono = icono
        self.duracion_sesion = duracion_sesion
        self.modalidad = modalidad

    def to_dict(self):
        """Convierte el objeto a diccionario serializable para JSON."""
        return {
            "id": self.id,
            "nombre": self.nombre,
            "descripcion": self.descripcion,
            "precio": self.precio,
            "icono": self.icono,
            "duracion_sesion": self.duracion_sesion,
            "modalidad": self.modalidad
        }


class Rutina:
    """
    Modelo que representa una rutina completa de yoga.
    Agrupa ejercicios en una secuencia ordenada.
    Atributos:
        id (int): Identificador único de la rutina.
        nombre (str): Nombre de la rutina.
        nivel (str): Nivel de dificultad general.
        ejercicios (list): Lista de objetos Ejercicio.
        descripcion (str): Descripción general de la rutina.
    """

    def __init__(self, id, nombre, nivel, ejercicios, descripcion=""):
        self.id = id
        self.nombre = nombre
        self.nivel = nivel
        self.ejercicios = ejercicios
        self.descripcion = descripcion

    def duracion_total(self):
        """Calcula la duración total de la rutina sumando cada ejercicio."""
        return sum(e.duracion for e in self.ejercicios)

    def to_dict(self):
        """Convierte la rutina y sus ejercicios a diccionario serializable para JSON."""
        return {
            "id": self.id,
            "nombre": self.nombre,
            "nivel": self.nivel,
            "descripcion": self.descripcion,
            "duracion_total": self.duracion_total(),
            "ejercicios": [e.to_dict() for e in self.ejercicios]
        }


# ---------------------------------------------------------------------------
# DATOS EN MEMORIA — usados por los controladores como fuente de verdad
# ---------------------------------------------------------------------------

EJERCICIOS_DATA = [
    Ejercicio(
        id=1,
        nombre="Mountain Pose",
        descripcion="Párate erguido con los pies juntos, brazos a los lados y la mirada al frente. "
                    "Es la postura base del yoga de pie, ideal para centrar la mente y el cuerpo.",
        duracion=30,
        beneficios=["Mejora la postura", "Fortalece las piernas", "Aumenta la concentración"],
        pose_key="mountain"
    ),
    Ejercicio(
        id=2,
        nombre="Forward Fold",
        descripcion="Desde Mountain Pose, exhala e inclínate hacia adelante desde las caderas, "
                    "dejando caer el torso sobre las piernas. Dobla las rodillas si es necesario.",
        duracion=45,
        beneficios=["Estira la columna", "Alivia tensión en la nuca", "Mejora la circulación"],
        pose_key="forward_fold"
    ),
    Ejercicio(
        id=3,
        nombre="Cat-Cow",
        descripcion="A cuatro patas, alterna entre arquear la espalda hacia el techo (Cat) "
                    "y hundirla hacia el suelo (Cow) sincronizando con la respiración.",
        duracion=60,
        beneficios=["Moviliza la columna", "Alivia dolor lumbar", "Mejora la respiración"],
        pose_key="cat_cow"
    ),
    Ejercicio(
        id=4,
        nombre="Child's Pose",
        descripcion="Arrodíllate, siéntate sobre los talones y estira los brazos al frente "
                    "mientras bajas el torso hacia el suelo. Es una postura de descanso y restauración.",
        duracion=60,
        beneficios=["Relaja la espalda baja", "Estira caderas y muslos", "Calma el sistema nervioso"],
        pose_key="childs_pose"
    ),
    Ejercicio(
        id=5,
        nombre="Seated Twist",
        descripcion="Siéntate con las piernas extendidas, dobla una rodilla y cruza el pie "
                    "sobre la otra pierna. Gira el torso hacia el lado de la rodilla doblada.",
        duracion=45,
        beneficios=["Desintoxica órganos internos", "Mejora la digestión", "Estira la columna"],
        pose_key="seated_twist"
    ),
    Ejercicio(
        id=6,
        nombre="Warrior I",
        descripcion="Da un gran paso hacia adelante con el pie izquierdo, dobla esa rodilla "
                    "a 90° y estira los brazos hacia arriba. Mantén las caderas al frente.",
        duracion=45,
        beneficios=["Fortalece piernas y glúteos", "Abre el pecho", "Mejora el equilibrio"],
        pose_key="warrior_i"
    ),
    Ejercicio(
        id=7,
        nombre="Tree Pose",
        descripcion="Párate sobre una pierna y coloca el pie de la otra pierna sobre el muslo "
                    "o la pantorrilla. Une las palmas frente al pecho o estira los brazos.",
        duracion=30,
        beneficios=["Mejora el equilibrio", "Fortalece el core", "Aumenta la concentración"],
        pose_key="tree_pose"
    ),
    Ejercicio(
        id=8,
        nombre="Downward Dog",
        descripcion="Desde cuatro patas, levanta las caderas hacia el techo formando una V "
                    "invertida. Presiona los talones hacia el suelo y alarga la columna.",
        duracion=45,
        beneficios=["Estira isquiotibiales", "Fortalece brazos y hombros", "Energiza el cuerpo"],
        pose_key="downward_dog"
    ),
]

SERVICIOS_DATA = [
    Servicio(
        id=1,
        nombre="Clases Online en Vivo",
        descripcion="Sesiones de yoga en tiempo real con instructores certificados. "
                    "Interactúa, recibe correcciones y practica desde casa.",
        precio="$15/clase",
        icono="🧘",
        duracion_sesion="60 min",
        modalidad="online"
    ),
    Servicio(
        id=2,
        nombre="Meditación Guiada",
        descripcion="Sesiones de mindfulness y meditación para reducir el estrés, "
                    "mejorar el sueño y cultivar la paz interior.",
        precio="$10/sesión",
        icono="🌸",
        duracion_sesion="30 min",
        modalidad="online"
    ),
    Servicio(
        id=3,
        nombre="Yoga para Principiantes",
        descripcion="Programa de 4 semanas diseñado especialmente para quienes comienzan "
                    "su viaje en el yoga. Posturas básicas y fundamentos de respiración.",
        precio="$49/mes",
        icono="🌱",
        duracion_sesion="45 min",
        modalidad="online"
    ),
    Servicio(
        id=4,
        nombre="Retiro de Fin de Semana",
        descripcion="Retiro presencial de 2 días con yoga, meditación, alimentación saludable "
                    "y conexión con la naturaleza en un entorno tranquilo.",
        precio="$180/retiro",
        icono="🏔️",
        duracion_sesion="2 días",
        modalidad="presencial"
    ),
    Servicio(
        id=5,
        nombre="Yoga Restaurativo",
        descripcion="Práctica suave con posturas sostenidas y props. Ideal para la recuperación, "
                    "el descanso profundo y el alivio del estrés crónico.",
        precio="$12/clase",
        icono="🌙",
        duracion_sesion="75 min",
        modalidad="híbrido"
    ),
    Servicio(
        id=6,
        nombre="Breathwork y Pranayama",
        descripcion="Técnicas de respiración consciente para aumentar la energía, "
                    "reducir la ansiedad y conectar mente-cuerpo-espíritu.",
        precio="$8/sesión",
        icono="🌬️",
        duracion_sesion="20 min",
        modalidad="online"
    ),
]

# Rutina principal para principiantes
RUTINA_PRINCIPIANTES = Rutina(
    id=1,
    nombre="Rutina Matutina para Principiantes",
    nivel="principiante",
    ejercicios=EJERCICIOS_DATA,
    descripcion="Una rutina suave de 8 posturas para comenzar el día con energía y claridad mental."
)
