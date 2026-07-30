"""
services_controller.py - Controlador de Servicios (MVC)
Maneja las rutas relacionadas con los servicios de yoga ofrecidos.
Utiliza Flask Blueprint para separar responsabilidades.
"""

from flask import Blueprint, jsonify, request
from models import SERVICIOS_DATA

# Creamos el Blueprint para las rutas de servicios
services_bp = Blueprint("services", __name__, url_prefix="/api/services")


@services_bp.route("", methods=["GET"])
def get_services():
    """
    Endpoint GET /api/services
    Retorna la lista completa de servicios de yoga disponibles.
    Opcionalmente filtra por modalidad usando el query param ?modalidad=online|presencial|híbrido
    """
    try:
        # Leemos el parámetro opcional de filtro por modalidad
        modalidad = request.args.get("modalidad", None)

        if modalidad:
            # Filtramos los servicios según la modalidad solicitada
            servicios_filtrados = [
                s for s in SERVICIOS_DATA
                if s.modalidad.lower() == modalidad.lower()
            ]
        else:
            # Sin filtro: retornamos todos los servicios
            servicios_filtrados = SERVICIOS_DATA

        # Serializamos la lista de servicios a JSON
        servicios_dict = [s.to_dict() for s in servicios_filtrados]

        return jsonify({
            "success": True,
            "count": len(servicios_dict),
            "data": servicios_dict
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@services_bp.route("/<int:service_id>", methods=["GET"])
def get_service(service_id):
    """
    Endpoint GET /api/services/<id>
    Retorna un servicio específico por su ID.
    Retorna 404 si el servicio no existe.
    """
    # Buscamos el servicio por ID en la lista en memoria
    servicio = next((s for s in SERVICIOS_DATA if s.id == service_id), None)

    if servicio is None:
        return jsonify({
            "success": False,
            "error": f"Servicio con id {service_id} no encontrado"
        }), 404

    return jsonify({
        "success": True,
        "data": servicio.to_dict()
    }), 200


@services_bp.route("/modalidades", methods=["GET"])
def get_modalidades():
    """
    Endpoint GET /api/services/modalidades
    Retorna las modalidades únicas disponibles entre todos los servicios.
    Útil para poblar filtros en el frontend.
    """
    try:
        # Extraemos las modalidades únicas sin duplicados
        modalidades = list({s.modalidad for s in SERVICIOS_DATA})
        modalidades.sort()

        return jsonify({
            "success": True,
            "data": modalidades
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
