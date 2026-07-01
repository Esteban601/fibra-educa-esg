"""Rutas del micrositio ASG Fibra Educa (las 6 páginas)."""

from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="index"),  # HOME inmersivo (landing)
    path("modelo-sostenible", views.modelo_sostenible, name="modelo-sostenible"),  # overview ASG
    path("medio-ambiente", views.medio_ambiente, name="medio-ambiente"),
    path("responsabilidad-social", views.responsabilidad_social, name="responsabilidad-social"),
    path("comunidad", views.comunidad, name="comunidad"),
    path("gobernanza", views.gobernanza, name="gobernanza"),
    path("descargables", views.descargables, name="descargables"),
]
