#!/usr/bin/env python
"""Script de gestion Django pour PABPS."""

import os
import sys


def main() -> None:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Django introuvable. Assurez-vous d'avoir activé votre "
            "environnement virtuel et installé les dépendances."
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
