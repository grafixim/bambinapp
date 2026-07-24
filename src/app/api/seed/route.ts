import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// ============ SEED DATA DEFINITIONS ============

const worldsData = [
  {
    name: 'Hardware City',
    slug: 'hardware-city',
    description: 'Découvre les pièces d\'un ordinateur ! Apprends à connaître l\'écran, le clavier, la souris et bien plus encore.',
    emoji: '🏙️',
    color: '#FF6B6B',
    orderIndex: 0,
    unlockLevel: 1,
  },
  {
    name: 'Internet Galaxy',
    slug: 'internet-galaxy',
    description: 'Explore l\'univers d\'Internet ! Découvre comment les ordinateurs communiquent entre eux dans le monde entier.',
    emoji: '🌐',
    color: '#4D96FF',
    orderIndex: 1,
    unlockLevel: 1,
  },
  {
    name: 'Code Island',
    slug: 'code-island',
    description: 'Apprends à coder comme un vrai programmeur ! Découvre les bases de la programmation avec des activités amusantes.',
    emoji: '💻',
    color: '#6BCB77',
    orderIndex: 2,
    unlockLevel: 2,
  },
  {
    name: 'Cyber Academy',
    slug: 'cyber-academy',
    description: 'Deviens un protecteur d\'Internet ! Apprends à te protéger en ligne et à reconnaître les dangers.',
    emoji: '🛡️',
    color: '#9B59B6',
    orderIndex: 3,
    unlockLevel: 3,
  },
  {
    name: 'AI Lab',
    slug: 'ai-lab',
    description: 'Découvre l\'intelligence artificielle ! Comprends comment les machines apprennent et pensent.',
    emoji: '🤖',
    color: '#FF9A3C',
    orderIndex: 4,
    unlockLevel: 4,
  },
  {
    name: 'Robot Factory',
    slug: 'robot-factory',
    description: 'Construis et programme des robots ! Découvre comment les robots fonctionnent et nous aident au quotidien.',
    emoji: '⚙️',
    color: '#2EC4B6',
    orderIndex: 5,
    unlockLevel: 5,
  },
  {
    name: 'Creator Studio',
    slug: 'creator-studio',
    description: 'Lâche ton imagination ! Crée des images, des sons et des histoires avec les outils numériques.',
    emoji: '🎨',
    color: '#FF85A1',
    orderIndex: 6,
    unlockLevel: 6,
  },
]

// Helper to define activities per world
interface ActivityDef {
  name: string
  description: string
  type: 'quiz' | 'memory' | 'dragdrop' | 'matching' | 'puzzle'
  emoji: string
  difficulty: number
  xpReward: number
  coinsReward: number
  starsMax: number
  minAge: number
  maxAge: number
  orderIndex: number
  questions: {
    question: string
    options: string[]
    correctAnswer: string
    explanation: string
  }[]
}

