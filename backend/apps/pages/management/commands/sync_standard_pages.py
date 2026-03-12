from __future__ import annotations

from django.core.management.base import BaseCommand
from wagtail.models import Page

from apps.pages.models import HomePage, StandardPage


def raw_html(value: str):
    return ("raw_html", value.strip())


STANDARD_PAGES = [
    {
        "slug": "institutionnel",
        "title": "Institutionnel",
        "search_description": "Direction, organisation, cadre juridique et réseau des ports du PABPS.",
        "intro": "Une gouvernance claire pour un réseau portuaire performant.",
        "body": [
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-2 gap-5">
                  <a href="/gouvernance" class="card-institutional p-6 border border-pabps-gray-100 group no-underline">
                    <h2 class="text-xl font-bold text-pabps-navy-800 mb-2">Direction</h2>
                    <p>Vision stratégique, gouvernance et pilotage institutionnel.</p>
                    <p><strong>Ouvrir</strong></p>
                  </a>
                  <a href="/organisation" class="card-institutional p-6 border border-pabps-gray-100 group no-underline">
                    <h2 class="text-xl font-bold text-pabps-navy-800 mb-2">Organisation</h2>
                    <p>Structures opérationnelles, directions et responsabilités.</p>
                    <p><strong>Ouvrir</strong></p>
                  </a>
                  <a href="/textes-officiels" class="card-institutional p-6 border border-pabps-gray-100 group no-underline">
                    <h2 class="text-xl font-bold text-pabps-navy-800 mb-2">Cadre juridique</h2>
                    <p>Textes réglementaires, arrêtés et référentiels en vigueur.</p>
                    <p><strong>Ouvrir</strong></p>
                  </a>
                  <a href="/sites-portuaires" class="card-institutional p-6 border border-pabps-gray-100 group no-underline">
                    <h2 class="text-xl font-bold text-pabps-navy-800 mb-2">Réseau des ports</h2>
                    <p>Cartographie du système portuaire de Brazzaville aux ports secondaires.</p>
                    <p><strong>Ouvrir</strong></p>
                  </a>
                </div>
                """
            )
        ],
    },
    {
        "slug": "logistique-fret",
        "title": "Logistique & Fret",
        "search_description": "Infrastructures, services marchandise, corridor multimodal, tarification et procédures du PABPS.",
        "intro": "Une chaîne fluide, interopérable et pilotée par la donnée.",
        "body": [
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  <a href="/sites-portuaires" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Infrastructures</h2>
                    <p>Capacités portuaires, quais, zones de stockage et accès fluviaux.</p>
                  </a>
                  <a href="/prestations" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Services marchandise</h2>
                    <p>Manutention, entreposage, transit douanier et logistique intégrée.</p>
                  </a>
                  <a href="/barremes" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Tarification</h2>
                    <p>Barèmes, droits portuaires et conditions de facturation.</p>
                  </a>
                </div>
                <div class="not-prose rounded-2xl border border-cyan-100 bg-cyan-50/40 p-6 md:p-8 mt-8">
                  <h2 class="text-2xl font-extrabold text-pabps-navy-800 mb-3">Corridor multimodal</h2>
                  <p>Le PABPS synchronise les échanges entre port, douane et CFCO via une logique data-driven afin de réduire les frictions documentaires.</p>
                  <p><strong>Objectif :</strong> fluidification numérique des procédures cargo.</p>
                </div>
                <div class="not-prose rounded-2xl border border-amber-200 bg-amber-50/60 p-6 md:p-8 mt-8">
                  <h2 class="text-2xl font-extrabold text-pabps-navy-800 mb-3">Procédures opérationnelles</h2>
                  <ol>
                    <li>Pré-enregistrement numérique de l'opération.</li>
                    <li>Validation documentaire interservices.</li>
                    <li>Ordonnancement quai, stockage et évacuation.</li>
                    <li>Clôture avec traçabilité complète des mouvements.</li>
                  </ol>
                </div>
                """
            )
        ],
    },
    {
        "slug": "espace-investisseurs",
        "title": "Espace Investisseurs",
        "search_description": "Rapports financiers, études de marché et documents de référence pour les investissements au PABPS.",
        "intro": "Le corridor fluvial congolais comme plateforme d'investissement stratégique en Afrique centrale.",
        "body": [
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <a href="/investir-pabps" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Opportunités &amp; Projets</h2>
                    <p>Terminaux, services logistiques, hôtellerie fluviale et digitalisation portuaire.</p>
                  </a>
                  <a href="/appels-offres" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Appels d'offres</h2>
                    <p>Marchés publics et délégations de service public ouverts aux soumissionnaires.</p>
                  </a>
                  <a href="/publications" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Publications &amp; Rapports</h2>
                    <p>Rapports annuels, bulletins statistiques et études sectorielles.</p>
                  </a>
                </div>
                """
            ),
            ("cta", {"text": "Discuter d'un partenariat", "url": "/contact", "style": "gold"}),
        ],
    },
    {
        "slug": "investir-pabps",
        "title": "Investir au PABPS",
        "search_description": "Opportunités, projets structurants et partenariats pour développer l'écosystème logistique fluvial du PABPS.",
        "intro": "Le corridor fluvial congolais comme plateforme de croissance régionale.",
        "body": [
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Opportunités</h2>
                    <p>Investissements en terminaux, services logistiques, digitalisation et chaînes de valeur portuaires.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Projets</h2>
                    <p>Pipeline de modernisation des infrastructures, ports secondaires et services numériques à fort impact.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Partenariats</h2>
                    <p>Montage PPP, co-investissement et programmes alignés sur les standards internationaux de conformité.</p>
                  </div>
                </div>
                """
            ),
            ("cta", {"text": "Contacter le PABPS", "url": "/contact", "style": "gold"}),
        ],
    },
    {
        "slug": "connexion",
        "title": "Connexion Portail Pro",
        "search_description": "Accès sécurisé aux espaces métiers PABPS : Armateur, Chargeur et Passager.",
        "intro": "Authentification et permissions métiers pour accéder aux services en ligne.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Accès sécurisé",
                "content": "<p>Utilisez vos identifiants Portail Pro pour accéder aux espaces Armateur, Chargeur et Passager selon votre rôle métier.</p>",
            }),
        ],
    },
    {
        "slug": "voyageurs",
        "title": "Voyageurs",
        "search_description": "Espace Voyageur du PABPS : horaires, suivi des bateaux, formalités, terminaux passagers et services utiles avant l'embarquement.",
        "intro": "Une mobilité fluviale plus sûre, plus lisible et plus numérique.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Information voyageurs",
                "content": (
                    "<p>L'Espace Voyageur du PABPS centralise les horaires, le suivi des bateaux, "
                    "les formalités, les terminaux passagers et les services utiles avant l'embarquement.</p>"
                    "<p>Les horaires et conditions de traversée restent soumis aux consignes de l'opérateur et "
                    "aux conditions d'exploitation du jour.</p>"
                ),
            })
        ],
    },
    {
        "slug": "formalites-embarquement",
        "parent_slug": "voyageurs",
        "title": "Formalités d'embarquement",
        "search_description": "Documents requis, contrôles, délais d'arrivée au terminal et règles d'embarquement pour les passagers du PABPS.",
        "intro": "La page de référence pour préparer votre passage au terminal passagers et votre embarquement.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Portée de cette page",
                "content": (
                    "<p>Ces informations encadrent les formalités passagers publiées par le PABPS. "
                    "Les exigences spécifiques d'un opérateur ou d'une destination peuvent s'ajouter aux règles ci-dessous.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Avant de venir</h2>
                    <p>Préparez vos documents, vérifiez l'horaire confirmé par l'opérateur et anticipez l'affluence au terminal.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Au terminal</h2>
                    <p>Présentez-vous dans les files autorisées, respectez l'ordre d'appel et gardez votre justificatif à portée de main.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">À bord</h2>
                    <p>Conservez votre titre d'accès, suivez les consignes de sûreté et signalez immédiatement tout incident à l'équipage.</p>
                  </div>
                </div>
                <h2>1. Documents à présenter</h2>
                <ul>
                  <li>Une pièce d'identité ou un document de voyage valide selon la liaison empruntée.</li>
                  <li>Une réservation confirmée, un billet ou un justificatif émis par l'opérateur de transport.</li>
                  <li>Tout document complémentaire exigé pour les traversées internationales ou les contrôles de sécurité.</li>
                </ul>
                <h2>2. Délais d'arrivée recommandés</h2>
                <p>Le PABPS recommande d'arriver au terminal suffisamment en avance pour permettre la vérification documentaire, l'orientation vers le quai et les contrôles de sûreté.</p>
                <ul>
                  <li>Traversée internationale : arrivée anticipée selon les contrôles applicables le jour du départ.</li>
                  <li>Lignes intérieures : marge suffisante pour l'appel des passagers et le traitement des bagages.</li>
                </ul>
                <h2>3. Bagages et contrôles</h2>
                <ul>
                  <li>Étiquetez vos bagages et gardez vos effets essentiels avec vous.</li>
                  <li>Respectez les limitations communiquées par la compagnie en matière de poids, de volume et de marchandises non autorisées.</li>
                  <li>Tout bagage peut faire l'objet d'un contrôle visuel ou de sûreté avant embarquement.</li>
                </ul>
                <h2>4. Cas particuliers</h2>
                <ul>
                  <li>Les passagers à mobilité réduite ou nécessitant une assistance doivent prévenir la compagnie en amont.</li>
                  <li>Les mineurs, groupes organisés et voyageurs avec accompagnement spécial peuvent faire l'objet de vérifications complémentaires.</li>
                  <li>En cas d'incident documentaire, l'accès à l'embarquement peut être différé ou refusé jusqu'à régularisation.</li>
                </ul>
                <h2>5. Consignes finales</h2>
                <p>Le respect des consignes portuaires, des agents de contrôle et de l'équipage conditionne l'accès au navire. Les passagers doivent rester dans les zones autorisées jusqu'à l'appel d'embarquement.</p>
                """
            ),
            ("highlight", {
                "style": "warning",
                "title": "Point de vigilance",
                "content": (
                    "<p>Les horaires, les modalités d'accès et les contrôles peuvent évoluer selon la météo, "
                    "la sûreté, l'exploitation du terminal ou les instructions des autorités compétentes.</p>"
                ),
            }),
            ("cta", {"text": "Réserver une traversée", "url": "/services-en-ligne?service=reservation_traversee", "style": "primary"}),
            ("cta", {"text": "Retour au hub voyageurs", "url": "/voyageurs", "style": "secondary"}),
        ],
    },
    {
        "slug": "bagages",
        "parent_slug": "voyageurs",
        "title": "Bagages",
        "search_description": "Règles générales, contrôles, recommandations pratiques et précautions pour les bagages passagers au PABPS.",
        "intro": "La page de référence pour préparer, identifier et présenter vos bagages avant embarquement.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Principe général",
                "content": (
                    "<p>Les bagages transportés par les passagers restent soumis aux consignes de sûreté, "
                    "aux capacités du navire et aux règles communiquées par l'opérateur de transport.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Avant le départ</h2>
                    <p>Préparez vos effets, séparez les objets essentiels et vérifiez les restrictions annoncées par la compagnie.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Au contrôle</h2>
                    <p>Certains bagages peuvent être inspectés visuellement ou soumis à des vérifications supplémentaires.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Pendant la traversée</h2>
                    <p>Gardez avec vous les documents, médicaments et objets nécessaires pendant le voyage.</p>
                  </div>
                </div>
                <h2>1. Préparation des bagages</h2>
                <ul>
                  <li>Étiquetez clairement chaque bagage avec vos coordonnées de contact.</li>
                  <li>Conservez sur vous les documents d'identité, les billets et les effets personnels indispensables.</li>
                  <li>Répartissez les objets fragiles ou de valeur de manière sécurisée avant d'arriver au terminal.</li>
                </ul>
                <h2>2. Contrôles et restrictions</h2>
                <ul>
                  <li>Les bagages peuvent être ouverts ou inspectés en cas de contrôle de sûreté.</li>
                  <li>Les matières dangereuses, objets interdits ou marchandises non déclarées ne doivent pas être présentés à l'embarquement.</li>
                  <li>Le poids, le volume et le nombre de bagages autorisés peuvent varier selon l'opérateur et la liaison.</li>
                </ul>
                <h2>3. Recommandations aux passagers</h2>
                <ul>
                  <li>Voyagez léger lorsque cela est possible pour fluidifier l'accès au quai et au navire.</li>
                  <li>Anticipez un délai supplémentaire si vous transportez plusieurs pièces ou des colis volumineux.</li>
                  <li>Signalez immédiatement toute perte, inversion ou anomalie au personnel de la compagnie concernée.</li>
                </ul>
                <h2>4. Effets sensibles</h2>
                <p>Le PABPS recommande de garder sur soi les médicaments, téléphones, batteries, pièces administratives et objets de première nécessité. Les biens de valeur ne doivent pas être laissés sans surveillance dans les zones d'attente.</p>
                """
            ),
            ("highlight", {
                "style": "warning",
                "title": "Point de vigilance",
                "content": (
                    "<p>Pour tout volume inhabituel, transport spécial ou doute sur un objet autorisé, "
                    "contactez la compagnie avant votre venue au terminal.</p>"
                ),
            }),
            ("cta", {"text": "Voir les formalités d'embarquement", "url": "/voyageurs/formalites-embarquement", "style": "secondary"}),
            ("cta", {"text": "Retour au hub voyageurs", "url": "/voyageurs", "style": "secondary"}),
        ],
    },
    {
        "slug": "enregistrement",
        "parent_slug": "voyageurs",
        "title": "Enregistrement",
        "search_description": "Étapes d'enregistrement, ordre d'appel, vérification documentaire et accès à l'embarquement pour les passagers du PABPS.",
        "intro": "La page de référence pour comprendre le parcours d'enregistrement avant l'accès au navire.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Objet de l'enregistrement",
                "content": (
                    "<p>L'enregistrement permet de confirmer la présence du passager, de vérifier les documents requis "
                    "et d'orienter chaque voyageur vers la file d'embarquement appropriée.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Contrôle documentaire</h2>
                    <p>Validation du billet, de l'identité et des pièces exigées selon la liaison empruntée.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Orientation terminal</h2>
                    <p>Affectation à la file, au quai ou à la zone d'attente selon l'état d'exploitation.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Validation finale</h2>
                    <p>Dernier contrôle avant franchissement du point d'embarquement et montée à bord.</p>
                  </div>
                </div>
                <h2>1. Avant de vous présenter</h2>
                <ul>
                  <li>Vérifiez que votre réservation ou votre billet correspond bien au départ prévu.</li>
                  <li>Préparez tous les justificatifs avant d'entrer dans la file d'attente.</li>
                  <li>Anticipez les délais liés à l'affluence, aux contrôles et à la gestion des bagages.</li>
                </ul>
                <h2>2. Pendant l'enregistrement</h2>
                <ul>
                  <li>Présentez-vous uniquement au guichet, point de contrôle ou agent indiqué pour votre liaison.</li>
                  <li>Respectez l'ordre d'appel et les instructions données par le personnel portuaire et l'opérateur.</li>
                  <li>Conservez votre justificatif validé jusqu'à la fin de l'embarquement.</li>
                </ul>
                <h2>3. Clôture de l'accès</h2>
                <ul>
                  <li>L'accès à l'embarquement peut être fermé avant l'heure théorique de départ selon les contraintes d'exploitation.</li>
                  <li>Les passagers retardataires peuvent être refusés une fois la procédure clôturée.</li>
                  <li>En cas de report ou de modification, l'opérateur diffuse les consignes applicables au terminal.</li>
                </ul>
                <h2>4. Cas nécessitant une attention particulière</h2>
                <ul>
                  <li>Groupes organisés, mineurs, assistance PMR ou voyage avec documents complémentaires.</li>
                  <li>Écart entre l'identité déclarée et le justificatif présenté.</li>
                  <li>Bagages nécessitant un contrôle renforcé ou une prise en charge spécifique.</li>
                </ul>
                """
            ),
            ("highlight", {
                "style": "warning",
                "title": "Point de vigilance",
                "content": (
                    "<p>L'enregistrement ne vaut pas garantie d'embarquement si les documents sont incomplets, "
                    "si les règles de sûreté ne sont pas respectées ou si la procédure est clôturée.</p>"
                ),
            }),
            ("cta", {"text": "Réserver une traversée", "url": "/services-en-ligne?service=reservation_traversee", "style": "primary"}),
            ("cta", {"text": "Retour au hub voyageurs", "url": "/voyageurs", "style": "secondary"}),
        ],
    },
    {
        "slug": "accessibilite-voyageurs",
        "parent_slug": "voyageurs",
        "title": "Accessibilité",
        "search_description": "Dispositifs d'assistance, recommandations d'accompagnement et repères d'accessibilité pour les voyageurs du PABPS.",
        "intro": "La page de référence pour préparer un déplacement avec assistance, accompagnement ou besoin spécifique au terminal passagers.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Public concerné",
                "content": (
                    "<p>Cette page s'adresse aux personnes âgées, passagers à mobilité réduite, voyageurs malvoyants, "
                    "malentendants, accompagnants et toute personne nécessitant une prise en charge spécifique.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Avant le déplacement</h2>
                    <p>Prévenez la compagnie ou le terminal afin d'organiser l'assistance et d'adapter votre arrivée.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Au terminal</h2>
                    <p>Le personnel oriente les passagers nécessitant un accompagnement vers les circuits les plus adaptés.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">À l'embarquement</h2>
                    <p>L'accès au navire peut être aménagé selon la passerelle, le quai, l'affluence et le type d'unité fluviale.</p>
                  </div>
                </div>
                <h2>1. Demander une assistance</h2>
                <ul>
                  <li>Prévenez l'opérateur en amont dès que possible lorsque vous avez besoin d'un appui particulier.</li>
                  <li>Précisez si vous voyagez avec accompagnant, aide technique, fauteuil ou contrainte médicale.</li>
                  <li>Conservez un contact téléphonique joignable le jour du départ.</li>
                </ul>
                <h2>2. Recommandations au terminal</h2>
                <ul>
                  <li>Présentez-vous avec une marge suffisante pour laisser place à l'accompagnement et aux contrôles.</li>
                  <li>Suivez les consignes d'orientation données par le personnel du terminal et de la compagnie.</li>
                  <li>Signalez immédiatement toute difficulté de déplacement, d'attente ou d'accès au quai.</li>
                </ul>
                <h2>3. Accompagnants et situations particulières</h2>
                <ul>
                  <li>Les mineurs, personnes fragiles ou voyageurs nécessitant un suivi renforcé peuvent être accompagnés selon les règles de l'opérateur.</li>
                  <li>Les besoins spécifiques doivent être annoncés avant l'embarquement pour limiter les ruptures de prise en charge.</li>
                  <li>Les conditions d'accès peuvent varier selon le niveau d'eau, la passerelle utilisée et l'état d'exploitation.</li>
                </ul>
                <h2>4. Contacts utiles</h2>
                <p>En cas de doute, contactez la compagnie concernée ou consultez le hub voyageurs pour retrouver les opérateurs agréés et leurs coordonnées.</p>
                """
            ),
            ("cta", {"text": "Voir les compagnies voyageurs", "url": "/voyageurs#compagnies", "style": "primary"}),
            ("cta", {"text": "Retour au hub voyageurs", "url": "/voyageurs", "style": "secondary"}),
        ],
    },
    {
        "slug": "terminaux-passagers",
        "parent_slug": "voyageurs",
        "title": "Terminaux passagers",
        "search_description": "Points d'embarquement, accès, orientation et informations pratiques sur les terminaux passagers du PABPS.",
        "intro": "La page de référence pour préparer votre arrivée au terminal passagers et identifier le bon point d'embarquement.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Repère principal",
                "content": (
                    "<p>La gare passagers de Brazzaville concentre une grande partie des flux voyageurs, "
                    "mais le point d'embarquement effectif dépend toujours de la liaison, de l'opérateur et des consignes du jour.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <a href="/sites-portuaires/gare-passagers-brazzaville" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Gare passagers de Brazzaville</h2>
                    <p>Fiche détaillée du site, accès, localisation et informations utiles sur le terminal principal.</p>
                  </a>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Orientation terminal</h2>
                    <p>Les files, quais et zones d'attente peuvent varier selon l'exploitation du jour et la compagnie concernée.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Avant de vous déplacer</h2>
                    <p>Vérifiez toujours l'horaire et le point de présentation confirmés par l'opérateur avant votre venue.</p>
                  </div>
                </div>
                <h2>1. Identifier le bon terminal</h2>
                <ul>
                  <li>Consultez votre compagnie pour confirmer le point de rendez-vous et l'heure de présentation.</li>
                  <li>Les liaisons peuvent être orientées vers des quais ou zones d'attente distincts selon l'affluence.</li>
                  <li>Le PABPS recommande de vérifier les informations le jour même du départ.</li>
                </ul>
                <h2>2. Arrivée et accès</h2>
                <ul>
                  <li>Présentez-vous avec une marge adaptée aux contrôles, à l'appel des passagers et au traitement des bagages.</li>
                  <li>Suivez la signalétique, les agents d'orientation et les instructions de la compagnie.</li>
                  <li>Restez dans les zones autorisées jusqu'à l'ouverture de la procédure d'embarquement.</li>
                </ul>
                <h2>3. Services et repères utiles</h2>
                <ul>
                  <li>Zones d'attente, contrôle documentaire, orientation vers le quai et gestion des flux passagers.</li>
                  <li>Prise en charge spécifique possible pour les passagers nécessitant une assistance, sous réserve d'organisation préalable.</li>
                  <li>Les conditions d'accès peuvent évoluer selon l'hydrologie, la sûreté et l'exploitation du terminal.</li>
                </ul>
                <h2>4. En cas de doute</h2>
                <p>Consultez la fiche du site, la page voyageurs ou contactez directement la compagnie concernée avant de vous déplacer.</p>
                """
            ),
            ("cta", {"text": "Voir la fiche de la gare passagers de Brazzaville", "url": "/sites-portuaires/gare-passagers-brazzaville", "style": "primary"}),
            ("cta", {"text": "Retour au hub voyageurs", "url": "/voyageurs", "style": "secondary"}),
        ],
    },
    {
        "slug": "securite-voyageurs",
        "parent_slug": "voyageurs",
        "title": "Sécurité voyageurs",
        "search_description": "Consignes passagers, comportements attendus, urgences et mesures de sûreté avant et pendant la traversée au PABPS.",
        "intro": "La page de référence pour les consignes de sécurité applicables aux passagers avant embarquement et pendant la traversée.",
        "body": [
            ("highlight", {
                "style": "warning",
                "title": "Principe de sécurité",
                "content": (
                    "<p>Le respect des consignes portuaires, des contrôles d'accès et des instructions de l'équipage "
                    "conditionne la sécurité collective des passagers.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Avant l'embarquement</h2>
                    <p>Restez dans les zones autorisées et présentez-vous uniquement lors de l'appel ou des instructions données.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Pendant l'accès au bord</h2>
                    <p>Suivez l'ordre de passage, gardez vos bagages maîtrisés et ne contournez jamais les contrôles.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">En cas d'incident</h2>
                    <p>Prévenez immédiatement le personnel du navire, du terminal ou la compagnie concernée.</p>
                  </div>
                </div>
                <h2>1. Consignes générales</h2>
                <ul>
                  <li>Respectez les zones d'attente, les barriérages et l'ordre d'appel mis en place au terminal.</li>
                  <li>Ne vous engagez jamais sur la passerelle ou le quai sans autorisation.</li>
                  <li>Écoutez les annonces et restez attentif aux changements d'organisation opérationnelle.</li>
                </ul>
                <h2>2. Comportements interdits</h2>
                <ul>
                  <li>Forcer un accès clôturé, franchir une zone interdite ou embarquer hors procédure.</li>
                  <li>Transporter des objets interdits, dangereux ou non déclarés.</li>
                  <li>Ignorer les instructions de sûreté données par les agents ou l'équipage.</li>
                </ul>
                <h2>3. Réaction en cas d'urgence</h2>
                <ul>
                  <li>Suivez immédiatement les consignes de l'équipage et du personnel d'exploitation.</li>
                  <li>Évitez les mouvements de foule et facilitez l'accès des agents d'intervention.</li>
                  <li>Contactez la compagnie concernée via les numéros d'urgence publiés sur le hub voyageurs lorsque cela est approprié.</li>
                </ul>
                <h2>4. Compléments utiles</h2>
                <p>Les règles de sûreté portuaire générales demeurent applicables en complément des consignes passagers. En cas de doute, privilégiez toujours l'information officielle de la compagnie et du terminal.</p>
                """
            ),
            ("cta", {"text": "Voir les formalités d'embarquement", "url": "/voyageurs/formalites-embarquement", "style": "secondary"}),
            ("cta", {"text": "Retour au hub voyageurs", "url": "/voyageurs", "style": "secondary"}),
        ],
    },
    {
        "slug": "services-en-ligne",
        "title": "E-services portuaires",
        "search_description": "E-services portuaires du PABPS : espaces armateur, chargeur, passager, suivi des demandes et Port Community System.",
        "intro": "Le portail numerique des demarches portuaires et du Port Community System du PABPS.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Smart Port Fluvial",
                "content": "<p>La transformation digitale au service de la célérité opérationnelle, de l'interopérabilité et du pilotage data-driven.</p>",
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <a href="/services-en-ligne?service=demande_accostage" class="card-institutional p-5 border border-cyan-100 no-underline"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Espace armateur</h2><p>Manifestes, demandes d'accostage et orchestration des escales.</p></a>
                  <a href="/services-en-ligne?service=declaration_marchandise" class="card-institutional p-5 border border-cyan-100 no-underline"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Espace chargeur</h2><p>Tracking et traçabilité des cargaisons avec visibilité continue.</p></a>
                  <a href="/services-en-ligne?service=reservation_traversee" class="card-institutional p-5 border border-cyan-100 no-underline"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Espace passager</h2><p>Consultation des traversées, réservations et informations sécurité.</p></a>
                  <a href="/services-en-ligne#suivi-demande" class="card-institutional p-5 border border-cyan-100 no-underline"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Paiements &amp; suivi</h2><p>Facturation digitale, reçus tracés et suivi des dossiers.</p></a>
                </div>
                """
            ),
        ],
    },
    {
        "slug": "repertoire-compagnies",
        "title": "Répertoire des compagnies",
        "search_description": "Répertoire des compagnies passagers et mixtes opérant sur les liaisons fluviales suivies par le PABPS.",
        "intro": "Le répertoire de référence des opérateurs publiés dans la rubrique Trafic fluvial du PABPS.",
        "body": [
            ("highlight", {
                "style": "info",
                "title": "Portée du répertoire",
                "content": (
                    "<p>Ce répertoire présente les opérateurs publiés par le PABPS pour les liaisons fluviales voyageurs et mixtes. "
                    "Il ne remplace pas les confirmations commerciales ou opérationnelles fournies directement par la compagnie.</p>"
                ),
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Opérateurs publiés</h2>
                    <p>Compagnies actives sur les dessertes voyageurs et mixtes suivies par les équipes du PABPS.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Coordonnées utiles</h2>
                    <p>Contacts, zones desservies, indications de service et repères de mise à jour.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Vérification nécessaire</h2>
                    <p>Les disponibilités commerciales, réservations et capacités restent à confirmer auprès de l'opérateur concerné.</p>
                  </div>
                </div>
                """
            ),
            ("cta", {"text": "Voir le suivi des bateaux", "url": "/suivi-bateaux", "style": "secondary"}),
        ],
    },
    {
        "slug": "suivi-bateaux",
        "title": "Suivi des bateaux",
        "search_description": "Rotations en cours et planifiées sur la Beach de Brazzaville et les liaisons fluviales suivies par le PABPS.",
        "intro": "Consultez les mouvements publiés par les équipes opérationnelles du PABPS.",
        "body": [
            ("highlight", {
                "style": "warning",
                "title": "Information importante",
                "content": "<p>Ces données sont saisies manuellement par le PABPS. Elles sont indicatives et ne constituent pas un système de suivi en temps réel.</p><p>Pour toute urgence, contactez directement la capitainerie ou les services opérationnels concernés.</p>",
            }),
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Beach Brazzaville</h2>
                    <p>Suivi des rotations de la liaison Brazzaville-Kinshasa et des mouvements à quai.</p>
                  </div>
                  <div class="card-institutional p-6 border border-pabps-gray-100">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Lignes intérieures</h2>
                    <p>Visibilité sur les départs, arrivées estimées et dessertes secondaires publiées.</p>
                  </div>
                  <a href="/contact" class="card-institutional p-6 border border-pabps-gray-100 no-underline">
                    <h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Besoin d'assistance</h2>
                    <p>Pour une confirmation opérationnelle, contactez directement le PABPS.</p>
                  </a>
                </div>
                """
            ),
        ],
    },
    {
        "slug": "port-data",
        "title": "Port Data",
        "search_description": "Statistiques portuaires, open data, rapports et observatoire économique du PABPS.",
        "intro": "Le référentiel data-driven du PABPS pour les partenaires et investisseurs.",
        "body": [
            raw_html(
                """
                <div class="not-prose grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div class="card-institutional p-6 border border-pabps-gray-100"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Statistiques</h2><p>Indicateurs de tonnage, flux passagers et performance opérationnelle.</p></div>
                  <div class="card-institutional p-6 border border-pabps-gray-100"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Open data</h2><p>Jeux de données publiés pour renforcer la transparence et la recherche.</p></div>
                  <div class="card-institutional p-6 border border-pabps-gray-100"><h2 class="text-lg font-bold text-pabps-navy-800 mb-2">Rapports</h2><p>Publications de référence pour les bailleurs, investisseurs et autorités.</p></div>
                </div>
                """
            ),
            ("highlight", {
                "style": "neutral",
                "title": "Fonctions innovantes prévues",
                "content": "<ul><li>Carte du trafic fluvial en temps réel.</li><li>Suivi des barges sur le fleuve.</li><li>Prévision des niveaux d'eau et alertes d'étiage.</li><li>Simulateur logistique orienté coûts et délais.</li><li>Port Community System interconnecté.</li></ul>",
            }),
        ],
    },
    {
        "slug": "mentions-legales",
        "title": "Mentions légales",
        "search_description": "Mentions légales du portail institutionnel du PABPS.",
        "intro": "Cadre légal de publication et d'utilisation du portail institutionnel du PABPS.",
        "body": [
            raw_html(
                """
                <h2>Éditeur du site</h2>
                <p>Ce site est édité par le <strong>Port Autonome de Brazzaville et Ports Secondaires (PABPS)</strong>, établissement public placé sous la tutelle du Ministère en charge des Transports et de la Marine Marchande de la République du Congo.</p>
                <h2>Hébergement</h2>
                <p>Ce site est hébergé par un prestataire technique retenu par le PABPS conformément aux procédures applicables en République du Congo.</p>
                <h2>Propriété intellectuelle</h2>
                <p>L'ensemble des contenus présents sur ce site est la propriété du PABPS ou de ses partenaires. Toute reproduction ou adaptation est interdite sans autorisation écrite préalable.</p>
                <h2>Limitation de responsabilité</h2>
                <p>Le PABPS s'efforce de diffuser des informations exactes et à jour, sans pouvoir garantir l'exhaustivité absolue des contenus publiés.</p>
                <h2>Droit applicable</h2>
                <p>Les présentes mentions légales sont soumises au droit congolais. Tout litige relève des juridictions compétentes de Brazzaville.</p>
                """
            )
        ],
    },
    {
        "slug": "politique-confidentialite",
        "title": "Politique de confidentialité",
        "search_description": "Politique de confidentialité et de protection des données personnelles du portail PABPS.",
        "intro": "Principes de collecte, d'usage et de protection des données personnelles sur le portail PABPS.",
        "body": [
            raw_html(
                """
                <h2>Introduction</h2>
                <p>Le PABPS est attaché à la protection de la vie privée de ses utilisateurs. Cette politique décrit les informations collectées, leurs finalités et les droits dont vous disposez.</p>
                <h2>Données collectées</h2>
                <ul>
                  <li>Données de navigation : adresse IP, type de navigateur, pages visitées et durée des sessions via des outils anonymisés.</li>
                  <li>Données de contact : nom, email et message lors de l'utilisation du formulaire de contact.</li>
                  <li>Cookies techniques et, sous réserve de consentement, cookies analytiques.</li>
                </ul>
                <h2>Finalités du traitement</h2>
                <ul>
                  <li>Assurer le bon fonctionnement et la sécurité du site.</li>
                  <li>Répondre aux demandes transmises via les formulaires.</li>
                  <li>Améliorer l'expérience utilisateur grâce à des statistiques d'audience anonymes.</li>
                </ul>
                <h2>Cookies</h2>
                <p>Le site utilise uniquement les cookies nécessaires à son fonctionnement et, avec votre consentement, des cookies analytiques. Aucun cookie publicitaire n'est déposé.</p>
                <h2>Vos droits</h2>
                <p>Vous disposez des droits d'accès, de rectification, d'effacement, d'opposition et de portabilité. Pour les exercer, contactez le PABPS via la page de contact.</p>
                """
            )
        ],
    },
]


class Command(BaseCommand):
    help = "Crée ou met à jour les pages standard du portail à partir du contenu éditorial de référence."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Affiche les opérations sans modifier la base.")

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        home = HomePage.objects.live().first() or HomePage.objects.first()
        parent = home or Page.get_first_root_node()

        if dry_run:
            for definition in STANDARD_PAGES:
                self.stdout.write(f"[dry-run] {definition['slug']} -> {definition['title']}")
            return

        for definition in STANDARD_PAGES:
            parent_slug = definition.get("parent_slug")
            target_parent = parent
            if parent_slug:
                target_parent = Page.objects.filter(slug=parent_slug).first()
                if not target_parent:
                    self.stdout.write(
                        self.style.WARNING(
                            f"Page {definition['slug']} ignorée: parent {parent_slug} introuvable."
                        )
                    )
                    continue

            existing_sibling = Page.objects.child_of(target_parent).filter(slug=definition["slug"]).first()
            if existing_sibling and not isinstance(existing_sibling.specific, StandardPage):
                self.stdout.write(
                    self.style.WARNING(
                        f"Slug {definition['slug']} ignoré: déjà utilisé par {existing_sibling.specific_class.__name__}."
                    )
                )
                continue

            page = StandardPage.objects.filter(slug=definition["slug"]).first()
            created = page is None

            if created:
                page = StandardPage(
                    title=definition["title"],
                    slug=definition["slug"],
                    seo_title=definition["title"],
                    search_description=definition["search_description"],
                    intro=definition["intro"],
                    body=definition["body"],
                )
                target_parent.add_child(instance=page)
            else:
                if target_parent and page.get_parent().id != target_parent.id:
                    page.move(target_parent, pos="last-child")
                page.title = definition["title"]
                page.seo_title = definition["title"]
                page.search_description = definition["search_description"]
                page.intro = definition["intro"]
                page.body = definition["body"]

            revision = page.save_revision()
            revision.publish()

            action = "créée" if created else "mise à jour"
            self.stdout.write(self.style.SUCCESS(f"Page {definition['slug']} {action}."))
