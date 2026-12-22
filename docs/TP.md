# TP intégrateur : déploiement automatisé de LinguaAI sur Azure

Le TP prend la classification des fleurs Iris comme exemple. Ici, chaque étape est appliquée
à LinguaAI. Le modèle prédit **la langue d'une phrase** (fr, en, es, it, pt, ar) et le
professeur virtuel l'utilise pour savoir dans quelle langue l'élève écrit.

| TP | LinguaAI |
|---|---|
| 4 mesures d'une fleur → 3 classes | 1 phrase → 6 langues |
| `load_iris()` | `data/languages.csv` (918 phrases) |
| `iris_predictions_total` | `lingua_predictions_total` |
| `iris-mlops`, `iris-api-azure` | `linguaai`, `linguaai-api-azure` |
| `/` renvoie un message JSON | `/` affiche l'application LinguaAI |

Le jeu de données réunit les textes pédagogiques du tutor et un corpus parallèle de
98 phrases traduites dans les 6 langues, rédigé avec l'aide d'une IA pour ce projet.
Il se régénère avec `python -m app.dataset`.

## État d'avancement

| Partie | État |
|---|---|
| 1. Structure et dépendances | Fait |
| 2. Entraînement et MLflow | Fait, exécuté en local |
| 3. API FastAPI | Fait, exécutée en local |
| 4. Ruff, Black, Pytest | Fait |
| 4. SonarQube | Configuré, **compte et secrets à créer** |
| 5. JMeter | Fait, exécuté en local |
| 6. Azure | Script prêt mais non testé, **compte et ressources à créer** |
| 7. Workflow GitHub Actions | Écrit ; les jobs après SonarQube attendent les secrets |
| 8. Exécution du pipeline | À terminer après les parties 4 et 6 |
| 9 et 10. Prometheus et Grafana | Testés en local sans Docker (mêmes fichiers de configuration) ; `docker compose` non testé, **adresse Azure à renseigner** |
| 11. Expérimentations | Validations testées en local, à rejouer sur GitHub et Azure |

## Partie 2 : résultats de l'entraînement

Mesures du 22/12/2026, avec `python -m app.train` :

| Modèle | Accuracy | F1 macro | F1 en validation croisée |
|---|---|---|---|
| **LogisticRegression** | **0,951** | **0,949** | 0,921 |
| RandomForest | 0,886 | 0,878 | 0,845 |

- Les deux expérimentations sont `LogisticRegression` et `RandomForest`. Un troisième run,
  `SelectedModel`, garde le score du modèle retenu sur le jeu de test.
- Le modèle sélectionné est **LogisticRegression**, qui a le meilleur F1 macro.
- F1 sur le jeu de test indépendant : **0,960**. Le seuil de 0,90 est respecté.
- `model.joblib` n'est créé que si la validation réussit.
- Le TP recommande un jeu de test séparé et une validation croisée pour un projet réel :
  les deux sont en place.

Voir les expérimentations sur http://localhost:5000 :

```bash
mlflow ui --backend-store-uri sqlite:///mlflow.db --port 5000
```

**Utilité pour le tutor.** Sur les 184 phrases de test, la langue est bien reconnue dans
86,4 % des cas avec les règles d'origine et 90,2 % avec le modèle en renfort. Le modèle
n'est suivi que si sa confiance atteint 80 % ; sinon, les règles d'origine décident.

## Partie 3 : endpoints

| Endpoint | Méthode | Description |
|---|---|---|
| `/` | GET | Application LinguaAI |
| `/health` | GET | Vérification du service et du modèle |
| `/predict` | POST | Prédiction de la langue |
| `/metrics` | GET | Métriques Prometheus |
| `/docs` | GET | Documentation Swagger |
| `/api/...` | GET, POST | API LinguaAI existante |

```bash
curl -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d '{"text":"Hier, je suis allé au marché."}'
```

Réponse : `{"prediction":"fr","language":"Français","confidence":0.9473}`

## Partie 4 : qualité

- Ruff et Black contrôlent tout le projet. Pour le code antérieur au TP, seules les règles
  E501 (lignes longues) et E741 (noms courts) sont désactivées, dans `pyproject.toml`.
- 23 tests Pytest. Le modèle y est simulé avec `patch()`, comme dans le TP.
- SonarQube analyse le dossier `app`, comme dans le TP.

### À faire : SonarQube

1. Se connecter à https://sonarcloud.io avec GitHub. La propriétaire du dépôt doit
   autoriser l'accès à `linguaai`.
2. Créer le projet avec la clé `linguaai`. Si elle est déjà prise, changer aussi
   `sonar.projectKey` dans `sonar-project.properties`.
3. Désactiver *Automatic Analysis* (Administration > Analysis Method).
4. Créer un jeton (My Account > Security).
5. Vérifier le Quality Gate : couverture du nouveau code ≥ 80 %, 0 bug, 0 vulnérabilité,
   duplication ≤ 3 %.
6. Dans GitHub, *Settings > Secrets and variables > Actions* :