const activitiesByWorld: Record<string, ActivityDef[]> = {
  'hardware-city': [
    {
      name: 'Les pièces de l\'ordinateur',
      description: 'Identifie les différentes parties d\'un ordinateur !',
      type: 'quiz',
      emoji: '🖥️',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 3,
      maxAge: 7,
      orderIndex: 0,
      questions: [
        {
          question: 'À quoi sert l\'écran d\'un ordinateur ?',
          options: ['Afficher des images et du texte', 'Imprimer des documents', 'Écouter de la musique', 'Téléphoner'],
          correctAnswer: 'Afficher des images et du texte',
          explanation: 'L\'écran affiche tout ce que l\'ordinateur veut te montrer : images, textes, vidéos et jeux !',
        },
        {
          question: 'Quelle pièce sert à taper des lettres ?',
          options: ['La souris', 'Le clavier', 'L\'écran', 'L\'imprimante'],
          correctAnswer: 'Le clavier',
          explanation: 'Le clavier a plein de touches avec des lettres et des chiffres pour écrire !',
        },
        {
          question: 'À quoi sert la souris ?',
          options: ['À manger du fromage', 'À cliquer et naviguer sur l\'écran', 'À écouter de la musique', 'À dessiner des images'],
          correctAnswer: 'À cliquer et naviguer sur l\'écran',
          explanation: 'La souris te permet de cliquer sur les choses à l\'écran et de te déplacer !',
        },
        {
          question: 'Où l\'ordinateur conserve-t-il ses fichiers ?',
          options: ['Sur l\'écran', 'Dans le disque dur', 'Dans le clavier', 'Dans la souris'],
          correctAnswer: 'Dans le disque dur',
          explanation: 'Le disque dur stocke tous tes documents, photos et jeux, comme un grand placard numérique !',
        },
        {
          question: 'Que fait l\'imprimante ?',
          options: ['Elle dessine sur l\'écran', 'Elle imprime des documents sur du papier', 'Elle prend des photos', 'Elle lit des livres'],
          correctAnswer: 'Elle imprime des documents sur du papier',
          explanation: 'L\'imprimante reproduit ce qui est à l\'écran sur une vraie feuille de papier !',
        },
      ],
    },
    {
      name: 'Mémoire : Matériel informatique',
      description: 'Retrouve les paires de pièces d\'ordinateur !',
      type: 'memory',
      emoji: '🧩',
      difficulty: 1,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 3,
      maxAge: 8,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : Écran',
          options: ['Écran', 'Clavier', 'Souris', 'Imprimante'],
          correctAnswer: 'Écran',
          explanation: 'Bravo ! Tu as trouvé la paire de l\'écran !',
        },
        {
          question: 'Trouve la paire : Clavier',
          options: ['Écran', 'Clavier', 'Souris', 'Imprimante'],
          correctAnswer: 'Clavier',
          explanation: 'Super ! Le clavier est bien appairé !',
        },
      ],
    },
    {
      name: 'Construis ton ordinateur',
      description: 'Glisse les pièces au bon endroit pour assembler un ordinateur !',
      type: 'dragdrop',
      emoji: '🔧',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 10,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 2,
      questions: [
        {
          question: 'Place l\'écran sur le bureau',
          options: ['Écran', 'Clavier', 'Souris', 'Unité centrale'],
          correctAnswer: 'Écran',
          explanation: 'L\'écran se place sur le bureau, bien en face de toi !',
        },
        {
          question: 'Place le clavier devant l\'écran',
          options: ['Écran', 'Clavier', 'Souris', 'Unité centrale'],
          correctAnswer: 'Clavier',
          explanation: 'Le clavier se place juste devant l\'écran pour pouvoir taper facilement !',
        },
      ],
    },
    {
      name: 'Devine le périphérique',
      description: 'Devine à quel périphérique correspond chaque description !',
      type: 'quiz',
      emoji: '🔍',
      difficulty: 2,
      xpReward: 12,
      coinsReward: 6,
      starsMax: 3,
      minAge: 5,
      maxAge: 10,
      orderIndex: 3,
      questions: [
        {
          question: 'Je fais du son. Les gamers m\'adorent ! Qui suis-je ?',
          options: ['L\'écran', 'Les enceintes', 'La souris', 'Le clavier'],
          correctAnswer: 'Les enceintes',
          explanation: 'Les enceintes produisent le son de l\'ordinateur : musique, effets spéciaux et voix !',
        },
        {
          question: 'Je ressemble à une souris mais sans pattes. Je clique et je glisse ! Qui suis-je ?',
          options: ['Le clavier', 'Le microphone', 'La souris', 'La webcam'],
          correctAnswer: 'La souris',
          explanation: 'La souris informatique permet de pointer, cliquer et déplacer des éléments à l\'écran !',
        },
        {
          question: 'Je prens des photos et des vidéos. On me place au-dessus de l\'écran. Qui suis-je ?',
          options: ['L\'imprimante', 'Le scanner', 'La webcam', 'Le casque'],
          correctAnswer: 'La webcam',
          explanation: 'La webcam est une petite caméra qui permet de se voir en vidéo lors des appels !',
        },
        {
          question: 'Je scanne des documents papier pour les transformer en fichiers numériques. Qui suis-je ?',
          options: ['L\'imprimante', 'Le scanner', 'La webcam', 'Le microphone'],
          correctAnswer: 'Le scanner',
          explanation: 'Le scanner lit un document papier et le transforme en image sur l\'ordinateur !',
        },
      ],
    },
    // ===== NEW: Les périphériques (quiz) =====
    {
      name: 'Les périphériques',
      description: 'Apprends à reconnaître tous les périphériques d\'un ordinateur !',
      type: 'quiz',
      emoji: '🔌',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 5,
      maxAge: 10,
      orderIndex: 4,
      questions: [
        {
          question: 'Un périphérique d\'entrée, ça sert à :',
          options: ['Afficher des informations', 'Envoyer des données à l\'ordinateur', 'Stocker des fichiers', 'Imprimer'],
          correctAnswer: 'Envoyer des données à l\'ordinateur',
          explanation: 'Un périphérique d\'entrée comme le clavier ou la souris envoie des informations à l\'ordinateur !',
        },
        {
          question: 'Laquelle de ces choses est un périphérique de sortie ?',
          options: ['Le clavier', 'La souris', 'L\'imprimante', 'Le microphone'],
          correctAnswer: 'L\'imprimante',
          explanation: 'L\'imprimante est un périphérique de sortie car elle produit quelque chose (sur papier) à partir de l\'ordinateur !',
        },
        {
          question: 'Qu\'est-ce qu\'un périphérique de stockage ?',
          options: ['Un écran', 'Une clé USB', 'Un haut-parleur', 'Une webcam'],
          correctAnswer: 'Une clé USB',
          explanation: 'Une clé USB stocke des fichiers : c\'est un périphérique de stockage, comme un disque dur portable !',
        },
        {
          question: 'Le casque audio est un périphérique :',
          options: ['D\'entrée seulement', 'De sortie seulement', 'D\'entrée ET de sortie', 'De stockage'],
          correctAnswer: 'De sortie seulement',
          explanation: 'Le casque émet du son, c\'est donc un périphérique de sortie !',
        },
        {
          question: 'Quelle est la différence entre un périphérique et un composant ?',
          options: ['Il n\'y a pas de différence', 'Le composant est à l\'intérieur, le périphérique se branche à l\'extérieur', 'Le périphérique est plus petit', 'Le composant est plus cher'],
          correctAnswer: 'Le composant est à l\'intérieur, le périphérique se branche à l\'extérieur',
          explanation: 'Les composants (processeur, RAM) sont internes. Les périphériques (souris, clavier) se branchent de l\'extérieur !',
        },
      ],
    },
    // ===== NEW: Brancher les câbles (matching) =====
    {
      name: 'Brancher les câbles',
      description: 'Relie chaque câble au bon port de l\'ordinateur !',
      type: 'matching',
      emoji: '🔌',
      difficulty: 2,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 4,
      maxAge: 10,
      orderIndex: 5,
      questions: [
        {
          question: 'Relie : Le câble HDMI se branche sur...',
          options: ['Le port USB', 'Le port HDMI de l\'écran', 'Le port Ethernet', 'Le port audio'],
          correctAnswer: 'Le port HDMI de l\'écran',
          explanation: 'Le câble HDMI transmet l\'image et le son vers l\'écran ou la télévision !',
        },
        {
          question: 'Relie : La souris USB se branche sur...',
          options: ['Le port HDMI', 'Le port USB', 'Le port VGA', 'Le port d\'alimentation'],
          correctAnswer: 'Le port USB',
          explanation: 'La souris se branche sur un port USB, le connecteur rectangulaire plat que tu trouves sur tous les ordinateurs !',
        },
        {
          question: 'Relie : Le câble Ethernet (Internet) se branche sur...',
          options: ['Le port USB', 'Le port HDMI', 'Le port réseau (RJ45)', 'Le port audio'],
          correctAnswer: 'Le port réseau (RJ45)',
          explanation: 'Le câble Ethernet se branche sur le port réseau pour avoir Internet par câble !',
        },
        {
          question: 'Relie : Le casque audio se branche sur...',
          options: ['Le port USB', 'Le port HDMI', 'Le port réseau', 'Le port audio (jack)'],
          correctAnswer: 'Le port audio (jack)',
          explanation: 'Le casque se branche sur le port audio, souvent reconnaissable à son petit trou rond avec un symbole de casque !',
        },
        {
          question: 'Relie : Le câble d\'alimentation se branche sur...',
          options: ['Le port USB', 'Le port HDMI', 'Le port d\'alimentation de l\'ordinateur', 'Le port Ethernet'],
          correctAnswer: 'Le port d\'alimentation de l\'ordinateur',
          explanation: 'Le câble d\'alimentation fournit l\'électricité nécessaire pour faire fonctionner l\'ordinateur !',
        },
      ],
    },
    // ===== NEW: Devine le mot (puzzle) =====
    {
      name: 'Devine le mot : Matériel',
      description: 'Remets les lettres dans le bon ordre pour trouver les mots !',
      type: 'puzzle',
      emoji: '🔤',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 4,
      maxAge: 10,
      orderIndex: 6,
      questions: [
        {
          question: 'Je suis l\'écran de l\'ordinateur, le moniteur...',
          options: ['Moniteur', 'Écran', 'Clavier', 'Souris'],
          correctAnswer: 'Moniteur',
          explanation: 'Le moniteur est le nom technique de l\'écran d\'ordinateur !',
        },
        {
          question: 'Je stocke toutes les données, le disque...',
          options: ['Clavier', 'Dur', 'Disque', 'Écran'],
          correctAnswer: 'Disque dur',
          explanation: 'Le disque dur conserve tes fichiers, tes photos et tes jeux en sécurité !',
        },
        {
          question: 'Je relie les appareils entre eux, je suis le...',
          options: ['Routeur', 'Câble', 'Souris', 'Clavier'],
          correctAnswer: 'Routeur',
          explanation: 'Le routeur distribue Internet à tous tes appareils à la maison !',
        },
        {
          question: 'Je tape du texte avec mes touches, je suis le...',
          options: ['Souris', 'Clavier', 'Écran', 'Imprimante'],
          correctAnswer: 'Clavier',
          explanation: 'Le clavier a plein de touches avec des lettres et des chiffres !',
        },
        {
          question: 'Je transforme les documents numériques en papier, l\'...',
          options: ['Imprimante', 'Écran', 'Clavier', 'Souris'],
          correctAnswer: 'Imprimante',
          explanation: 'L\'imprimante reproduit ce qui est à l\'écran sur une vraie feuille de papier !',
        },
      ],
    },
  ],
  'internet-galaxy': [
    {
      name: 'Qu\'est-ce qu\'Internet ?',
      description: 'Découvre ce qu\'est Internet et comment ça fonctionne !',
      type: 'quiz',
      emoji: '🌍',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 3,
      maxAge: 8,
      orderIndex: 0,
      questions: [
        {
          question: 'Internet, c\'est :',
          options: ['Un grand réseau d\'ordinateurs connectés', 'Un seul gros ordinateur', 'Un jeu vidéo', 'Une télévision'],
          correctAnswer: 'Un grand réseau d\'ordinateurs connectés',
          explanation: 'Internet est un immense réseau qui relie des millions d\'ordinateurs dans le monde entier !',
        },
        {
          question: 'Comment s\'appelle l\'adresse d\'un site web ?',
          options: ['Un numéro de téléphone', 'Une adresse URL', 'Un code postal', 'Un mot de passe'],
          correctAnswer: 'Une adresse URL',
          explanation: 'L\'URL est l\'adresse d\'un site web, comme www.kidtech.com par exemple !',
        },
        {
          question: 'Qui a inventé le World Wide Web ?',
          options: ['Albert Einstein', 'Tim Berners-Lee', 'Thomas Edison', 'Léonard de Vinci'],
          correctAnswer: 'Tim Berners-Lee',
          explanation: 'Tim Berners-Lee a inventé le Web en 1989 pour partager des informations facilement !',
        },
        {
          question: 'Que fait un navigateur web ?',
          options: ['Il cherche des trésors', 'Il affiche les sites web', 'Il imprime des pages', 'Il envoie des emails'],
          correctAnswer: 'Il affiche les sites web',
          explanation: 'Un navigateur comme Chrome ou Firefox affiche les pages web pour que tu puisses les voir !',
        },
        {
          question: 'À quoi sert Wi-Fi ?',
          options: ['À faire du café', 'À se connecter à Internet sans fil', 'À charger une batterie', 'À écouter la radio'],
          correctAnswer: 'À se connecter à Internet sans fil',
          explanation: 'Le Wi-Fi permet de se connecter à Internet sans brancher de câble !',
        },
      ],
    },
    {
      name: 'Mémoire : Protocoles web',
      description: 'Retrouve les paires liées à Internet !',
      type: 'memory',
      emoji: '🔗',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : HTTP',
          options: ['HTTP', 'HTTPS', 'FTP', 'SMTP'],
          correctAnswer: 'HTTP',
          explanation: 'HTTP est le protocole qui permet de charger les pages web !',
        },
        {
          question: 'Trouve la paire : Email',
          options: ['Email', 'Chat', 'Vidéo', 'Musique'],
          correctAnswer: 'Email',
          explanation: 'L\'email est un moyen de communiquer sur Internet !',
        },
      ],
    },
    {
      name: 'Connecte les ordinateurs',
      description: 'Relie les ordinateurs entre eux pour créer un réseau !',
      type: 'dragdrop',
      emoji: '📡',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 10,
      starsMax: 3,
      minAge: 5,
      maxAge: 10,
      orderIndex: 2,
      questions: [
        {
          question: 'Place le routeur au centre du réseau',
          options: ['Routeur', 'Ordinateur', 'Téléphone', 'Tablette'],
          correctAnswer: 'Routeur',
          explanation: 'Le routeur est au centre car il connecte tous les appareils entre eux !',
        },
        {
          question: 'Connecte l\'ordinateur au routeur',
          options: ['Routeur', 'Câble réseau', 'Wi-Fi', 'Switch'],
          correctAnswer: 'Câble réseau',
          explanation: 'Le câble réseau relie physiquement l\'ordinateur au routeur !',
        },
      ],
    },
    {
      name: 'Les moteurs de recherche',
      description: 'Apprends à chercher des informations sur Internet !',
      type: 'quiz',
      emoji: '🔎',
      difficulty: 2,
      xpReward: 12,
      coinsReward: 6,
      starsMax: 3,
      minAge: 5,
      maxAge: 10,
      orderIndex: 3,
      questions: [
        {
          question: 'Qu\'est-ce qu\'un moteur de recherche ?',
          options: ['Un moteur de voiture', 'Un outil pour trouver des pages web', 'Un jeu de course', 'Une machine à fabriquer'],
          correctAnswer: 'Un outil pour trouver des pages web',
          explanation: 'Un moteur de recherche comme Google aide à trouver des informations sur le web !',
        },
        {
          question: 'Comment faire une bonne recherche sur Internet ?',
          options: ['Écrire un seul mot', 'Utiliser des mots précis et simples', 'Écrire très vite', 'Cliquer partout au hasard'],
          correctAnswer: 'Utiliser des mots précis et simples',
          explanation: 'Plus tes mots de recherche sont précis, meilleurs seront les résultats !',
        },
        {
          question: 'Peut-on tout croire sur Internet ?',
          options: ['Oui, tout est vrai', 'Non, il faut vérifier les sources', 'Seulement les vidéos', 'Seulement les images'],
          correctAnswer: 'Non, il faut vérifier les sources',
          explanation: 'Toutes les informations sur Internet ne sont pas vraies. Il faut toujours vérifier !',
        },
        {
          question: 'Que signifie "www" au début d\'une adresse web ?',
          options: ['Wonderful World Web', 'World Wide Web', 'We Want Widgets', 'Wild Wild West'],
          correctAnswer: 'World Wide Web',
          explanation: 'WWW veut dire World Wide Web, la "toile mondiale" qui relie tous les sites !',
        },
      ],
    },
    // ===== NEW: Les navigateurs web (quiz) =====
    {
      name: 'Les navigateurs web',
      description: 'Découvre les différents navigateurs et leur fonctionnement !',
      type: 'quiz',
      emoji: '🌐',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 4,
      questions: [
        {
          question: 'Quel est le rôle d\'un navigateur web ?',
          options: ['Créer des sites web', 'Afficher et naviguer sur les sites web', 'Héberger des sites web', 'Bloquer Internet'],
          correctAnswer: 'Afficher et naviguer sur les sites web',
          explanation: 'Le navigateur (comme Chrome, Firefox, Safari) est ton véhicule pour voyager sur le web !',
        },
        {
          question: 'Lequel de ces éléments est un navigateur web ?',
          options: ['Google (moteur de recherche)', 'Google Chrome', 'Windows', 'YouTube'],
          correctAnswer: 'Google Chrome',
          explanation: 'Chrome est un navigateur. Google est un moteur de recherche qu\'on utilise DANS un navigateur !',
        },
        {
          question: 'À quoi servent les onglets dans un navigateur ?',
          options: ['À fermer le navigateur', 'À ouvrir plusieurs pages en même temps', 'À imprimer', 'À télécharger'],
          correctAnswer: 'À ouvrir plusieurs pages en même temps',
          explanation: 'Les onglets permettent d\'avoir plusieurs sites ouverts simultanément dans la même fenêtre !',
        },
        {
          question: 'Que fait le bouton "retour" du navigateur ?',
          options: ['Il ferme le site', 'Il retourne à la page précédente', 'Il efface l\'historique', 'Il quitte le navigateur'],
          correctAnswer: 'Il retourne à la page précédente',
          explanation: 'Le bouton retour (la flèche ←) te ramène à la page que tu visitais juste avant !',
        },
        {
          question: 'Le mode "navigation privée" sert à :',
          options: ['Naviguer plus vite', 'Ne pas enregistrer l\'historique de navigation', 'Bloquer les virus', 'Télécharger gratuitement'],
          correctAnswer: 'Ne pas enregistrer l\'historique de navigation',
          explanation: 'La navigation privée ne sauvegarde pas ton historique, tes cookies ou tes données de formulaire !',
        },
      ],
    },
    // ===== NEW: Rechercher en ligne (dragdrop) =====
    {
      name: 'Rechercher en ligne',
      description: 'Classe les bonnes pratiques de recherche sur Internet !',
      type: 'dragdrop',
      emoji: '🔎',
      difficulty: 3,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 5,
      questions: [
        {
          question: 'Étape 1 : Pour chercher "les planètes du système solaire", tape...',
          options: ['planètes système solaire', 'xyz abcd efgh', 'a', 'bonjour'],
          correctAnswer: 'planètes système solaire',
          explanation: 'Utilise des mots-clés précis pour trouver exactement ce que tu cherches !',
        },
        {
          question: 'Étape 2 : Parmi ces résultats, lequel est le plus fiable ?',
          options: ['Un blog personnel sans source', 'Le site d\'un observatoire astronomique', 'Un commentaire YouTube', 'Un tweet'],
          correctAnswer: 'Le site d\'un observatoire astronomique',
          explanation: 'Les sites officiels et les institutions sont plus fiables que les blogs ou les réseaux sociaux !',
        },
        {
          question: 'Étape 3 : Comment vérifier si l\'information est vraie ?',
          options: ['La croire directement', 'Comparer avec d\'autres sources fiables', 'Demander à un inconnu', 'Ignorer et passer'],
          correctAnswer: 'Comparer avec d\'autres sources fiables',
          explanation: 'Toujours croiser les informations avec plusieurs sources fiables pour vérifier leur exactitude !',
        },
        {
          question: 'Étape 4 : Que faire si tu trouves une information fausse ?',
          options: ['La partager quand même', 'La signaler et ne pas la diffuser', 'La modifier', 'L\'ignorer'],
          correctAnswer: 'La signaler et ne pas la diffuser',
          explanation: 'Si tu repères une fausse information, ne la partage pas et signale-la si possible !',
        },
      ],
    },
  ],
  'code-island': [
    {
      name: 'Les bases du code',
      description: 'Découvre ce qu\'est le code informatique !',
      type: 'quiz',
      emoji: '📝',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 0,
      questions: [
        {
          question: 'Le code informatique, c\'est :',
          options: ['Un langage secret', 'Des instructions données à l\'ordinateur', 'Une recette de cuisine', 'Une partition de musique'],
          correctAnswer: 'Des instructions données à l\'ordinateur',
          explanation: 'Le code est comme une recette : il dit à l\'ordinateur exactement ce qu\'il doit faire !',
        },
        {
          question: 'Comment s\'appelle quelqu\'un qui écrit du code ?',
          options: ['Un professeur', 'Un programmeur', 'Un artiste', 'Un pilote'],
          correctAnswer: 'Un programmeur',
          explanation: 'Un programmeur (ou développeur) écrit du code pour créer des programmes informatiques !',
        },
        {
          question: 'Un algorithme, c\'est :',
          options: ['Un type de musique', 'Une suite d\'instructions pour résoudre un problème', 'Un jeu de cartes', 'Un animal'],
          correctAnswer: 'Une suite d\'instructions pour résoudre un problème',
          explanation: 'Un algorithme est comme une recette pas-à-pas qui explique comment résoudre un problème !',
        },
        {
          question: 'Qu\'est-ce qu\'un "bug" en informatique ?',
          options: ['Un insecte dans l\'ordinateur', 'Une erreur dans le code', 'Un nouveau programme', 'Un accessoire'],
          correctAnswer: 'Une erreur dans le code',
          explanation: 'Un bug est une erreur dans le code qui fait mal fonctionner le programme !',
        },
        {
          question: 'Comment corrige-t-on un bug ?',
          options: ['En éteignant l\'ordinateur', 'En trouvant et corrigeant l\'erreur dans le code', 'En achetant un nouveau programme', 'En tapant plus fort sur le clavier'],
          correctAnswer: 'En trouvant et corrigeant l\'erreur dans le code',
          explanation: 'Pour corriger un bug, le programmeur lit le code, trouve l\'erreur et la corrige !',
        },
      ],
    },
    {
      name: 'Mémoire : Les langages de code',
      description: 'Retrouve les paires de langages de programmation !',
      type: 'memory',
      emoji: '🃏',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 5,
      maxAge: 10,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : Python',
          options: ['Python', 'JavaScript', 'Scratch', 'HTML'],
          correctAnswer: 'Python',
          explanation: 'Python est un langage de programmation très populaire et facile à apprendre !',
        },
        {
          question: 'Trouve la paire : Scratch',
          options: ['Python', 'JavaScript', 'Scratch', 'HTML'],
          correctAnswer: 'Scratch',
          explanation: 'Scratch est un langage visuel créé pour apprendre à programmer en s\'amusant !',
        },
      ],
    },
    {
      name: 'Construis un algorithme',
      description: 'Place les instructions dans le bon ordre !',
      type: 'dragdrop',
      emoji: '🧱',
      difficulty: 2,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 2,
      questions: [
        {
          question: 'Étape 1 : Comment faire un sandwich ?',
          options: ['Prendre deux tranches de pain', 'Ajouter la garniture', 'Refermer le sandwich', 'Manger'],
          correctAnswer: 'Prendre deux tranches de pain',
          explanation: 'D\'abord, il faut prendre les ingrédients de base : deux tranches de pain !',
        },
        {
          question: 'Étape 2 : Que faire après avoir pris le pain ?',
          options: ['Prendre deux tranches de pain', 'Ajouter la garniture', 'Refermer le sandwich', 'Manger'],
          correctAnswer: 'Ajouter la garniture',
          explanation: 'Ensuite, on ajoute ce qu\'on aime à l\'intérieur du sandwich !',
        },
      ],
    },
    {
      name: 'Les boucles et les conditions',
      description: 'Découvre les boucles et les conditions en programmation !',
      type: 'quiz',
      emoji: '🔄',
      difficulty: 3,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 3,
      questions: [
        {
          question: 'Une boucle "pour" (for), ça veut dire :',
          options: ['Faire quelque chose une seule fois', 'Répéter quelque chose plusieurs fois', 'Arrêter le programme', 'Effacer tout'],
          correctAnswer: 'Répéter quelque chose plusieurs fois',
          explanation: 'Une boucle répète une action plusieurs fois, comme quand tu comptes de 1 à 10 !',
        },
        {
          question: 'Si... Alors... Sinon, c\'est :',
          options: ['Une boucle', 'Une condition', 'Une variable', 'Une fonction'],
          correctAnswer: 'Une condition',
          explanation: 'Une condition permet de choisir : "SI il pleut ALORS prends un parapluie, SINON sors sans !"',
        },
        {
          question: 'Qu\'est-ce qu\'une variable ?',
          options: ['Un type de jeu', 'Une boîte qui stocke une valeur', 'Un insecte', 'Un outil'],
          correctAnswer: 'Une boîte qui stocke une valeur',
          explanation: 'Une variable est comme une boîte étiquetée qui contient une information !',
        },
        {
          question: 'Que fait l\'instruction "print" ?',
          options: ['Elle imprime sur papier', 'Elle affiche du texte à l\'écran', 'Elle efface tout', 'Elle ferme le programme'],
          correctAnswer: 'Elle affiche du texte à l\'écran',
          explanation: 'L\'instruction "print" affiche un message à l\'écran, comme "Bonjour !" par exemple !',
        },
      ],
    },
    // ===== NEW: Les boucles (quiz) =====
    {
      name: 'Les boucles',
      description: 'Maîtrise les boucles en programmation !',
      type: 'quiz',
      emoji: '🔁',
      difficulty: 3,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 7,
      maxAge: 12,
      orderIndex: 4,
      questions: [
        {
          question: 'Quelle boucle s\'utilise quand on ne sait pas combien de fois répéter ?',
          options: ['La boucle "pour" (for)', 'La boucle "tant que" (while)', 'La boucle "si" (if)', 'La boucle "sinon" (else)'],
          correctAnswer: 'La boucle "tant que" (while)',
          explanation: 'La boucle "while" continue tant qu\'une condition est vraie, parfait quand on ne connaît pas le nombre exact de répétitions !',
        },
        {
          question: 'Si une boucle ne s\'arrête jamais, on appelle ça :',
          options: ['Une boucle parfaite', 'Une boucle infinie (ça plante !)', 'Une boucle rapide', 'Une boucle magique'],
          correctAnswer: 'Une boucle infinie (ça plante !)',
          explanation: 'Une boucle infinie ne s\'arrête jamais et peut bloquer le programme. Il faut toujours une condition d\'arrêt !',
        },
        {
          question: 'Combien de fois la boucle "pour i de 1 à 5" s\'exécute-t-elle ?',
          options: ['4 fois', '5 fois', '6 fois', '1 fois'],
          correctAnswer: '5 fois',
          explanation: 'La boucle s\'exécute pour i=1, i=2, i=3, i=4 et i=5, donc 5 fois au total !',
        },
        {
          question: 'À quoi sert "break" dans une boucle ?',
          options: ['À casser l\'ordinateur', 'À sortir de la boucle immédiatement', 'À recommencer la boucle', 'À accélérer la boucle'],
          correctAnswer: 'À sortir de la boucle immédiatement',
          explanation: '"break" permet de sortir d\'une boucle avant qu\'elle ne soit terminée !',
        },
        {
          question: 'Laquelle de ces actions est un bon exemple de boucle ?',
          options: ['Manger une pomme', 'Compter de 1 à 100', 'Dormir', 'Regarder la télé'],
          correctAnswer: 'Compter de 1 à 100',
          explanation: 'Compter de 1 à 100, c\'est répéter la même action (ajouter 1) 100 fois. C\'est une boucle !',
        },
      ],
    },
    // ===== NEW: Debugger un programme (memory) =====
    {
      name: 'Debugger un programme',
      description: 'Retrouve les paires de bugs et leurs solutions !',
      type: 'memory',
      emoji: '🐛',
      difficulty: 3,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 7,
      maxAge: 12,
      orderIndex: 5,
      questions: [
        {
          question: 'Trouve la paire : Erreur de syntaxe',
          options: ['Erreur de syntaxe', 'Erreur de logique', 'Boucle infinie', 'Variable manquante'],
          correctAnswer: 'Erreur de syntaxe',
          explanation: 'Une erreur de syntaxe est une faute d\'orthographe dans le code, comme un mot mal écrit !',
        },
        {
          question: 'Trouve la paire : Erreur de logique',
          options: ['Erreur de syntaxe', 'Erreur de logique', 'Boucle infinie', 'Variable manquante'],
          correctAnswer: 'Erreur de logique',
          explanation: 'Une erreur de logique donne un mauvais résultat même si le code est correctement écrit !',
        },
        {
          question: 'Trouve la paire : Boucle infinie',
          options: ['Erreur de syntaxe', 'Erreur de logique', 'Boucle infinie', 'Variable manquante'],
          correctAnswer: 'Boucle infinie',
          explanation: 'Une boucle infinie se répète sans jamais s\'arrêter à cause d\'une mauvaise condition !',
        },
        {
          question: 'Trouve la paire : Variable manquante',
          options: ['Erreur de syntaxe', 'Erreur de logique', 'Boucle infinie', 'Variable manquante'],
          correctAnswer: 'Variable manquante',
          explanation: 'Une variable manquante provoque une erreur quand le programme essaie de l\'utiliser sans qu\'elle existe !',
        },
      ],
    },
    // ===== NEW: Devine le mot : Code (puzzle) =====
    {
      name: 'Devine le mot : Code',
      description: 'Remets les lettres dans le bon ordre pour trouver les mots de programmation !',
      type: 'puzzle',
      emoji: '🧩',
      difficulty: 2,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 6,
      questions: [
        {
          question: 'Une erreur dans le code, c\'est un...',
          options: ['Bug', 'Code', 'Donnée', 'Fichier'],
          correctAnswer: 'Bug',
          explanation: 'Un bug est une erreur dans le code qui fait mal fonctionner le programme !',
        },
        {
          question: 'Un ensemble d\'instructions pas-à-pas pour résoudre un problème, c\'est un...',
          options: ['Tableau', 'Algorithme', 'Programme', 'Variable'],
          correctAnswer: 'Algorithme',
          explanation: 'Un algorithme est une recette d\'instructions que l\'ordinateur suit pour résoudre un problème !',
        },
        {
          question: 'On répète une action plusieurs fois avec une...',
          options: ['Variable', 'Condition', 'Boucle', 'Fonction'],
          correctAnswer: 'Boucle',
          explanation: 'La boucle permet de répéter une instruction plusieurs fois automatiquement !',
        },
        {
          question: 'Une boîte qui stocke une valeur en programmation, c\'est une...',
          options: ['Donnée', 'Variable', 'Classe', 'Méthode'],
          correctAnswer: 'Variable',
          explanation: 'Une variable est comme une boîte étiquetée qui contient une information !',
        },
        {
          question: 'Celui qui écrit du code informatique est un...',
          options: ['Professeur', 'Artiste', 'Programmeur', 'Scientifique'],
          correctAnswer: 'Programmeur',
          explanation: 'Un programmeur écrit des instructions que l\'ordinateur peut comprendre et exécuter !',
        },
      ],
    },
  ],
  'cyber-academy': [
    {
      name: 'Sécurité en ligne',
      description: 'Apprends à rester en sécurité sur Internet !',
      type: 'quiz',
      emoji: '🔐',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 0,
      questions: [
        {
          question: 'Un bon mot de passe doit être :',
          options: ['Court comme "1234"', 'Long et difficile à deviner', 'Le même partout', 'Ton nom'],
          correctAnswer: 'Long et difficile à deviner',
          explanation: 'Un bon mot de passe est long, mélange lettres et chiffres, et n\'est pas facile à deviner !',
        },
        {
          question: 'Si un inconnu te demande ton nom sur Internet, tu dois :',
          options: ['Lui donner', 'Ne jamais donner tes informations personnelles', 'Lui donner ton âge seulement', 'Ignorer et continuer'],
          correctAnswer: 'Ne jamais donner tes informations personnelles',
          explanation: 'Ne donne JAMAIS tes informations personnelles à un inconnu en ligne !',
        },
        {
          question: 'Un lien bizarre dans un email, ça peut être :',
          options: ['Un cadeau', 'Un piège (phishing)', 'Une blague', 'Un jeu'],
          correctAnswer: 'Un piège (phishing)',
          explanation: 'Le phishing est une arnaque où on te piège en cliquant sur un lien dangereux !',
        },
        {
          question: 'Le cadenas vert à côté d\'une adresse web veut dire :',
          options: ['Le site est lent', 'Le site est sécurisé', 'Le site est fermé', 'Le site est gratuit'],
          correctAnswer: 'Le site est sécurisé',
          explanation: 'Le petit cadenas 🔒 veut dire que tes données sont protégées sur ce site !',
        },
        {
          question: 'Que faire si tu vois quelque chose qui te fait peur sur Internet ?',
          options: ['Continuer à regarder', 'En parler à un adulte de confiance', 'Montrer à tous tes amis', 'Rien du tout'],
          correctAnswer: 'En parler à un adulte de confiance',
          explanation: 'Toujours en parler à un parent ou un adulte de confiance si quelque chose te tracasse en ligne !',
        },
      ],
    },
    {
      name: 'Mémoire : Mots de passe sûrs',
      description: 'Retrouve les paires de bonnes pratiques de sécurité !',
      type: 'memory',
      emoji: '🔑',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : Mot de passe',
          options: ['Mot de passe', 'Verrouillage', 'Antivirus', 'Mise à jour'],
          correctAnswer: 'Mot de passe',
          explanation: 'Le mot de passe est la première protection de tes comptes en ligne !',
        },
        {
          question: 'Trouve la paire : Verrouillage',
          options: ['Mot de passe', 'Verrouillage', 'Antivirus', 'Mise à jour'],
          correctAnswer: 'Verrouillage',
          explanation: 'Le verrouillage empêche les autres d\'accéder à ton appareil !',
        },
      ],
    },
    {
      name: 'Protège ton profil',
      description: 'Glisse les bonnes pratiques pour sécuriser tes comptes !',
      type: 'dragdrop',
      emoji: '🛡️',
      difficulty: 2,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 2,
      questions: [
        {
          question: 'Ajoute un mot de passe fort',
          options: ['Mot de passe "123456"', 'Mot de passe "Dragon!2024"', 'Pas de mot de passe', 'Mot de passe "password"'],
          correctAnswer: 'Mot de passe "Dragon!2024"',
          explanation: 'Un mot de passe fort mélange lettres, chiffres et symboles comme "Dragon!2024" !',
        },
        {
          question: 'Choisis la bonne action face à un email suspect',
          options: ['Ouvrir le lien', 'Supprimer l\'email', 'Répondre à l\'expéditeur', 'Partager avec des amis'],
          correctAnswer: 'Supprimer l\'email',
          explanation: 'Face à un email suspect, il faut le supprimer sans cliquer sur aucun lien !',
        },
      ],
    },
    {
      name: 'Les cybermenaces',
      description: 'Découvre les dangers d\'Internet et comment s\'en protéger !',
      type: 'quiz',
      emoji: '⚠️',
      difficulty: 3,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 7,
      maxAge: 12,
      orderIndex: 3,
      questions: [
        {
          question: 'Un virus informatique, c\'est :',
          options: ['Un vrai virus qui rend malade', 'Un programme malveillant qui abîme l\'ordinateur', 'Un jeu amusant', 'Un outil utile'],
          correctAnswer: 'Un programme malveillant qui abîme l\'ordinateur',
          explanation: 'Un virus informatique est un mauvais programme qui peut abîmer tes fichiers et ton ordinateur !',
        },
        {
          question: 'Un antivirus, ça sert à :',
          options: ['Guérir un rhume', 'Protéger l\'ordinateur des virus', 'Accélérer Internet', 'Télécharger des jeux'],
          correctAnswer: 'Protéger l\'ordinateur des virus',
          explanation: 'L\'antivirus détecte et supprime les programmes dangereux pour protéger ton ordinateur !',
        },
        {
          question: 'Le cyberharcèlement, c\'est :',
          options: ['Faire des blagues en ligne', 'Intimider ou menacer quelqu\'un sur Internet', 'Jouer avec des amis', 'Envoyer des messages gentils'],
          correctAnswer: 'Intimider ou menacer quelqu\'un sur Internet',
          explanation: 'Le cyberharcèlement est quand on utilise Internet pour embêter ou faire peur à quelqu\'un. C\'est grave !',
        },
      ],
    },
    // ===== NEW: Les mots de passe (quiz) =====
    {
      name: 'Les mots de passe',
      description: 'Apprends à créer et gérer des mots de passe sécurisés !',
      type: 'quiz',
      emoji: '🔐',
      difficulty: 2,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 4,
      questions: [
        {
          question: 'Un mot de passe fort doit contenir au minimum :',
          options: ['3 caractères', '8 caractères avec des lettres et chiffres', 'Ton prénom', 'Ton année de naissance'],
          correctAnswer: '8 caractères avec des lettres et chiffres',
          explanation: 'Un bon mot de passe fait au moins 8 caractères et mélange des lettres, chiffres et symboles !',
        },
        {
          question: 'Pourquoi ne faut-il pas utiliser le même mot de passe partout ?',
          options: ['C\'est trop compliqué', 'Si un site est piraté, tous tes comptes sont en danger', 'C\'est interdit', 'Ça ne marche pas'],
          correctAnswer: 'Si un site est piraté, tous tes comptes sont en danger',
          explanation: 'Si tu utilises le même mot de passe partout, un seul piratage peut compromettre tous tes comptes !',
        },
        {
          question: 'Qu\'est-ce qu\'un gestionnaire de mots de passe ?',
          options: ['Un voleur de mots de passe', 'Un outil qui stocke tes mots de passe en sécurité', 'Un nouveau jeu', 'Un antivirus'],
          correctAnswer: 'Un outil qui stocke tes mots de passe en sécurité',
          explanation: 'Un gestionnaire de mots de passe garde tous tes mots de passe cryptés et t\'aide à créer des mots de passe forts !',
        },
        {
          question: 'L\'authentification à deux facteurs (2FA), c\'est :',
          options: ['Un double mot de passe', 'Un code supplémentaire envoyé sur ton téléphone en plus du mot de passe', 'Deux comptes différents', 'Un antivirus'],
          correctAnswer: 'Un code supplémentaire envoyé sur ton téléphone en plus du mot de passe',
          explanation: 'La 2FA ajoute une couche de sécurité : même si quelqu\'un a ton mot de passe, il lui faut aussi ton téléphone !',
        },
        {
          question: 'Quel est le pire mot de passe possible ?',
          options: ['MonChienPréféré2024!', '123456', 'BleuRoseSoleil88', 'Xk$9mP!qz2'],
          correctAnswer: '123456',
          explanation: '"123456" est le mot de passe le plus utilisé au monde et le plus facile à deviner. Jamais utiliser des suites simples !',
        },
      ],
    },
    // ===== NEW: Phishing: Attention ! (dragdrop) =====
    {
      name: 'Phishing : Attention !',
      description: 'Identifie les signes de phishing et protège-toi !',
      type: 'dragdrop',
      emoji: '🎣',
      difficulty: 3,
      xpReward: 22,
      coinsReward: 14,
      starsMax: 3,
      minAge: 7,
      maxAge: 12,
      orderIndex: 5,
      questions: [
        {
          question: 'Un email te dit "Tu as gagné 1 million € !" Que dois-tu faire ?',
          options: ['Cliquer sur le lien pour réclamer', 'Supprimer l\'email, c\'est du phishing', 'Répondre avec tes coordonnées', 'Le transférer à tes amis'],
          correctAnswer: 'Supprimer l\'email, c\'est du phishing',
          explanation: 'Les emails promettant des gains sont presque toujours des arnaques ! Ne clique jamais !',
        },
        {
          question: 'Quel signe indique qu\'un site web pourrait être faux ?',
          options: ['Il a beaucoup de couleurs', 'L\'adresse commence par "http://" au lieu de "https://"', 'Il y a des images', 'Il est en français'],
          correctAnswer: 'L\'adresse commence par "http://" au lieu de "https://"',
          explanation: 'Un site sécurisé utilise "https://" avec un cadenas. "http://" sans "s" signifie que la connexion n\'est pas sécurisée !',
        },
        {
          question: 'Un message demande ton mot de passe "pour vérification". C\'est :',
          options: ['Normal, ça arrive souvent', 'Du phishing, personne de sérieux ne demande ton mot de passe', 'Une mise à jour de sécurité', 'Un test du site'],
          correctAnswer: 'Du phishing, personne de sérieux ne demande ton mot de passe',
          explanation: 'AUCUN service sérieux ne te demandera ton mot de passe par email ou message !',
        },
        {
          question: 'Tu reçois un email avec des fautes d\'orthographe qui demande des infos personnelles. C\'est probablement :',
          options: ['Un email professionnel', 'Une tentative de phishing', 'Un jeu', 'Un devoir'],
          correctAnswer: 'Une tentative de phishing',
          explanation: 'Les fautes d\'orthographe sont un signe courant de phishing. Les entreprises sérieuses relisent leurs emails !',
        },
      ],
    },
    // ===== NEW: Devine le mot : Cybersécurité (puzzle) =====
    {
      name: 'Devine le mot : Sécurité',
      description: 'Remets les lettres dans le bon ordre pour trouver les mots de cybersécurité !',
      type: 'puzzle',
      emoji: '🔒',
      difficulty: 2,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 6,
      questions: [
        {
          question: 'Un programme malveillant qui abîme l\'ordinateur, un...',
          options: ['Virus', 'Bug', 'Code', 'Fichier'],
          correctAnswer: 'Virus',
          explanation: 'Un virus informatique est un mauvais programme qui peut abîmer tes fichiers !',
        },
        {
          question: 'Un programme qui protège l\'ordinateur des virus, un...',
          options: ['Pare-feu', 'Antivirus', 'Firewall', 'Cryptage'],
          correctAnswer: 'Antivirus',
          explanation: 'L\'antivirus détecte et supprime les programmes dangereux !',
        },
        {
          question: 'Un mot secret pour protéger ton compte, un mot de...',
          options: ['Passe', 'Code', 'Clé', 'Verrou'],
          correctAnswer: 'Passe',
          explanation: 'Le mot de passe est ta première protection pour tes comptes en ligne !',
        },
        {
          question: 'Quand on utilise Internet pour embêter quelqu\'un, c\'est du cyber...',
          options: ['Jeu', 'Harcèlement', 'Code', 'Piratage'],
          correctAnswer: 'Harcèlement',
          explanation: 'Le cyberharcèlement est grave : utiliser Internet pour faire peur à quelqu\'un n\'est jamais acceptable !',
        },
      ],
    },
  ],
  'ai-lab': [
    {
      name: 'Qu\'est-ce que l\'IA ?',
      description: 'Découvre l\'intelligence artificielle !',
      type: 'quiz',
      emoji: '🧠',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 0,
      questions: [
        {
          question: 'L\'intelligence artificielle (IA), c\'est :',
          options: ['Un robot qui pense comme un humain', 'Un programme qui apprend et prend des décisions', 'Un jeu vidéo', 'Un ordinateur normal'],
          correctAnswer: 'Un programme qui apprend et prend des décisions',
          explanation: 'L\'IA est un programme informatique capable d\'apprendre et de prendre des décisions !',
        },
        {
          question: 'L\'IA peut apprendre à :',
          options: ['Seule, sans données', 'Reconnaître des images et des mots', 'Devenir humaine', 'Résoudre tous les problèmes'],
          correctAnswer: 'Reconnaître des images et des mots',
          explanation: 'L\'IA peut apprendre à reconnaître des images, comprendre des mots, et bien d\'autres choses !',
        },
        {
          question: 'Où utilisons-nous l\'IA au quotidien ?',
          options: ['Nulle part', 'Dans les assistants vocaux et les recommandations', 'Seulement dans les laboratoires', 'Dans les jouets seulement'],
          correctAnswer: 'Dans les assistants vocaux et les recommandations',
          explanation: 'On utilise l\'IA partout : assistants vocaux, YouTube, traduction automatique et même les jeux vidéo !',
        },
        {
          question: 'L\'IA peut-elle remplacer les humains ?',
          options: ['Oui, complètement', 'Non, elle est un outil qui nous aide', 'Oui, dans tous les domaines', 'C\'est déjà fait'],
          correctAnswer: 'Non, elle est un outil qui nous aide',
          explanation: 'L\'IA est un outil puissant mais elle ne peut pas remplacer la créativité et les émotions humaines !',
        },
        {
          question: 'Le machine learning, c\'est :',
          options: ['Apprendre avec des machines', 'L\'apprentissage automatique par l\'ordinateur', 'Apprendre à réparer des machines', 'Une nouvelle matière à l\'école'],
          correctAnswer: 'L\'apprentissage automatique par l\'ordinateur',
          explanation: 'Le machine learning permet à un ordinateur d\'apprendre tout seul à partir d\'exemples !',
        },
      ],
    },
    {
      name: 'Mémoire : L\'IA au quotidien',
      description: 'Retrouve les paires d\'applications de l\'IA !',
      type: 'memory',
      emoji: '💡',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 5,
      maxAge: 10,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : Assistant vocal',
          options: ['Assistant vocal', 'Reconnaissance faciale', 'Traduction', 'Recommandation'],
          correctAnswer: 'Assistant vocal',
          explanation: 'Les assistants vocaux comme Siri et Alexa utilisent l\'IA pour comprendre la voix !',
        },
        {
          question: 'Trouve la paire : Traduction',
          options: ['Assistant vocal', 'Reconnaissance faciale', 'Traduction', 'Recommandation'],
          correctAnswer: 'Traduction',
          explanation: 'La traduction automatique utilise l\'IA pour traduire des centaines de langues !',
        },
      ],
    },
    {
      name: 'Entraîne ton IA',
      description: 'Classe les données pour entraîner une IA !',
      type: 'dragdrop',
      emoji: '📊',
      difficulty: 2,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 2,
      questions: [
        {
          question: 'Classe : Un chat dans la catégorie animaux',
          options: ['Chat', 'Chien', 'Voiture', 'Maison'],
          correctAnswer: 'Chat',
          explanation: 'Le chat est un animal ! L\'IA apprend à classer les images en les voyant beaucoup de fois !',
        },
        {
          question: 'Classe : Une voiture dans la catégorie véhicules',
          options: ['Vélo', 'Voiture', 'Arbre', 'Chat'],
          correctAnswer: 'Voiture',
          explanation: 'La voiture est un véhicule ! En voyant beaucoup d\'exemples, l\'IA apprend à les reconnaître !',
        },
      ],
    },
    // ===== NEW: Le Machine Learning (quiz) =====
    {
      name: 'Le Machine Learning',
      description: 'Comprends comment les machines apprennent !',
      type: 'quiz',
      emoji: '📈',
      difficulty: 3,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 7,
      maxAge: 12,
      orderIndex: 3,
      questions: [
        {
          question: 'Le "Machine Learning" (apprentissage automatique) permet à un ordinateur de :',
          options: ['Devenir intelligent comme un humain', 'Apprendre à partir de données sans être programmé pour chaque cas', 'Jouer tout seul', 'Réparer ses propres erreurs'],
          correctAnswer: 'Apprendre à partir de données sans être programmé pour chaque cas',
          explanation: 'Le Machine Learning permet à l\'ordinateur d\'apprendre des modèles dans les données au lieu d\'être programmé étape par étape !',
        },
        {
          question: 'Pour qu\'une IA apprenne à reconnaître des chats, elle a besoin de :',
          options: ['D\'un livre sur les chats', 'De milliers de photos de chats et de non-chats', 'De toucher un vrai chat', 'D\'un nom de chat'],
          correctAnswer: 'De milliers de photos de chats et de non-chats',
          explanation: 'L\'IA a besoin de beaucoup d\'exemples (données d\'entraînement) pour apprendre à reconnaître un chat !',
        },
        {
          question: 'Le "surapprentissage" (overfitting), c\'est quand :',
          options: ['L\'IA apprend trop vite', 'L\'IA apprend par cœur les exemples mais ne généralise pas', 'L\'IA est trop intelligente', 'L\'IA oublie tout'],
          correctAnswer: 'L\'IA apprend par cœur les exemples mais ne généralise pas',
          explanation: 'Le surapprentissage, c\'est comme apprendre une leçon par cœur sans la comprendre : l\'IA ne sait pas gérer les nouveaux cas !',
        },
        {
          question: 'Qu\'est-ce qu\'un jeu de données d\'entraînement ?',
          options: ['Un jeu vidéo sur l\'IA', 'Les exemples utilisés pour apprendre à l\'IA', 'Un exercice de maths', 'Un puzzle'],
          correctAnswer: 'Les exemples utilisés pour apprendre à l\'IA',
          explanation: 'Le jeu d\'entraînement contient tous les exemples avec les bonnes réponses pour que l\'IA puisse apprendre !',
        },
        {
          question: 'L\'IA peut-elle apprendre toute seule, sans données ?',
          options: ['Oui, facilement', 'Non, elle a toujours besoin de données pour apprendre', 'Seulement la nuit', 'Seulement avec de l\'électricité'],
          correctAnswer: 'Non, elle a toujours besoin de données pour apprendre',
          explanation: 'Sans données à apprendre, une IA ne peut rien faire. Les données sont sa "nourriture" !',
        },
      ],
    },
    // ===== NEW: Les biais algorithmiques (matching) =====
    {
      name: 'Les biais algorithmiques',
      description: 'Comprends les biais et l\'équité dans l\'IA !',
      type: 'matching',
      emoji: '⚖️',
      difficulty: 3,
      xpReward: 22,
      coinsReward: 14,
      starsMax: 3,
      minAge: 8,
      maxAge: 12,
      orderIndex: 4,
      questions: [
        {
          question: 'Relie : Un biais dans l\'IA vient souvent de...',
          options: ['Données d\'entraînement non représentatives', 'Un bug dans l\'ordinateur', 'Un câble débranché', 'Un écran cassé'],
          correctAnswer: 'Données d\'entraînement non représentatives',
          explanation: 'Si les données d\'entraînement ne représentent pas la diversité du monde réel, l\'IA reproduira ces biais !',
        },
        {
          question: 'Relie : Pour réduire les biais, il faut...',
          options: ['Ignorer le problème', 'Utiliser des données diverses et vérifier les résultats', 'Éteindre l\'IA', 'Utiliser moins de données'],
          correctAnswer: 'Utiliser des données diverses et vérifier les résultats',
          explanation: 'Des données diverses et des tests réguliers aident à créer une IA plus juste et équitable !',
        },
        {
          question: 'Relie : L\'équité algorithmique signifie...',
          options: ['Que l\'IA est toujours parfaite', 'Que l\'IA traite tout le monde de manière juste', 'Que l\'IA est gratuite', 'Que l\'IA va vite'],
          correctAnswer: 'Que l\'IA traite tout le monde de manière juste',
          explanation: 'L\'équité algorithmique, c\'est s\'assurer que l\'IA ne discrimine personne !',
        },
        {
          question: 'Relie : Exemple de biais : une IA qui recommande...',
          options: ['Des livres à tout le monde', 'Seulement des jouets pour garçons aux garçons ET aux filles', 'Des films pour enfants', 'De la musique'],
          correctAnswer: 'Seulement des jouets pour garçons aux garçons ET aux filles',
          explanation: 'Ce biais vient de données d\'entraînement qui renforcent les stéréotypes de genre !',
        },
      ],
    },
  ],
  'robot-factory': [
    {
      name: 'Les bases de la robotique',
      description: 'Découvre le monde fascinant des robots !',
      type: 'quiz',
      emoji: '🤖',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 3,
      maxAge: 8,
      orderIndex: 0,
      questions: [
        {
          question: 'Un robot, c\'est :',
          options: ['Un humain en costume', 'Une machine programmée pour faire des tâches', 'Un jouet seulement', 'Un animal mécanique'],
          correctAnswer: 'Une machine programmée pour faire des tâches',
          explanation: 'Un robot est une machine qu\'on programme pour accomplir différentes tâches automatiquement !',
        },
        {
          question: 'Où trouve-t-on des robots dans la vie de tous les jours ?',
          options: ['Nulle part', 'Dans les usines, les hôpitaux et à la maison', 'Seulement dans l\'espace', 'Seulement dans les films'],
          correctAnswer: 'Dans les usines, les hôpitaux et à la maison',
          explanation: 'Les robots sont partout : aspirateurs robots, bras dans les usines, robots chirurgicaux !',
        },
        {
          question: 'Un capteur, ça sert à :',
          options: ['Alimenter le robot', 'Percevoir l\'environnement (lumière, son, distance)', 'Déplacer le robot', 'Éteindre le robot'],
          correctAnswer: 'Percevoir l\'environnement (lumière, son, distance)',
          explanation: 'Les capteurs sont les "sens" du robot : ils détectent la lumière, le son, la chaleur et les obstacles !',
        },
        {
          question: 'Qu\'est-ce qu\'un actionneur ?',
          options: ['Un capteur', 'Un moteur qui fait bouger le robot', 'Une batterie', 'Un programme'],
          correctAnswer: 'Un moteur qui fait bouger le robot',
          explanation: 'L\'actionneur (comme un moteur) transforme l\'énergie en mouvement : il fait avancer le robot !',
        },
        {
          question: 'Les robots peuvent-ils ressentir des émotions ?',
          options: ['Oui, comme les humains', 'Non, ils simulent parfois les émotions', 'Oui, ils sont vivants', 'Ça dépend du modèle'],
          correctAnswer: 'Non, ils simulent parfois les émotions',
          explanation: 'Les robots ne ressentent pas d\'émotions mais certains sont programmés pour en simuler !',
        },
      ],
    },
    {
      name: 'Mémoire : Types de robots',
      description: 'Retrouve les paires de robots et leurs fonctions !',
      type: 'memory',
      emoji: '🦾',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : Robot explorateur',
          options: ['Robot explorateur', 'Robot chirurgien', 'Robot peintre', 'Robot danseur'],
          correctAnswer: 'Robot explorateur',
          explanation: 'Les robots explorateurs vont dans l\'espace et sous l\'eau là où les humains ne peuvent pas aller !',
        },
        {
          question: 'Trouve la paire : Robot chirurgien',
          options: ['Robot explorateur', 'Robot chirurgien', 'Robot peintre', 'Robot danseur'],
          correctAnswer: 'Robot chirurgien',
          explanation: 'Les robots chirurgicaux aident les médecins à faire des opérations très précises !',
        },
      ],
    },
    {
      name: 'Construis un robot',
      description: 'Glisse les pièces pour assembler ton robot !',
      type: 'dragdrop',
      emoji: '🏗️',
      difficulty: 2,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 4,
      maxAge: 10,
      orderIndex: 2,
      questions: [
        {
          question: 'Place le microcontrôleur (le cerveau)',
          options: ['Moteur', 'Microcontrôleur', 'Capteur', 'Batterie'],
          correctAnswer: 'Microcontrôleur',
          explanation: 'Le microcontrôleur est le "cerveau" du robot : il contrôle tout les autres composants !',
        },
        {
          question: 'Ajoute les moteurs (les jambes)',
          options: ['Moteur', 'Microcontrôleur', 'Capteur', 'Batterie'],
          correctAnswer: 'Moteur',
          explanation: 'Les moteurs sont les "jambes" du robot : ils le font bouger et avancer !',
        },
      ],
    },
    {
      name: 'Programme ton robot',
      description: 'Apprends les bases de la programmation de robots !',
      type: 'quiz',
      emoji: '📟',
      difficulty: 3,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 3,
      questions: [
        {
          question: 'Comment donne-t-on des instructions à un robot ?',
          options: ['En lui parlant', 'En le programmant avec du code', 'En le touchant', 'En le regardant'],
          correctAnswer: 'En le programmant avec du code',
          explanation: 'On programme un robot en écrivant du code qu\'il peut comprendre et exécuter !',
        },
        {
          question: 'Qu\'est-ce qu\'un robot autonome ?',
          options: ['Un robot cassé', 'Un robot qui décide et agit seul', 'Un robot qui fait rien', 'Un robot télécommandé'],
          correctAnswer: 'Un robot qui décide et agit seul',
          explanation: 'Un robot autonome peut prendre des décisions et agir sans intervention humaine grâce à ses capteurs et son programme !',
        },
        {
          question: 'Dans Scratch, on programme un robot avec :',
          options: ['Du texte seulement', 'Des blocs de couleurs qu\'on assemble', 'Des chiffres', 'Des images'],
          correctAnswer: 'Des blocs de couleurs qu\'on assemble',
          explanation: 'Dans Scratch, on glisse-dépose des blocs colorés pour créer des programmes visuellement !',
        },
        {
          question: 'Un robot suiveur de ligne, il utilise :',
          options: ['Un GPS', 'Des capteurs infrarouges sous le robot', 'Une caméra vidéo', 'Un micro'],
          correctAnswer: 'Des capteurs infrarouges sous le robot',
          explanation: 'Le robot suiveur de ligne utilise des capteurs pour détecter la ligne noire et rester dessus !',
        },
      ],
    },
    // ===== NEW: Les capteurs (quiz) =====
    {
      name: 'Les capteurs',
      description: 'Découvre comment les robots perçoivent le monde !',
      type: 'quiz',
      emoji: '📡',
      difficulty: 2,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 4,
      questions: [
        {
          question: 'Un capteur de lumière permet au robot de :',
          options: ['Produire de la lumière', 'Détecter si c\'est clair ou sombre', 'Allumer une ampoule', 'Voir les couleurs'],
          correctAnswer: 'Détecter si c\'est clair ou sombre',
          explanation: 'Le capteur de lumière mesure la luminosité. Le robot peut ainsi savoir s\'il fait jour ou nuit !',
        },
        {
          question: 'Un capteur de distance (ultrasons) fonctionne comme :',
          options: ['Une radio', 'Le sonar d\'un bateau : il émet un son et mesure le temps de retour', 'Un microscope', 'Un téléscope'],
          correctAnswer: 'Le sonar d\'un bateau : il émet un son et mesure le temps de retour',
          explanation: 'Le capteur ultrasons envoie un son inaudible et calcule la distance en mesurant le temps que le son met à revenir !',
        },
        {
          question: 'Un accéléromètre mesure :',
          options: ['La température', 'Les mouvements et les changements de vitesse', 'Le son', 'La lumière'],
          correctAnswer: 'Les mouvements et les changements de vitesse',
          explanation: 'L\'accéléromètre détecte les mouvements et les changements de direction. Ton téléphone en a un aussi !',
        },
        {
          question: 'Un capteur de température dans un robot peut servir à :',
          options: ['Refroidir la pièce', 'Détecter le feu ou la chaleur dangereuse', 'Chauffer l\'ordinateur', 'Mesurer la taille'],
          correctAnswer: 'Détecter le feu ou la chaleur dangereuse',
          explanation: 'Les robots de secours utilisent des capteurs de température pour détecter les incendies !',
        },
        {
          question: 'La caméra d\'un robot est un capteur qui permet de :',
          options: ['Prendre des selfies', 'Voir et reconnaître des objets', 'Regarder la télé', 'Enregistrer des films'],
          correctAnswer: 'Voir et reconnaître des objets',
          explanation: 'La caméra du robot fonctionne comme ses "yeux" : elle lui permet de voir et reconnaître son environnement !',
        },
      ],
    },
    // ===== NEW: Programmer un robot (dragdrop) =====
    {
      name: 'Programmer un robot',
      description: 'Place les instructions dans le bon ordre pour programmer un robot !',
      type: 'dragdrop',
      emoji: '🤖',
      difficulty: 3,
      xpReward: 22,
      coinsReward: 14,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 5,
      questions: [
        {
          question: 'Le robot doit avancer jusqu\'au mur puis tourner. Première étape :',
          options: ['Tourner à droite', 'Avancer tout droit', 'Reculer', 'S\'arrêter'],
          correctAnswer: 'Avancer tout droit',
          explanation: 'D\'abord le robot doit avancer vers le mur avant de pouvoir réagir !',
        },
        {
          question: 'Quand le capteur détecte le mur (distance < 10cm), le robot doit :',
          options: ['Continuer d\'avancer', 'S\'arrêter et tourner', 'Reculer vite', 'Allumer ses phares'],
          correctAnswer: 'S\'arrêter et tourner',
          explanation: 'Le robot utilise son capteur de distance pour détecter le mur, puis il s\'arrête et tourne !',
        },
        {
          question: 'Pour que le robot suive une ligne, il doit :',
          options: ['Ignorer la ligne', 'Lire ses capteurs en boucle et corriger sa trajectoire', 'Avancer au hasard', 'S\'arrêter sur la ligne'],
          correctAnswer: 'Lire ses capteurs en boucle et corriger sa trajectoire',
          explanation: 'Le robot lit ses capteurs en continu et ajuste sa direction pour rester sur la ligne !',
        },
        {
          question: 'Dernière étape d\'un programme de livraison : quand le robot arrive à destination, il doit :',
          options: ['Continuer à rouler', 'S\'arrêter et déposer le colis', 'Faire demi-tour', 'Rentrer à la base'],
          correctAnswer: 'S\'arrêter et déposer le colis',
          explanation: 'Une fois arrivé, le robot s\'arrête et effectue sa tâche : déposer le colis !',
        },
      ],
    },
  ],
  'creator-studio': [
    {
      name: 'La création numérique',
      description: 'Découvre les outils numériques pour créer !',
      type: 'quiz',
      emoji: '🖌️',
      difficulty: 1,
      xpReward: 10,
      coinsReward: 5,
      starsMax: 3,
      minAge: 3,
      maxAge: 8,
      orderIndex: 0,
      questions: [
        {
          question: 'Qu\'est-ce qu\'un outil de dessin numérique ?',
          options: ['Un vrai pinceau', 'Un logiciel pour dessiner sur ordinateur', 'Une feuille de papier', 'Un crayon magique'],
          correctAnswer: 'Un logiciel pour dessiner sur ordinateur',
          explanation: 'Un outil de dessin numérique te permet de créer des œuvres d\'art sur un ordinateur ou une tablette !',
        },
        {
          question: 'On peut créer de la musique sur un ordinateur grâce à :',
          options: ['Un vrai piano seulement', 'Des logiciels de musique', 'Une guitare', 'Un CD'],
          correctAnswer: 'Des logiciels de musique',
          explanation: 'Avec des logiciels comme GarageBand, tu peux composer de la musique sans vrais instruments !',
        },
        {
          question: 'La 3D, c\'est :',
          options: ['Deux dimensions', 'Trois dimensions (longueur, largeur, hauteur)', 'Un seul plan', 'Une photo'],
          correctAnswer: 'Trois dimensions (longueur, largeur, hauteur)',
          explanation: 'La 3D crée des objets avec trois dimensions, comme dans la vraie vie !',
        },
        {
          question: 'L\'animation, c\'est :',
          options: ['Une photo immobile', 'Des images qui défilent pour créer du mouvement', 'Un film en direct', 'Un dessin fixe'],
          correctAnswer: 'Des images qui défilent pour créer du mouvement',
          explanation: 'L\'animation crée l\'illusion du mouvement en affichant une suite d\'images rapidement !',
        },
        {
          question: 'Un montage vidéo, ça veut dire :',
          options: ['Filmer une vidéo', 'Couper et assembler des vidéos pour en faire une nouvelle', 'Regarder la télé', 'Supprimer une vidéo'],
          correctAnswer: 'Couper et assembler des vidéos pour en faire une nouvelle',
          explanation: 'Le montage vidéo consiste à couper, assembler et ajouter des effets à des vidéos !',
        },
      ],
    },
    {
      name: 'Mémoire : Outils créatifs',
      description: 'Retrouve les paires d\'outils et leurs fonctions !',
      type: 'memory',
      emoji: '🎬',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 4,
      maxAge: 9,
      orderIndex: 1,
      questions: [
        {
          question: 'Trouve la paire : Dessin',
          options: ['Dessin', 'Musique', 'Vidéo', '3D'],
          correctAnswer: 'Dessin',
          explanation: 'Les outils de dessin numérique permettent de créer des illustrations sur ordinateur !',
        },
        {
          question: 'Trouve la paire : Musique',
          options: ['Dessin', 'Musique', 'Vidéo', '3D'],
          correctAnswer: 'Musique',
          explanation: 'Les logiciels de musique permettent de composer, mixer et créer des mélodies !',
        },
      ],
    },
    {
      name: 'Crée ta bande dessinée',
      description: 'Glisse les éléments pour construire ta BD !',
      type: 'dragdrop',
      emoji: '💬',
      difficulty: 2,
      xpReward: 20,
      coinsReward: 12,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 2,
      questions: [
        {
          question: 'Place le titre en haut de la première page',
          options: ['Title', 'Premier plan', 'Dialogue', 'Décor'],
          correctAnswer: 'Title',
          explanation: 'Le titre se place en haut pour que les lecteurs sachent de quoi parle la BD !',
        },
        {
          question: 'Ajoute un dialogue dans la bulle',
          options: ['Title', 'Bulle de dialogue', 'Onomatopée', 'Narration'],
          correctAnswer: 'Bulle de dialogue',
          explanation: 'La bulle de dialogue contient ce que disent les personnages dans la BD !',
        },
      ],
    },
    {
      name: 'Design et créativité',
      description: 'Apprends les bases du design numérique !',
      type: 'quiz',
      emoji: '✨',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 5,
      maxAge: 12,
      orderIndex: 3,
      questions: [
        {
          question: 'Qu\'est-ce qu\'un pixel ?',
          options: ['Un petit point de couleur', 'Un grand carré noir', 'Un type de musique', 'Un outil'],
          correctAnswer: 'Un petit point de couleur',
          explanation: 'Un pixel est le plus petit point d\'une image numérique. Les images sont faites de millions de pixels !',
        },
        {
          question: 'Les couleurs primaires en informatique sont :',
          options: ['Rouge, jaune, bleu', 'Rouge, vert, bleu (RGB)', 'Noir, blanc, gris', 'Rose, violet, orange'],
          correctAnswer: 'Rouge, vert, bleu (RGB)',
          explanation: 'En informatique, les écrans utilisent le système RGB : Rouge, Vert, Bleu pour créer toutes les couleurs !',
        },
        {
          question: 'Qu\'est-ce qu\'un design "responsive" ?',
          options: ['Un design qui répond aux questions', 'Un design qui s\'adapte à la taille de l\'écran', 'Un design qui est rapide', 'Un design qui est coloré'],
          correctAnswer: 'Un design qui s\'adapte à la taille de l\'écran',
          explanation: 'Un design responsive s\'adapte automatiquement pour être agréable sur téléphone, tablette et ordinateur !',
        },
        {
          question: 'Pourquoi est-il important de protéger ses créations numériques ?',
          options: ['Ça n\'est pas important', 'Pour éviter que d\'autres les copient sans permission', 'Pour les perdre', 'Pour les effacer'],
          correctAnswer: 'Pour éviter que d\'autres les copient sans permission',
          explanation: 'Le droit d\'auteur protège tes créations : dessins, musiques, vidéos appartiennent à leur créateur !',
        },
      ],
    },
    // ===== NEW ACTIVITY: L'art génératif (quiz) =====
    {
      name: 'L\'art génératif',
      description: 'Découvre comment l\'IA peut créer de l\'art !',
      type: 'quiz',
      emoji: '🎨',
      difficulty: 3,
      xpReward: 18,
      coinsReward: 10,
      starsMax: 3,
      minAge: 6,
      maxAge: 12,
      orderIndex: 4,
      questions: [
        {
          question: 'L\'art génératif, c\'est :',
          options: ['Un dessin fait à la main', 'De l\'art créé par un algorithme ou un programme', 'Une photo modifiée', 'Un tableau peint'],
          correctAnswer: 'De l\'art créé par un algorithme ou un programme',
          explanation: 'L\'art génératif utilise des algorithmes et du code pour créer des œuvres d\'art uniques !',
        },
        {
          question: 'Comment un programme peut-il créer des images ?',
          options: ['En tapant sur le clavier', 'En utilisant des règles mathématiques et du hasard', 'En imprimant', 'En dessinant'],
          correctAnswer: 'En utilisant des règles mathématiques et du hasard',
          explanation: 'Les programmes créatifs utilisent des formules mathématiques et de l\'aléatoire pour générer des images !',
        },
        {
          question: 'Quel outil permet de créer de l\'art avec de l\'IA ?',
          options: ['Un marteau', 'Un générateur d\'images IA comme DALL-E', 'Une calculatrice', 'Un stylo'],
          correctAnswer: 'Un générateur d\'images IA comme DALL-E',
          explanation: 'DALL-E et d\'autres outils IA peuvent créer des images à partir de descriptions en texte !',
        },
        {
          question: 'L\'art génératif est-il toujours différent ?',
          options: ['Non, c\'est toujours le même', 'Oui, chaque exécution peut créer un résultat unique', 'Seulement le matin', 'Ça dépend de l\'ordinateur'],
          correctAnswer: 'Oui, chaque exécution peut créer un résultat unique',
          explanation: 'Grâce au hasard contrôlé dans le code, chaque création générative est unique !',
        },
        {
          question: 'La fractale est un exemple d\'art génératif car :',
          options: ['Elle est peinte à la main', 'Elle se répète à l\'infini grâce à des formules mathématiques', 'Elle utilise que du noir', 'Elle est toujours carrée'],
          correctAnswer: 'Elle se répète à l\'infini grâce à des formules mathématiques',
          explanation: 'Les fractales sont des motifs mathématiques qui se répètent à différentes échelles, créant des images magnifiques !',
        },
      ],
    },
    // ===== NEW ACTIVITY: Design d'interface (memory) =====
    {
      name: 'Design d\'interface',
      description: 'Retrouve les paires d\'éléments de design d\'interface !',
      type: 'memory',
      emoji: '🖼️',
      difficulty: 2,
      xpReward: 15,
      coinsReward: 8,
      starsMax: 3,
      minAge: 5,
      maxAge: 11,
      orderIndex: 5,
      questions: [
        {
          question: 'Trouve la paire : Bouton',
          options: ['Bouton', 'Menu', 'Slider', 'Texte'],
          correctAnswer: 'Bouton',
          explanation: 'Un bouton est un élément cliquable dans une interface pour déclencher une action !',
        },
        {
          question: 'Trouve la paire : Menu',
          options: ['Bouton', 'Menu', 'Slider', 'Texte'],
          correctAnswer: 'Menu',
          explanation: 'Le menu permet de naviguer entre les différentes sections d\'une application !',
        },
        {
          question: 'Trouve la paire : Slider',
          options: ['Slider', 'Barre de recherche', 'Checkbox', 'Bouton'],
          correctAnswer: 'Slider',
          explanation: 'Un slider permet de choisir une valeur en faisant glisser un curseur !',
        },
        {
          question: 'Trouve la paire : Barre de recherche',
          options: ['Slider', 'Barre de recherche', 'Checkbox', 'Bouton'],
          correctAnswer: 'Barre de recherche',
          explanation: 'La barre de recherche permet de taper des mots pour trouver ce qu\'on cherche !',
        },
      ],
    },
  ],
}

