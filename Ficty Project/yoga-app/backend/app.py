"""
app.py - Punto de entrada principal de la aplicación Flask (MVC: Controlador principal)
Configura el servidor, CORS, y registra los blueprints de cada módulo.
"""

from flask import Flask, jsonify
from flask_cors import CORS
from controllers import stretching_bp, services_bp

# ---------------------------------------------------------------------------
# Inicialización de la aplicación Flask
# ---------------------------------------------------------------------------
app = Flask(__name__)

# Habilitamos CORS para permitir peticiones desde el frontend
# (puede restringirse a un dominio específico en producción)
CORS(app, resources={r"/api/*": {"origins": "*"}})


# ---------------------------------------------------------------------------
# Registro de Blueprints — cada controlador maneja su grupo de rutas
# ---------------------------------------------------------------------------
app.register_blueprint(stretching_bp)
app.register_blueprint(services_bp)


# ---------------------------------------------------------------------------
# Ruta raíz — health check y descripción de la API
# ---------------------------------------------------------------------------
@app.route("/", methods=["GET"])
def index():
    """
    Ruta raíz: retorna información general de la API y los endpoints disponibles.
    Útil como health-check para verificar que el servidor está activo.
    """
    return jsonify({
        "app": "ZenFlow Yoga API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "stretching_routine": "GET /api/stretching/routine",
            "exercises_list":     "GET /api/stretching/exercises",
            "exercise_by_id":     "GET /api/stretching/exercises/<id>",
            "services_list":      "GET /api/services",
            "service_by_id":      "GET /api/services/<id>",
            "modalidades":        "GET /api/services/modalidades"
        }
    }), 200


# ---------------------------------------------------------------------------
# Manejadores de error globales
# ---------------------------------------------------------------------------
@app.errorhandler(404)
def not_found(error):
    """Retorna JSON con mensaje de error 404 en lugar de HTML por defecto."""
    return jsonify({"success": False, "error": "Recurso no encontrado"}), 404


@app.errorhandler(500)
def internal_error(error):
    """Retorna JSON con mensaje de error 500 en lugar de HTML por defecto."""
    return jsonify({"success": False, "error": "Error interno del servidor"}), 500


# ---------------------------------------------------------------------------
# Punto de arranque del servidor
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("🧘 ZenFlow Yoga API iniciando...")
    print("   Servidor en: http://localhost:5000")
    print("   CORS habilitado para todos los orígenes")
    # debug=True solo en desarrollo; cambiar a False en producción
    app.run(debug=True, host="0.0.0.0", port=5000)