| Type | Nom | Valeur |
|---|---|---|
| Secret | `SONAR_TOKEN` | le jeton |
| Secret | `SONAR_HOST_URL` | `https://sonarcloud.io` |
| Variable | `SONAR_ORGANIZATION` | la clé de l'organisation SonarQube Cloud |

## Partie 5 : performances

20 utilisateurs, montée en 5 s, 10 boucles, soit 200 requêtes sur `/predict`.

| Indicateur | Mesure locale | Seuil |
|---|---|---|
| Taux d'erreur | 0 % | ≤ 1 % |
| P95 | 4 ms | ≤ 500 ms |

```bash
jmeter -n -t performance/test.jmx -l results.jtl -e -o jmeter-report
python performance/check_results.py
```

## Partie 6 : Azure

1. Activer Azure for Students : https://azure.microsoft.com/free/students/
2. Ouvrir https://shell.azure.com en mode Bash et y envoyer `docs/azure-setup.sh`.
3. Vérifier que le plan est bien **F1 (gratuit)**, puis lancer :

```bash
bash azure-setup.sh linguaai-votre-nom
```

Si la région est refusée, en essayer une autre : `REGION=westeurope bash azure-setup.sh ...`

4. Copier les valeurs affichées dans GitHub : secrets `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`,
   `AZURE_SUBSCRIPTION_ID` et variables `AZURE_WEBAPP_NAME`, `AZURE_WEBAPP_URL`.

Le script applique les réglages du TP (Python 3.11, Linux, commande de démarrage,
`SCM_DO_BUILD_DURING_DEPLOYMENT=true`, OIDC limité à la branche `main`) et en ajoute deux :

- `LINGUAAI_DATA_DIR=/home/data` conserve les certificats entre deux déploiements ;
- `LINGUAAI_ADMIN=off` ferme `/api/admin/*`, car l'administration des certificats n'a pas
  d'authentification côté serveur.

## Parties 7 et 8 : pipeline

```
quality ─┐
         ├─> sonarqube ─> training ─> performance ─> deploy + smoke tests
tests ───┘
```

- `quality` et `tests` s'exécutent **en parallèle**. Chaque job suivant attend le précédent
  grâce à `needs`.
- Artefacts : `test-reports`, `trained-model`, `mlflow-reports`, `performance-reports`,
  `application`.
- Le modèle déployé est le fichier validé par `training` puis testé par `performance`.
- Ajout au TP : les validations tournent aussi sur les pull requests, sans déployer.

Après le premier déploiement, vérifier `/`, `/docs`, `/health` et `/metrics` sur l'URL Azure.

## Parties 9 et 10 : surveillance

Dans `monitoring/prometheus.yml`, remplacer `VOTRE-HOTE-AZURE.azurewebsites.net`, puis :

```bash
cd monitoring
docker compose up -d
docker compose ps
```

- Prometheus : http://localhost:9090 (collecte toutes les 15 s)
- Grafana : http://localhost:3000 (admin / admin, à changer à la première connexion)

La source de données, le tableau de bord « LinguaAI MLOps – Production Monitoring »
(8 visualisations) et les 3 alertes sont créés automatiquement au démarrage.

Pour s'entraîner sans Azure, après `python -m app.train` :

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d
```

La mémoire du processus n'est mesurée que sous Linux (Azure ou Docker) : le panneau reste vide
si l'API est lancée directement sur un Mac.

| Indicateur | Requête PromQL |
|---|---|
| Disponibilité | `up{job="linguaai-api-azure"}` |
| Prédictions | `sum(lingua_predictions_total)` |
| Par langue | `sum by (classe) (lingua_predictions_total)` |
| Par seconde | `sum(rate(lingua_predictions_total[5m]))` |
| Temps moyen, P95, erreurs, mémoire | voir le tableau de bord |

| Alerte | Condition | Durée |
|---|---|---|
| Cible indisponible | `up = 0` | 1 min |
| Latence élevée | P95 > 500 ms | 2 min |
| Erreurs serveur | taux > 5 % | 2 min |

## Partie 11 : expérimentations

Chaque contrôle a été lancé en local le 22/12/2026, avec la même commande que dans le pipeline.

| Modification | Attendu | Observé en local |
|---|---|---|
| Import inutilisé | Échec de Ruff | Bloqué : F401 |
| Formatage modifié | Échec de Black | Bloqué (Ruff passe) |
| Assertion fausse | Échec de Pytest | Bloqué : `test_health` |
| Quality Gate non respecté | Échec de SonarQube | À faire |
| `F1_THRESHOLD = 1.01` | Échec de la validation | Bloqué, `model.joblib` non créé |
| `MAX_P95_MS = 1` | Échec des performances | Bloqué |
| Tout corriger | Déploiement | Validations réussies ; déploiement à faire |
| `C=20` → `C=5` | Nouvel entraînement | F1 0,943 au lieu de 0,949 ; déploiement à faire |
| Arrêter l'application | Détection par Prometheus | `up = 0`, alerte après 93 s, refermée au redémarrage |
| Envoyer des prédictions | Évolution dans Grafana | Observée |

Pour les rejouer sur GitHub : modifier, faire un commit sur une branche, ouvrir une pull
request, lire l'onglet *Actions*, puis corriger.
