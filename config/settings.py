"""
Django settings — Micrositio ASG Fibra Educa.

Configurado para Heroku (whitenoise, STATIC_ROOT, dj-database-url).
Sitio monolingüe en español: SIN i18n / gettext / .mo.
"""

import os
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

# --- Seguridad ---------------------------------------------------------------
SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY",
    "dev-only-fallback-key-no-usar-en-produccion-cambiar-en-heroku",
)

# En Heroku (DYNO presente) el default es False (nunca True por accidente en prod);
# localmente el default es True. Se puede forzar con la env var DEBUG.
DEBUG = os.environ.get("DEBUG", "False" if "DYNO" in os.environ else "True").lower() == "true"

# Hosts permitidos por env (coma-separado). Default: cualquier subdominio *.herokuapp.com + local.
ALLOWED_HOSTS = os.environ.get("ALLOWED_HOSTS", ".herokuapp.com,localhost,127.0.0.1").split(",")
CSRF_TRUSTED_ORIGINS = ["https://*.herokuapp.com"]

# Mientras sea versión de PRUEBA: noindex/nofollow global + robots Disallow (hay estructura y
# nombres reales; no queremos indexación aún). Para hacerlo público: SITE_NOINDEX=False (config var).
SITE_NOINDEX = os.environ.get("SITE_NOINDEX", "True").lower() == "true"

# --- Apps --------------------------------------------------------------------
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    # En dev: desactiva el handler estático del runserver para que WhiteNoise sirva /static/
    # (así aplica Cache-Control y evita CSS/JS cacheado stale). Debe ir ANTES de staticfiles.
    "whitenoise.runserver_nostatic",
    "django.contrib.staticfiles",
    "frontend.apps.FrontendConfig",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "frontend" / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "frontend.context_processors.site_flags",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# --- Base de datos -----------------------------------------------------------
DATABASES = {
    "default": dj_database_url.config(
        default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}",
        conn_max_age=600,
    )
}

# --- Validación de contraseñas -----------------------------------------------
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# --- Localización (español, monolingüe) --------------------------------------
LANGUAGE_CODE = "es"
TIME_ZONE = "America/Mexico_City"
USE_I18N = False
USE_TZ = True

# --- Archivos estáticos (whitenoise) -----------------------------------------
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
# frontend/static lo descubre el AppDirectoriesFinder (frontend es app instalada);
# NO se lista en STATICFILES_DIRS para evitar el doble descubrimiento.

STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        # PROD: nombres versionados con hash (Manifest) → cache-busting; el usuario nunca ve
        # CSS/JS viejo tras una actualización. DEV: sin manifest (WhiteNoise sirve desde finders).
        "BACKEND": (
            "whitenoise.storage.CompressedStaticFilesStorage"
            if DEBUG
            else "config.storage.WhiteNoiseStaticFilesStorage"
        ),
    },
}
WHITENOISE_MANIFEST_STRICT = False  # no reventar si una referencia estática no está en el manifest

# En dev, WhiteNoise sirve directo desde los finders (sin collectstatic) y sin caché,
# para que al editar CSS/JS se vea SIEMPRE la versión actual (adiós al bug de "se ve roto"
# por caché stale). En producción sirve desde STATIC_ROOT con archivos hasheados y cache larga.
if DEBUG:
    WHITENOISE_USE_FINDERS = True
    WHITENOISE_AUTOREFRESH = True
    WHITENOISE_MAX_AGE = 0
else:
    # Producción tras el proxy HTTPS de Heroku.
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "WARNING"},
}
