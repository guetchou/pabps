"""
Management command to publish all port sites.
Usage: python manage.py publish_port_sites
"""

from django.core.management.base import BaseCommand
from apps.pages.models import PortSitePage


class Command(BaseCommand):
    help = "Publish all port sites"

    def handle(self, *args, **options):
        ports = PortSitePage.objects.filter(live=False)
        count = 0
        
        for port in ports:
            port.live = True
            port.save()
            self.stdout.write(
                self.style.SUCCESS(f"✓ Publié: {port.title}")
            )
            count += 1
        
        self.stdout.write("\n" + "=" * 60)
        self.stdout.write(
            self.style.SUCCESS(f"✓ Total publiés: {count}")
        )
        self.stdout.write("=" * 60)
