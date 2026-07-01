"""URLs raíz del micrositio ASG Fibra Educa."""

from django.conf import settings
from django.http import HttpResponse
from django.urls import include, path


def robots_txt(request):
    """Mientras SITE_NOINDEX (versión de prueba): bloquea toda la indexación.
    Al hacerlo público (SITE_NOINDEX=False) permite el rastreo."""
    disallow = "/" if getattr(settings, "SITE_NOINDEX", True) else ""
    body = "User-agent: *\nDisallow: {}\n".format(disallow)
    return HttpResponse(body, content_type="text/plain")


urlpatterns = [
    path("robots.txt", robots_txt),
    path("", include("frontend.urls")),
]