const achievementsData = [
  {
    name: 'Premier pas',
    description: 'Complète ta première activité',
    emoji: '👶',
    condition: JSON.stringify({ type: 'first_activity' }),
  },
  {
    name: 'Explorateur',
    description: 'Visite tous les mondes',
    emoji: '🗺️',
    condition: JSON.stringify({ type: 'visit_all_worlds', value: 7 }),
  },
  {
    name: 'Génie du hardware',
    description: 'Complète toutes les activités de Hardware City',
    emoji: '🖥️',
    condition: JSON.stringify({ type: 'complete_world', slug: 'hardware-city' }),
  },
  {
    name: 'Star du code',
    description: 'Complète toutes les activités de Code Island',
    emoji: '⭐',
    condition: JSON.stringify({ type: 'complete_world', slug: 'code-island' }),
  },
  {
    name: 'Maître cyber',
    description: 'Complète toutes les activités de Cyber Academy',
    emoji: '🛡️',
    condition: JSON.stringify({ type: 'complete_world', slug: 'cyber-academy' }),
  },
  {
    name: 'Collectionneur',
    description: 'Gagne 100 étoiles',
    emoji: '🌟',
    condition: JSON.stringify({ type: 'stars', value: 100 }),
  },
  {
    name: 'Riche en XP',
    description: 'Atteins le niveau 5',
    emoji: '📈',
    condition: JSON.stringify({ type: 'level', value: 5 }),
  },
  {
    name: 'Streak champion',
    description: 'Enchaîne 7 jours de jeu',
    emoji: '🔥',
    condition: JSON.stringify({ type: 'streak', value: 7 }),
  },
  {
    name: 'Petit professeur',
    description: 'Complète 10 activités',
    emoji: '📚',
    condition: JSON.stringify({ type: 'completed_activities', value: 10 }),
  },
  {
    name: 'Millionnaire',
    description: 'Gagne 500 pièces',
    emoji: '💰',
    condition: JSON.stringify({ type: 'coins', value: 500 }),
  },
  {
    name: 'Cybernauta averti',
    description: 'Complète toutes les activités d\'Internet Galaxy',
    emoji: '🌐',
    condition: JSON.stringify({ type: 'complete_world', slug: 'internet-galaxy' }),
  },
  {
    name: 'Artisan de l\'IA',
    description: 'Complète toutes les activités de AI Lab',
    emoji: '🤖',
    condition: JSON.stringify({ type: 'complete_world', slug: 'ai-lab' }),
  },
]

