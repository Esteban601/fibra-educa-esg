"""Storage de estáticos para producción (Fibra Educa ASG)."""

from whitenoise.storage import CompressedManifestStaticFilesStorage


class WhiteNoiseStaticFilesStorage(CompressedManifestStaticFilesStorage):
    """WhiteNoise + Manifest (nombres hasheados = cache-busting) tolerante.

    manifest_strict=False: si una referencia estática no está en el manifest, devuelve el
    nombre sin hash en lugar de lanzar 500 (el clásico "Missing staticfiles manifest entry"
    que rompe deploys en Heroku). El sitio sirve siempre; en el peor caso, sin cache-busting.
    """

    manifest_strict = False
