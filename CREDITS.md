# Crédits et sources — application mobile

Le cahier des charges demande que toutes les bibliothèques et sources utilisées soient déclarées. Les licences ont été relevées dans le `package.json` de chaque paquet installé ; les versions exactes sont figées dans `package-lock.json`. Aucun service payant, aucune clé d'API. Le site a [son propre fichier](https://github.com/0x53616d6568/we-win-those/blob/main/CREDITS.md).

## Application

| Composant | Version | Licence | Usage |
|---|---|---|---|
| [Expo](https://expo.dev), `babel-preset-expo`, `@expo/metro-runtime` | 58 | MIT | cadre de l'application, construction |
| [React Native](https://reactnative.dev) | 0.88 | MIT | interface native |
| [React](https://react.dev) / React DOM | 19.3 | MIT | interface |
| [React Navigation](https://reactnavigation.org) (`native`, `native-stack`, `bottom-tabs`) | 7 | MIT | écrans, onglets, liens profonds |
| `expo-camera` | 58 | MIT | lecture du QR code des mémoriaux |
| `expo-location` | 58 | MIT | départ de la marche de la mémoire |
| `expo-document-picker`, `expo-file-system` | 58 | MIT | choix et envoi des pièces d'un témoignage |
| `expo-audio`, `expo-video` | 58 | MIT | lecture des enregistrements de l'espace familles |
| `expo-secure-store` | 58 | MIT | session gardée dans le coffre du téléphone |
| `expo-constants`, `expo-linking`, `expo-splash-screen`, `expo-status-bar` | 58 | MIT | version, liens, démarrage |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | 2.2 | MIT | préférences, brouillons, lecture hors ligne |
| [react-native-svg](https://github.com/software-mansion/react-native-svg) | 15.16 | MIT | carte, drapeau, bougie et jasmin dessinés par le code |
| [react-native-screens](https://github.com/software-mansion/react-native-screens), [safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context) | 4.31 / 5.11 | MIT | navigation native, marges de l'écran |
| [react-native-web](https://necolas.github.io/react-native-web/) | 0.21 | MIT | version navigateur, utilisée pour les vérifications |
| [@expo/vector-icons](https://icons.expo.fyi) (Ionicons) | 15.1 | MIT | icônes |

## Service familles (`family-service/`)

| Composant | Version | Licence | Usage |
|---|---|---|---|
| [Fastify](https://fastify.dev), `@fastify/cors`, `@fastify/multipart` | 5 | MIT | serveur HTTP |
| [Drizzle ORM](https://orm.drizzle.team) | 0.44 | Apache-2.0 | accès à la base |
| [node-postgres (`pg`)](https://node-postgres.com) | 8.23 | MIT | pilote PostgreSQL |
| [zod](https://zod.dev) | 4 | MIT | validation des entrées |
| [sharp](https://sharp.pixelplumbing.com) | 0.34 | Apache-2.0 (embarque [libvips](https://www.libvips.org), LGPL-3.0-or-later, non modifiée) | réencodage des images, suppression des métadonnées |
| [file-type](https://github.com/sindresorhus/file-type) | 21 | MIT | type réel des fichiers reçus |
| [Nodemailer](https://nodemailer.com) | 10 | MIT-0 | envoi des codes par courriel |
| [OTPAuth](https://github.com/hectorm/otpauth) | 9.4 | MIT | double authentification |
| [PostgreSQL](https://www.postgresql.org) | 17 | Licence PostgreSQL | base de données |

## Outils de développement

| Composant | Licence | Usage |
|---|---|---|
| [TypeScript](https://www.typescriptlang.org) | Apache-2.0 | langage |
| [Vitest](https://vitest.dev) | MIT | tests |
| [ESLint](https://eslint.org), `eslint-config-expo` | MIT | analyse du code |
| [PGlite](https://pglite.dev) | Apache-2.0 | PostgreSQL en mémoire pour les tests du service |
| [tsx](https://tsx.is), [Drizzle Kit](https://orm.drizzle.team/kit-docs/overview) | MIT | scripts, migrations |

## Polices

Toutes sous **SIL Open Font License 1.1**, intégrées à l'application (aucun appel à un service de polices).

| Police | Auteur | Usage |
|---|---|---|
| [Reem Kufi](https://fonts.google.com/specimen/Reem+Kufi) | Khaled Hosny, Santiago Orozco | titres |
| [Readex Pro](https://fonts.google.com/specimen/Readex+Pro) | Thomas Jockin, Nadine Chahine | texte courant |
| [Aref Ruqaa](https://fonts.google.com/specimen/Aref+Ruqaa) | Abdullah Aref | citation |
| [Cinzel](https://fonts.google.com/specimen/Cinzel) | Natanael Gama | nom latin (`assets/fonts/cinzel-600.ttf`) |
| [Amiri](https://www.amirifont.org) | Khaled Hosny | mot أثر (`assets/fonts/athar-wordmark.ttf`, sous-ensemble) |

## Données et images

| Élément | Licence | Source |
|---|---|---|
| Contour de la Tunisie et gouvernorats (`lib/tunisia-outline.ts`) | ODbL 1.0 | [geoBoundaries](https://www.geoboundaries.org), jeu gbOpen TUN ADM1 (source : OpenStreetMap), repris du site et simplifié |
| Itinéraires et carte détaillée | ODbL 1.0, © les contributeurs d'OpenStreetMap | ouverts sur [openstreetmap.org](https://www.openstreetmap.org) ou sur le site |
| `assets/demo/flag-crowd.jpg` | — | illustration **générée** avec Google Gemini 3 Pro Image, reprise du site : elle ne montre aucune personne réelle |
| Vers de la page d'accueil | domaine public | Aboul-Qacem Echebbi (1909-1934), « La volonté de vivre », 1933 |
| Noms, biographies, témoignages, messages de démonstration | — | entièrement **fictifs** |

## Assistance par intelligence artificielle

Des assistants de programmation (**Claude** d'Anthropic, **Codex** d'OpenAI) ont servi à écrire une partie du code et de la documentation. **L'équipe doit le déclarer** au titre de la règle d'originalité du hackathon et reste responsable de la relecture. Aucun contenu du registre (biographie, témoignage) n'est produit automatiquement.
