"""
Management command to populate port sites.
Usage: python manage.py populate_port_sites
"""

from django.core.management.base import BaseCommand, CommandError
from wagtail.models import Page
from apps.pages.models import PortSiteIndexPage, PortSitePage


class Command(BaseCommand):
    help = "Populate port sites into the database"

    def handle(self, *args, **options):
        # Récupérer la page index des sites portuaires
        try:
            port_index = PortSiteIndexPage.objects.first()
            if not port_index:
                self.stdout.write(
                    self.style.ERROR(
                        "ERROR: Page index des sites portuaires non trouvée. "
                        "Assurez-vous qu'elle existe dans Wagtail."
                    )
                )
                return

            self.stdout.write(
                self.style.SUCCESS(f"✓ Utilisation de l'index: {port_index.title}")
            )
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"ERROR: {str(e)}"))
            return

        # Données des ports à ajouter
        ports_data = [
            {
                "title": "Port Public de Brazzaville",
                "slug": "port-public-brazzaville",
                "port_type": "fluvial",
                "location": "Brazzaville",
                "region": "Pool",
                "intro": "Port public principal de Brazzaville, situé au cœur de la capitale congolaise. "
                        "C'est le principal port fluvial du Congo, gérant le trafic des navires de passagers "
                        "et de marchandises sur le fleuve Congo. Le Port Public de Brazzaville est un point "
                        "d'accès stratégique pour le commerce fluvial régional.",
            },
            {
                "title": "Gare à Passagers de Brazzaville",
                "slug": "gare-passagers-brazzaville",
                "port_type": "fluvial",
                "location": "Brazzaville",
                "region": "Pool",
                "intro": "Terminal spécialisé dans le trafic de passagers du PABPS. La Gare à Passagers "
                        "de Brazzaville offre les meilleures conditions de confort et de sécurité pour les "
                        "voyageurs se déplaçant par transport fluvial. Cet établissement dispose d'installations "
                        "modernes pour l'enregistrement, l'embarquement et le débarquement des passagers.",
            },
            {
                "title": "Beach (Port de Détente) de Brazzaville",
                "slug": "beach-brazzaville",
                "port_type": "terminal",
                "location": "Brazzaville",
                "region": "Pool",
                "intro": "Espace de loisir et de détente situé le long du fleuve Congo à Brazzaville. "
                        "Le Beach offre un environnement privilégié pour les activités de tourisme fluvial et "
                        "les événements publics en bord de fleuve. C'est un site touristique important de la "
                        "capitale congolaise.",
            },
            {
                "title": "Port de Yoro",
                "slug": "port-yoro",
                "port_type": "secondaire",
                "location": "Yoro",
                "region": "Plateaux",
                "intro": "Port secondaire important desservant la région des Plateaux. Le Port de Yoro joue "
                        "un rôle crucial dans le commerce fluvial régional, facilitant le transport de marchandises "
                        "entre les différentes régions du Congo. C'est un point stratégique pour le développement "
                        "économique de la région.",
            },
            {
                "title": "Port de Mossaka",
                "slug": "port-mossaka",
                "port_type": "secondaire",
                "location": "Mossaka",
                "region": "Likoula",
                "intro": "Port secondaire situé dans la région de Likoula au Congo. Le Port de Mossaka "
                        "constitue un carrefour fluvial important pour le commerce intérieur et l'accès aux "
                        "localités de Likoula. Il offre des services essentiels de manutention et de transport "
                        "fluvial pour la région.",
            },
            {
                "title": "Port d'Impfondo",
                "slug": "port-impfondo",
                "port_type": "secondaire",
                "location": "Impfondo",
                "region": "Likouala",
                "intro": "Port secondaire stratégique desservant la région septentrionale du Likouala. "
                        "Le Port d'Impfondo est un important point de transbordement pour les marchandises "
                        "destinées aux régions isolées du nord du Congo. C'est un hub commercial fluvial clé "
                        "pour cette région.",
            },
            {
                "title": "Port de Ouesso",
                "slug": "port-ouesso",
                "port_type": "secondaire",
                "location": "Ouesso",
                "region": "Sangha",
                "intro": "Port secondaire situé dans la région de la Sangha, au cœur du bassin du Congo. "
                        "Le Port de Ouesso facilite le commerce dans la région du Congo-Central et offre des "
                        "connexions importantes vers les zones de production forestière. C'est un centre commercial "
                        "fluvial vital pour la région.",
            },
            {
                "title": "Port Makotipoko",
                "slug": "port-makotipoko",
                "port_type": "secondaire",
                "location": "Makotipoko",
                "region": "Kasai",
                "intro": "Port secondaire desservant la région du Kasai au Congo. Le Port Makotipoko "
                        "est un nœud important du réseau de transport fluvial congolais, facilitant le commerce "
                        "intérieur et l'accès aux régions éloignées. Il offre des services de manutention essentiels "
                        "pour le trafic local et régional.",
            },
            {
                "title": "Port de Makoua",
                "slug": "port-makoua",
                "port_type": "secondaire",
                "location": "Makoua",
                "region": "Cuvette",
                "intro": "Port secondaire situé dans la région de la Cuvette, berceau du commerce fluvial "
                        "du Congo. Le Port de Makoua est un point stratégique pour le trafic des produits minéraux "
                        "et forestiers. C'est un élément clé de l'infrastructure portuaire de la Cuvette.",
            },
            {
                "title": "Port de Bétou",
                "slug": "port-betou",
                "port_type": "secondaire",
                "location": "Bétou",
                "region": "Cuvette-Ouest",
                "intro": "Port secondaire desservant la région de la Cuvette-Ouest au Congo. "
                        "Le Port de Bétou facilite le déplacement des marchandises et des passagers dans cette "
                        "région reculée. Il constitue un point d'accès important pour les villages isolés et les "
                        "zones de production économique.",
            },
            {
                "title": "Port de Dongou",
                "slug": "port-dongou",
                "port_type": "secondaire",
                "location": "Dongou",
                "region": "Cuvette-Ouest",
                "intro": "Port secondaire situé dans la région de la Cuvette-Ouest. Le Port de Dongou "
                        "joue un rôle essentiel dans le commerce fluvial local et régional, offrant des services "
                        "de transport et de manutention. C'est un point crucial d'accès pour les communautés locales.",
            },
            {
                "title": "Port de Liranga",
                "slug": "port-liranga",
                "port_type": "secondaire",
                "location": "Liranga",
                "region": "Lékoumou",
                "intro": "Port secondaire desservant la région du Lékoumou au Congo. Le Port de Liranga "
                        "est un point important du réseau fluvial congolais, facilitant le commerce et l'accès "
                        "à une région riche en ressources naturelles. Il offre les services portuaires essentiels "
                        "pour le développement local.",
            },
            {
                "title": "Port de Boyele",
                "slug": "port-boyele",
                "port_type": "secondaire",
                "location": "Boyele",
                "region": "Sangha",
                "intro": "Port secondaire situé dans la région de la Sangha au Congo. Le Port de Boyele "
                        "facilite le commerce fluvial dans cette zone reculée et offre un point d'accès vital "
                        "pour les communautés locales. C'est un élément important de l'infrastructure de transport "
                        "de la région.",
            },
            {
                "title": "Port de Bas-Kouilou",
                "slug": "port-bas-kouilou",
                "port_type": "secondaire",
                "location": "Bas-Kouilou",
                "region": "Kouilou",
                "intro": "Port secondaire dans la région du Kouilou, dans le sud-ouest du Congo. "
                        "Le Port de Bas-Kouilou est un point stratégique pour le commerce fluvial du sud et l'accès "
                        "aux régions côtières. Il offre des services portuaires importants pour le développement "
                        "économique du sud du Congo.",
            },
        ]

        created_count = 0
        updated_count = 0
        error_count = 0

        for port_data in ports_data:
            try:
                # Vérifier si le port existe déjà
                existing_port = PortSitePage.objects.filter(
                    slug=port_data["slug"]
                ).first()

                if existing_port:
                    # Mettre à jour le port existant
                    existing_port.title = port_data["title"]
                    existing_port.port_type = port_data["port_type"]
                    existing_port.location = port_data["location"]
                    existing_port.region = port_data["region"]
                    existing_port.intro = port_data["intro"]
                    existing_port.save()
                    self.stdout.write(
                        self.style.WARNING(
                            f"↻ Mise à jour: {port_data['title']}"
                        )
                    )
                    updated_count += 1
                else:
                    # Créer un nouveau port
                    new_port = PortSitePage(
                        title=port_data["title"],
                        slug=port_data["slug"],
                        port_type=port_data["port_type"],
                        location=port_data["location"],
                        region=port_data["region"],
                        intro=port_data["intro"],
                    )
                    port_index.add_child(instance=new_port)
                    new_port.save()
                    self.stdout.write(
                        self.style.SUCCESS(f"✓ Créé: {port_data['title']}")
                    )
                    created_count += 1

            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f"✗ Erreur pour {port_data['title']}: {str(e)}")
                )
                error_count += 1

        # Résumé
        self.stdout.write("\n" + "=" * 60)
        self.stdout.write(
            self.style.SUCCESS(f"✓ Créés: {created_count}")
        )
        self.stdout.write(
            self.style.WARNING(f"↻ Mis à jour: {updated_count}")
        )
        if error_count:
            self.stdout.write(
                self.style.ERROR(f"✗ Erreurs: {error_count}")
            )
        self.stdout.write("=" * 60)
