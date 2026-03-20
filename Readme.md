# 🌙 Journal des Rêves

Application mobile React Native permettant de consigner, organiser et retrouver ses rêves.

---

## Installation & lancement

```bash
npm install
npx expo start
```

- `i` → iOS Simulator
- `a` → Android Emulator
- Scanner le QR code → Expo Go

---

## Structure du projet

```
app/
├── (tabs)/
│   ├── index.tsx        # Liste des rêves
│   └── create.tsx       # Création d'un rêve
components/
├── DreamForm.tsx        # Formulaire création / édition
└── DreamList.tsx        # Liste filtrée des rêves
```

---

## Fonctionnalités

- Créer, modifier et supprimer des rêves
- Champs : nom, date, lieu, type, rêve lucide, description
- Clarté du rêve et qualité du sommeil (slider 1-5)
- État émotionnel avant/après le rêve
- Hashtags et personnes présentes
- Filtrer la liste par hashtag ou par personne
- Persistance locale via AsyncStorage (pas de serveur)

---

## Stack technique

| Outil | Usage |
|---|---|
| React Native + Expo | Framework mobile |
| Expo Router | Navigation |
| React Native Paper | Composants UI |
| AsyncStorage | Stockage local |