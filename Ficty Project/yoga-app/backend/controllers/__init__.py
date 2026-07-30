# Paquete de controladores — expone los blueprints de Flask
from .stretching_controller import stretching_bp
from .services_controller import services_bp

__all__ = ["stretching_bp", "services_bp"]