// ============ SEED ROUTE ============

export async function POST() {
  try {
    const stats = { worlds: 0, activities: 0, questions: 0, achievements: 0 }

    // Seed worlds
    for (const worldData of worldsData) {
      const world = await db.world.upsert({
        where: { slug: worldData.slug },
        update: worldData,
        create: worldData,
      })
      stats.worlds++

      // Seed activities for this world
      const worldActivities = activitiesByWorld[worldData.slug]
      if (worldActivities) {
        for (const actData of worldActivities) {
          const { questions, ...activityFields } = actData
          const actId = `${worldData.slug}-${actData.orderIndex}`
          const activity = await db.activity.upsert({
            where: { id: actId },
            update: { ...activityFields, worldId: world.id },
            create: {
              ...activityFields,
              id: actId,
              worldId: world.id,
            },
          })
          stats.activities++

          // Seed questions for this activity
          if (questions && questions.length > 0) {
            for (let i = 0; i < questions.length; i++) {
              const qData = questions[i]
              const qId = `${worldData.slug}-${actData.orderIndex}-q${i}`
              await db.activityQuestion.upsert({
                where: { id: qId },
                update: {
                  question: qData.question,
                  options: JSON.stringify(qData.options),
                  correctAnswer: qData.correctAnswer,
                  explanation: qData.explanation,
                  orderIndex: i,
                },
                create: {
                  id: qId,
                  activityId: activity.id,
                  question: qData.question,
                  options: JSON.stringify(qData.options),
                  correctAnswer: qData.correctAnswer,
                  explanation: qData.explanation,
                  orderIndex: i,
                },
              })
              stats.questions++
            }
          }
        }
      }
    }

    // Seed achievements
    for (let i = 0; i < achievementsData.length; i++) {
      const achData = achievementsData[i]
      const achId = `achievement-${i}`
      await db.achievement.upsert({
        where: { id: achId },
        update: achData,
        create: { ...achData, id: achId },
      })
      stats.achievements++
    }

    return NextResponse.json({
      success: true,
      message: 'Données initialisées avec succès !',
      stats,
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json(
      { success: false, message: 'Erreur lors de l\'initialisation des données', error: String(error) },
      { status: 500 }
    )
  }
}
