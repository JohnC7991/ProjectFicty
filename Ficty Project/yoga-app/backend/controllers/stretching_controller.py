"""
stretching_controller.py - Controlador de Estiramientos (MVC)
Maneja las rutas relacionadas con la rutina de ejercicios de yoga.
Utiliza Flask Blueprint para modularizar la aplicación.
"""

from flask import Blueprint, jsonify
from models import EJERCICIOS_DATA, RUTINA_PRINCIPIANTES

# Creamos el Blueprint para las rutas de estiramientos
stretching_bp = Blueprint("stretching", __name__, url_prefix="/api/stretching")


@stretching_bp.route("/routine", methods=["GET"])
def get_routine():
    """
    Endpoint GET /api/stretching/routine
    Retorna la rutina completa de estiramientos para principiantes.
    Incluye metadata de la rutina y la lista de ejercicios serializada.
    """
    try:
        # Serializamos la rutina completa (ejercicios + metadata)
        rutina_dict = RUTINA_PRINCIPIANTES.to_dict()
        return jsonify({
            "success": True,
            "data": rutina_dict
        }), 200
    except Exception as e:
        # En caso de error retornamos un mensaje descriptivo
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@stretching_bp.route("/exercises", methods=["GET"])
def get_exercises():
    """
    Endpoint GET /api/stretching/exercises
    Retorna únicamente la lista de ejercicios sin metadata de rutina.
    Útil para el cliente cuando solo necesita los ejercicios individuales.
    """
    try:
        # Convertimos cada ejercicio a diccionario para serialización JSON
        ejercicios = [e.to_dict() for e in EJERCICIOS_DATA]
        return jsonify({
            "success": True,
            "count": len(ejercicios),
            "data": ejercicios
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@stretching_bp.route("/exercises/<int:exercise_id>", methods=["GET"])
def get_exercise(exercise_id):
    """
    Endpoint GET /api/stretching/exercises/<id>
    Retorna un ejercicio específico por su ID.
    Retorna 404 si el ejercicio no existe.
    """
    # Buscamos el ejercicio por ID en la lista de datos en memoria
    ejercicio = next((e for e in EJERCICIOS_DATA if e.id == exercise_id), None)

    if ejercicio is None:
        return jsonify({
            "success": False,
            "error": f"Ejercicio con id {exercise_id} no encontrado"
        }), 404

    return jsonify({
        "success": True,
        "data": ejercicio.to_dict()
    }), 200
