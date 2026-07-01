"""Context processors del micrositio ASG Fibra Educa."""

from django.conf import settings


def site_flags(request):
    """Expone banderas de sitio a las plantillas.

    site_noindex: mientras el sitio sea versión de prueba, la plantilla base añade
    <meta name="robots" content="noindex, nofollow">. Se controla con SITE_NOINDEX
    (config var); poner SITE_NOINDEX=False para permitir indexación al hacerlo público.
    """
    return {"site_noindex": getattr(settings, "SITE_NOINDEX", True)}
