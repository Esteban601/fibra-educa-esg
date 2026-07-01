"""Vistas del micrositio ASG Fibra Educa.

Scaffolding: la home es un smoke test del kit de diseño portado. Las otras 5
páginas se registran como placeholders ("en construcción") para que la
navegación funcione; su contenido real llega en briefs por página.
"""

from django.shortcuts import render

META_DEFAULT = {
    "title_meta": "Fibra Educa — Sostenibilidad ASG",
    "description": (
        "La primera y única Fibra en México enfocada en infraestructura "
        "educativa."
    ),
}


def home(request):
    """HOME inmersivo — landing de entrada del micrositio."""
    context = {**META_DEFAULT, "title": "Inicio"}
    return render(request, "frontend/es/home.html", context)


def modelo_sostenible(request):
    """Modelo Sostenible — overview ASG."""
    context = {
        **META_DEFAULT,
        "title": "Modelo Sostenible",
        "title_meta": "Modelo Sostenible — Fibra Educa",
    }
    return render(request, "frontend/es/modelo-sostenible.html", context)


def _placeholder(request, titulo):
    context = {
        **META_DEFAULT,
        "title": titulo,
        "title_meta": f"{titulo} — Fibra Educa",
        "page_title": titulo,
    }
    return render(request, "frontend/es/placeholder.html", context)


def medio_ambiente(request):
    context = {
        **META_DEFAULT,
        "title": "Medio Ambiente",
        "title_meta": "Medio Ambiente — Fibra Educa",
    }
    return render(request, "frontend/es/medio-ambiente.html", context)


def responsabilidad_social(request):
    context = {
        **META_DEFAULT,
        "title": "Responsabilidad Social",
        "title_meta": "Responsabilidad Social — Fibra Educa",
    }
    return render(request, "frontend/es/responsabilidad-social.html", context)


def comunidad(request):
    context = {
        **META_DEFAULT,
        "title": "Comunidad",
        "title_meta": "Vinculación con la Comunidad — Fibra Educa",
    }
    return render(request, "frontend/es/comunidad.html", context)


def gobernanza(request):
    context = {
        **META_DEFAULT,
        "title": "Gobernanza",
        "title_meta": "Gobierno Corporativo — Fibra Educa",
    }
    return render(request, "frontend/es/gobernanza.html", context)


def descargables(request):
    context = {
        **META_DEFAULT,
        "title": "Descargables",
        "title_meta": "Contenido Descargable — Fibra Educa",
    }
    return render(request, "frontend/es/descargables.html", context)
