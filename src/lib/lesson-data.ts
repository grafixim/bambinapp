// Lesson seed data for BambinApp - educational content for each world
// Each world has multiple lessons, each with multiple slides containing text + images + audio

import type { LessonData } from '@/types'

export const LESSONS: LessonData[] = [
  // ============================
  // WORLD 1: HARDWARE CITY
  // ============================
  {
    id: 'lesson-hardware-1',
    worldId: 'world-hardware-city',
    title: 'Les pièces de l\'ordinateur',
    description: 'Découvre les parties principales d\'un ordinateur !',
    emoji: '🖥️',
    orderIndex: 0,
    slides: [
      {
        id: 'hw1-slide-1',
        title: 'Qu\'est-ce qu\'un ordinateur ?',
        content: 'Un ordinateur est une machine magique qui peut calculer, dessiner, jouer et apprendre ! Il est composé de plusieurs pièces qui travaillent ensemble comme une équipe.',
        emoji: '🖥️',
        image: '/lessons/monitor.png',
        funFact: 'Le premier ordinateur était aussi grand qu\'une pièce entière !',
      },
      {
        id: 'hw1-slide-2',
        title: 'L\'écran',
        content: 'L\'écran est la partie de l\'ordinateur qui affiche les images et les mots. C\'est comme la télévision de ton ordinateur ! On peut le regarder pour voir des vidéos, des dessins et des jeux.',
        emoji: '📺',
        image: '/lessons/monitor.png',
        funFact: 'Les écrans d\'aujourd\'hui sont très fins, mais avant ils étaient gros et lourds !',
      },
      {
        id: 'hw1-slide-3',
        title: 'Le clavier',
        content: 'Le clavier sert à taper des lettres, des chiffres et des mots. C\'est comme un grand tableau avec plein de boutons. Chaque touche a une lettre ou un chiffre différent !',
        emoji: '⌨️',
        image: '/lessons/keyboard.png',
        funFact: 'Le clavier s\'appelle QWERTY parce que les premières lettres en haut à gauche sont Q-W-E-R-T-Y !',
      },
      {
        id: 'hw1-slide-4',
        title: 'La souris',
        content: 'La souris est un petit objet que tu bouges avec ta main. En cliquant sur ses boutons, tu peux sélectionner des choses sur l\'écran. C\'est comme un doigt magique pour l\'ordinateur !',
        emoji: '🖱️',
        image: '/lessons/mouse.png',
        funFact: 'La première souris d\'ordinateur a été fabriquée en bois en 1964 !',
      },
      {
        id: 'hw1-slide-5',
        title: 'L\'unité centrale',
        content: 'L\'unité centrale est le « cerveau » de l\'ordinateur. C\'est la grosse boîte qui contient tous les composants importants. C\'est elle qui fait tous les calculs !',
        emoji: '🏗️',
        image: '/lessons/cpu.png',
        funFact: 'Le processeur à l\'intérieur peut faire des milliards de calculs en une seconde !',
      },
    ],
  },
  {
    id: 'lesson-hardware-2',
    worldId: 'world-hardware-city',
    title: 'Les périphériques',
    description: 'Apprends à connaître les accessoires de l\'ordinateur !',
    emoji: '🔌',
    orderIndex: 1,
    slides: [
      {
        id: 'hw2-slide-1',
        title: 'Qu\'est-ce qu\'un périphérique ?',
        content: 'Un périphérique est un objet que tu peux brancher à ton ordinateur pour lui donner de nouveaux pouvoirs ! Comme des supers accessoires pour ton ordinateur.',
        emoji: '🔌',
        funFact: 'Le mot « périphérique » veut dire « qui est autour de » !',
      },
      {
        id: 'hw2-slide-2',
        title: 'L\'imprimante',
        content: 'L\'imprimante permet de transformer ce qui est à l\'écran en une vraie feuille de papier ! Tu peux imprimer tes dessins, tes histoires et tes photos.',
        emoji: '🖨️',
        funFact: 'Les premières imprimantes étaient très lentes : il fallait attendre plusieurs minutes pour une page !',
      },
      {
        id: 'hw2-slide-3',
        title: 'Les écouteurs et les enceintes',
        content: 'Les écouteurs et les enceintes permettent d\'entendre les sons de l\'ordinateur. Tu peux écouter de la musique, des histoires et les effets sonores des jeux !',
        emoji: '🎧',
        funFact: 'Les sons de l\'ordinateur sont créés par des vibrations très rapides !',
      },
      {
        id: 'hw2-slide-4',
        title: 'La webcam',
        content: 'La webcam est une petite caméra qui filme ce qui se passe devant l\'ordinateur. Elle permet de faire des appels vidéo pour voir et parler avec tes amis et ta famille !',
        emoji: '📷',
        funFact: 'Web veut dire « toile » en anglais, comme la toile d\'Internet !',
      },
      {
        id: 'hw2-slide-5',
        title: 'La clé USB',
        content: 'La clé USB est une petite boîte magique qui peut stocker plein de fichiers : photos, vidéos, documents. Tu la branches dans l\'ordinateur pour sauvegarder ou transporter tes fichiers.',
        emoji: '💾',
        funFact: 'Une petite clé USB peut contenir des milliers de photos !',
      },
    ],
  },

  // ============================
  // WORLD 2: INTERNET GALAXY
  // ============================
  {
    id: 'lesson-internet-1',
    worldId: 'world-internet-galaxy',
    title: 'Qu\'est-ce qu\'Internet ?',
    description: 'Découvre le monde magique d\'Internet !',
    emoji: '🌍',
    orderIndex: 0,
    slides: [
      {
        id: 'net1-slide-1',
        title: 'Le monde connecté',
        content: 'Internet est comme un immense réseau invisible qui relie tous les ordinateurs, tablettes et téléphones du monde entier. C\'est comme une grande autoroute de l\'information !',
        emoji: '🌍',
        image: '/lessons/internet.png',
        funFact: 'Plus de 5 milliards de personnes utilisent Internet dans le monde !',
      },
      {
        id: 'net1-slide-2',
        title: 'Comment ça marche ?',
        content: 'Quand tu cliques sur un lien, ton ordinateur envoie un message qui voyage très vite à travers des câbles sous la mer et des ondes dans l\'air. En quelques secondes, la réponse arrive !',
        emoji: '📡',
        image: '/lessons/wifi.png',
        funFact: 'Les messages d\'Internet voyagent à la vitesse de la lumière, soit 300 000 km par seconde !',
      },
      {
        id: 'net1-slide-3',
        title: 'Les sites web',
        content: 'Un site web est comme un livre numérique que tu peux lire sur ton ordinateur. Il y a des sites pour apprendre, jouer, regarder des vidéos et même faire des achats !',
        emoji: '🌐',
        image: '/lessons/browser.png',
        funFact: 'Le premier site web au monde a été créé en 1991 par un scientifique nommé Tim Berners-Lee !',
      },
      {
        id: 'net1-slide-4',
        title: 'Le Wi-Fi',
        content: 'Le Wi-Fi est un signal invisible qui permet à ton ordinateur de se connecter à Internet sans fil ! C\'est grâce au Wi-Fi que tu peux utiliser Internet partout dans la maison.',
        emoji: '📶',
        image: '/lessons/wifi.png',
        funFact: 'Wi-Fi ne veut rien dire de spécial ! C\'est juste un nom facile à retenir.',
      },
    ],
  },
  {
    id: 'lesson-internet-2',
    worldId: 'world-internet-galaxy',
    title: 'Naviguer sur le web',
    description: 'Apprends à utiliser le navigateur et les moteurs de recherche !',
    emoji: '🎯',
    orderIndex: 1,
    slides: [
      {
        id: 'net2-slide-1',
        title: 'Le navigateur web',
        content: 'Le navigateur est le programme qui te permet de visiter les sites web. Les plus connus sont Chrome, Safari, Firefox et Edge. C\'est comme une fenêtre ouverte sur Internet !',
        emoji: '🌐',
        image: '/lessons/browser.png',
        funFact: 'Le premier navigateur s\'appelait « WorldWideWeb » et a été créé en 1990 !',
      },
      {
        id: 'net2-slide-2',
        title: 'La barre d\'adresse',
        content: 'La barre d\'adresse est l\'endroit où tu écris le nom du site que tu veux visiter. Chaque site a une adresse unique, comme une maison dans une rue !',
        emoji: '📍',
        funFact: 'Les adresses de sites commencent toujours par « https:// » pour dire que c\'est sécurisé !',
      },
      {
        id: 'net2-slide-3',
        title: 'Les moteurs de recherche',
        content: 'Un moteur de recherche comme Google aide à trouver des informations sur Internet. Tu tapes un mot ou une question, et il trouve tous les sites qui parlent de ce sujet !',
        emoji: '🔍',
        funFact: 'Google reçoit plus de 8 milliards de recherches par jour dans le monde !',
      },
      {
        id: 'net2-slide-4',
        title: 'Les liens et les onglets',
        content: 'Un lien est un mot ou une image cliquable qui t\'emmène sur une autre page. Les onglets en haut du navigateur te permettent d\'ouvrir plusieurs pages en même temps !',
        emoji: '🔗',
        funFact: 'Sur Internet, on peut cliquer sur des liens pour voyager de page en page, comme sauter de pierre en pierre sur une rivière !',
      },
    ],
  },

  // ============================
  // WORLD 3: CODE ISLAND
  // ============================
  {
    id: 'lesson-code-1',
    worldId: 'world-code-island',
    title: 'Les bases du code',
    description: 'Découvre ce qu\'est le code informatique !',
    emoji: '📝',
    orderIndex: 0,
    slides: [
      {
        id: 'code1-slide-1',
        title: 'Qu\'est-ce que coder ?',
        content: 'Coder, c\'est donner des instructions à un ordinateur dans un langage qu\'il comprend. C\'est comme écrire une recette de cuisine, mais pour l\'ordinateur ! On utilise un langage de programmation.',
        emoji: '💻',
        image: '/lessons/code.png',
        funFact: 'Il existe plus de 700 langages de programmation différents !',
      },
      {
        id: 'code1-slide-2',
        title: 'Les langages de programmation',
        content: 'Les langages de programmation sont comme des langues étrangères pour les ordinateurs. Les plus connus sont Scratch pour les enfants, Python pour les débutants, et JavaScript pour les sites web.',
        emoji: '🗣️',
        image: '/lessons/code.png',
        funFact: 'Scratch a été créé spécialement pour les enfants de 8 à 16 ans !',
      },
      {
        id: 'code1-slide-3',
        title: 'Les variables',
        content: 'Une variable est comme une boîte qui peut contenir une information : un nombre, un mot, ou même une image. On donne un nom à cette boîte pour la retrouver facilement !',
        emoji: '📦',
        funFact: 'Les variables sont utilisées dans tous les programmes, même dans tes jeux vidéo préférés !',
      },
      {
        id: 'code1-slide-4',
        title: 'Les boucles',
        content: 'Une boucle est une instruction qui dit à l\'ordinateur de répéter une action plusieurs fois. C\'est très utile quand on veut faire la même chose encore et encore, sans tout réécrire !',
        emoji: '🔄',
        funFact: 'Grâce aux boucles, on peut demander à l\'ordinateur de répéter une action des millions de fois en quelques secondes !',
      },
    ],
  },
  {
    id: 'lesson-code-2',
    worldId: 'world-code-island',
    title: 'Les algorithmes',
    description: 'Apprends ce qu\'est un algorithme !',
    emoji: '🧱',
    orderIndex: 1,
    slides: [
      {
        id: 'code2-slide-1',
        title: 'Qu\'est-ce qu\'un algorithme ?',
        content: 'Un algorithme est une suite d\'instructions étape par étape pour résoudre un problème. C\'est comme une recette de cuisine : tu suis les étapes dans l\'ordre pour obtenir le résultat voulu !',
        emoji: '📋',
        funFact: 'Le mot « algorithme » vient du nom d\'un mathématicien perse qui vivait il y a plus de 1000 ans !',
      },
      {
        id: 'code2-slide-2',
        title: 'Exemple d\'algorithme',
        content: 'Voici un exemple : pour faire un jus d\'orange, l\'algorithme est : 1) Prendre une orange. 2) La couper en deux. 3) Presser les moitiés. 4) Verser le jus dans un verre. Facile, non ?',
        emoji: '🍊',
        funFact: 'Les ordinateurs suivent des algorithmes pour tout : afficher une image, calculer, jouer de la musique...',
      },
      {
        id: 'code2-slide-3',
        title: 'Les conditions',
        content: 'Une condition, c\'est quand on dit à l\'ordinateur : « Si ceci arrive, fais cela ». Par exemple : « S\'il pleut, prends un parapluie. Sinon, mets tes lunettes de soleil ! »',
        emoji: '🤔',
        funFact: 'Les conditions permettent aux jeux vidéo de réagir à ce que tu fais : sauter, tirer, courir...',
      },
      {
        id: 'code2-slide-4',
        title: 'Coder, c\'est créatif !',
        content: 'Coder n\'est pas que de la logique, c\'est aussi de la créativité ! Avec le code, tu peux créer des jeux, des histoires interactives, des animations, de la musique et plein d\'autres choses !',
        emoji: '🎨',
        image: '/lessons/digital-art.png',
        funFact: 'Minecraft, Roblox et les jeux que tu aimes ont tous été créés avec du code !',
      },
    ],
  },

  // ============================
  // WORLD 4: CYBER ACADEMY
  // ============================
  {
    id: 'lesson-cyber-1',
    worldId: 'world-cyber-academy',
    title: 'La sécurité en ligne',
    description: 'Apprends à te protéger sur Internet !',
    emoji: '🔐',
    orderIndex: 0,
    slides: [
      {
        id: 'cyber1-slide-1',
        title: 'Pourquoi se protéger ?',
        content: 'Sur Internet, il faut faire attention, comme quand tu traverses la rue. Il y a des dangers, mais si tu connais les règles, tu peux naviguer en toute sécurité !',
        emoji: '🛡️',
        image: '/lessons/security.png',
        funFact: 'En France, 9 enfants sur 10 utilisent Internet tous les jours !',
      },
      {
        id: 'cyber1-slide-2',
        title: 'Les mots de passe',
        content: 'Un mot de passe est comme une clé secrète pour ton compte. Il doit être difficile à deviner. Un bon mot de passe mélange des lettres, des chiffres et des symboles. Ne le donne à personne !',
        emoji: '🔑',
        funFact: 'Un mot de passe fort prendrait des milliards d\'années à deviner par un ordinateur !',
      },
      {
        id: 'cyber1-slide-3',
        title: 'Les informations personnelles',
        content: 'Tes informations personnelles (ton nom, ton adresse, ton numéro de téléphone) sont privées. Ne les partage jamais sur Internet avec des inconnus. C\'est un secret !',
        emoji: '🤫',
        funFact: 'Sur Internet, on ne sait jamais vraiment qui se cache derrière un écran. Sois prudent !',
      },
      {
        id: 'cyber1-slide-4',
        title: 'Le phishing',
        content: 'Le phishing (ou « hameçonnage »), c\'est quand quelqu\'un essaie de te tromper pour voler tes informations. Il peut se faire passer pour un site que tu connais. Vérifie toujours l\'adresse du site !',
        emoji: '🎣',
        image: '/lessons/security.png',
        funFact: 'Le mot « phishing » vient de « fishing » (pêcher) en anglais, parce que les pirates « pêchent » tes informations !',
      },
    ],
  },
  {
    id: 'lesson-cyber-2',
    worldId: 'world-cyber-academy',
    title: 'Les bons réflexes',
    description: 'Les règles d\'or pour surfer en sécurité !',
    emoji: '⚠️',
    orderIndex: 1,
    slides: [
      {
        id: 'cyber2-slide-1',
        title: 'Règle n°1 : Demande à un adulte',
        content: 'Quand tu vois quelque chose de bizarre ou d\'effrayant sur Internet, parle-en toujours à un adulte de confiance : tes parents, un professeur ou un grand-parent. Ils sont là pour t\'aider !',
        emoji: '👨‍👩‍👧',
        funFact: 'Les adultes aussi ont besoin d\'aide parfois pour comprendre les technologies !',
      },
      {
        id: 'cyber2-slide-2',
        title: 'Règle n°2 : Ne clique pas sur tout',
        content: 'Si tu vois un message qui te dit « Tu as gagné un prix ! » ou « Clique ici vite ! », ne clique pas ! C\'est souvent un piège. Les vrais prix ne sont jamais gagnés comme ça sur Internet.',
        emoji: '🚫',
        funFact: 'Les pirates utilisent des couleurs vives et des gros boutons pour attirer ton attention. Méfie-toi !',
      },
      {
        id: 'cyber2-slide-3',
        title: 'Règle n°3 : Limite ton temps',
        content: 'Internet est génial, mais il ne faut pas passer trop de temps devant un écran. Fais aussi du sport, lis des livres, joue dehors et vois tes amis dans la vraie vie !',
        emoji: '⏰',
        funFact: 'Les médecins recommandent de faire une pause d\'écran toutes les 30 minutes !',
      },
      {
        id: 'cyber2-slide-4',
        title: 'Règle n°4 : Sois respectueux',
        content: 'Sur Internet, traite les autres comme tu aimerais être traité. Ne dis pas de méchancetés, ne harcèle personne et respecte les opinions des autres. Internet est un espace partagé !',
        emoji: '🤝',
        funFact: 'La règle d\'or d\'Internet est simple : « Agis en ligne comme tu le ferais en vrai ! »',
      },
    ],
  },

  // ============================
  // WORLD 5: AI LAB
  // ============================
  {
    id: 'lesson-ai-1',
    worldId: 'world-ai-lab',
    title: 'Qu\'est-ce que l\'IA ?',
    description: 'Découvre l\'intelligence artificielle !',
    emoji: '🧠',
    orderIndex: 0,
    slides: [
      {
        id: 'ai1-slide-1',
        title: 'L\'intelligence artificielle',
        content: 'L\'intelligence artificielle, ou IA, est quand une machine apprend à penser et à prendre des décisions, un peu comme un humain. C\'est comme si l\'ordinateur avait un cerveau !',
        emoji: '🤖',
        image: '/lessons/ai-brain.png',
        funFact: 'L\'IA existe depuis les années 1950, mais elle est devenue très puissante récemment !',
      },
      {
        id: 'ai1-slide-2',
        title: 'L\'IA au quotidien',
        content: 'Tu utilises l\'IA tous les jours sans t\'en rendre compte ! Quand ton téléphone comprend ta voix, quand Netflix te recommande un film, ou quand ton jeu vidéo adapte sa difficulté, c\'est de l\'IA !',
        emoji: '📱',
        funFact: 'Les assistants vocaux comme Siri et Alexa utilisent l\'IA pour comprendre ce que tu dis !',
      },
      {
        id: 'ai1-slide-3',
        title: 'Le Machine Learning',
        content: 'Le Machine Learning (apprentissage automatique), c\'est quand une machine apprend toute seule à partir d\'exemples. Plus tu lui montres d\'exemples, mieux elle comprend ! C\'est comme apprendre à un enfant à reconnaître les animaux.',
        emoji: '📈',
        image: '/lessons/ai-brain.png',
        funFact: 'Les voitures qui conduisent toutes seules utilisent le Machine Learning pour « voir » la route !',
      },
      {
        id: 'ai1-slide-4',
        title: 'Les limites de l\'IA',
        content: 'L\'IA est très puissante, mais elle n\'est pas parfaite. Elle ne ressent pas d\'émotions, elle ne comprend pas l\'humour et elle peut parfois se tromper. C\'est pour ça qu\'elle a toujours besoin d\'humains pour l\'aider !',
        emoji: '⚠️',
        funFact: 'L\'IA ne peut pas remplacer la créativité et l\'imagination humaine. Chaque personne est unique !',
      },
    ],
  },
  {
    id: 'lesson-ai-2',
    worldId: 'world-ai-lab',
    title: 'L\'IA créative',
    description: 'Découvre comment l\'IA peut créer !',
    emoji: '🎨',
    orderIndex: 1,
    slides: [
      {
        id: 'ai2-slide-1',
        title: 'L\'IA qui dessine',
        content: 'L\'IA peut créer des images à partir de mots ! Tu décris ce que tu veux voir, et l\'IA dessine pour toi. Elle a appris en regardant des millions d\'images créées par des humains.',
        emoji: '🖼️',
        image: '/lessons/digital-art.png',
        funFact: 'Les images générées par IA ne sont pas « volées » : l\'IA a appris les styles à partir d\'exemples, comme un élève apprend d\'un professeur !',
      },
      {
        id: 'ai2-slide-2',
        title: 'L\'IA et la musique',
        content: 'L\'IA peut aussi composer de la musique ! Elle analyse des milliers de chansons pour comprendre les mélodies et les rythmes, puis elle crée de nouvelles musiques toutes seules.',
        emoji: '🎵',
        funFact: 'L\'IA a déjà composé des musiques utilisées dans des films et des publicités !',
      },
      {
        id: 'ai2-slide-3',
        title: 'L\'IA équitable',
        content: 'Il faut faire attention : l\'IA peut reproduire les biais des humains. Si on lui apprend avec des données injustes, elle sera injuste aussi. C\'est pour ça qu\'il faut toujours vérifier et corriger l\'IA.',
        emoji: '⚖️',
        funFact: 'Les chercheurs travaillent dur pour créer des IA qui sont justes et équitables pour tout le monde !',
      },
    ],
  },

  // ============================
  // WORLD 6: ROBOT FACTORY
  // ============================
  {
    id: 'lesson-robot-1',
    worldId: 'world-robot-factory',
    title: 'Les bases de la robotique',
    description: 'Découvre le monde fascinant des robots !',
    emoji: '🤖',
    orderIndex: 0,
    slides: [
      {
        id: 'robot1-slide-1',
        title: 'Qu\'est-ce qu\'un robot ?',
        content: 'Un robot est une machine qui peut faire des tâches toute seule. Certains ressemblent à des humains, d\'autres à des voitures, et d\'autres à des animaux. Il y a plein de types de robots différents !',
        emoji: '🤖',
        image: '/lessons/robot.png',
        funFact: 'Le mot « robot » vient du tchèque « robota » qui veut dire « travail forcé » !',
      },
      {
        id: 'robot1-slide-2',
        title: 'Les parties d\'un robot',
        content: 'Un robot est composé de : capteurs (pour voir et entendre), un processeur (pour réfléchir), des actionneurs (pour bouger) et une source d\'énergie (pour avoir de la force). Comme un humain !',
        emoji: '⚙️',
        image: '/lessons/robot.png',
        funFact: 'Les capteurs d\'un robot sont comme ses yeux, ses oreilles et ses doigts. Ils lui permettent de comprendre le monde !',
      },
      {
        id: 'robot1-slide-3',
        title: 'Les robots dans la vie',
        content: 'Les robots sont partout ! Dans les usines pour fabriquer des voitures, dans les hôpitaux pour aider les médecins, dans l\'espace pour explorer, et même dans ta maison avec l\'aspirateur robot !',
        emoji: '🏭',
        image: '/lessons/robot.png',
        funFact: 'Il existe des robots qui explorent les profondeurs de l\'océan là où les humains ne peuvent pas aller !',
      },
      {
        id: 'robot1-slide-4',
        title: 'Programmer un robot',
        content: 'Pour qu\'un robot fasse quelque chose, il faut le programmer ! C\'est-à-dire lui donner des instructions étape par étape. C\'est comme du code, mais pour un vrai robot physique !',
        emoji: '📱',
        image: '/lessons/code.png',
        funFact: 'Tu peux apprendre à programmer des robots avec des jeux comme LEGO Mindstorms ou Scratch !',
      },
    ],
  },
  {
    id: 'lesson-robot-2',
    worldId: 'world-robot-factory',
    title: 'Les capteurs',
    description: 'Comment les robots perçoivent le monde !',
    emoji: '📡',
    orderIndex: 1,
    slides: [
      {
        id: 'robot2-slide-1',
        title: 'Les capteurs, c\'est quoi ?',
        content: 'Les capteurs sont les « sens » du robot. Ils lui permettent de sentir la température, la lumière, les distances et même les sons. Sans capteurs, un robot serait aveugle et sourd !',
        emoji: '👁️',
        funFact: 'Les capteurs ultrasons d\'un robot fonctionnent comme les chauves-souris pour mesurer les distances !',
      },
      {
        id: 'robot2-slide-2',
        title: 'Les types de capteurs',
        content: 'Il existe plein de capteurs différents : les caméras (pour voir), les microphones (pour entendre), les capteurs de proximité (pour sentir ce qui est près), et les accéléromètres (pour sentir le mouvement).',
        emoji: '📊',
        funFact: 'Ton téléphone a un accéléromètre : c\'est ce qui permet à l\'écran de tourner quand tu penches le téléphone !',
      },
      {
        id: 'robot2-slide-3',
        title: 'Les robots et l\'espace',
        content: 'Les robots sont très utiles dans l\'espace ! Des robots comme le rover Curiosity explorent la planète Mars, prennent des photos et font des expériences pour les scientifiques sur Terre.',
        emoji: '🚀',
        image: '/lessons/robot.png',
        funFact: 'Le robot Curiosity a été envoyé sur Mars en 2012 et il roule encore aujourd\'hui !',
      },
    ],
  },

  // ============================
  // WORLD 7: CREATOR STUDIO
  // ============================
  {
    id: 'lesson-creator-1',
    worldId: 'world-creator-studio',
    title: 'La création numérique',
    description: 'Crée avec les outils du numérique !',
    emoji: '🖌️',
    orderIndex: 0,
    slides: [
      {
        id: 'creator1-slide-1',
        title: 'L\'art numérique',
        content: 'L\'art numérique, c\'est créer des œuvres d\'art avec un ordinateur, une tablette ou un téléphone. Tu peux dessiner, peindre, créer des animations et faire de la musique, tout avec des outils numériques !',
        emoji: '🎨',
        image: '/lessons/digital-art.png',
        funFact: 'De nombreux films d\'animation comme ceux de Pixar sont créés entièrement avec des ordinateurs !',
      },
      {
        id: 'creator1-slide-2',
        title: 'Les outils de dessin',
        content: 'Il existe plein d\'outils pour créer de l\'art numérique : Paint (simple), Procreate (sur tablette), GIMP (gratuit) et Photoshop. Tu peux utiliser une tablette graphique pour dessiner comme sur du papier !',
        emoji: '🖌️',
        image: '/lessons/digital-art.png',
        funFact: 'Les tablettes graphiques détectent la pression du stylet, comme un vrai pinceau sur de la toile !',
      },
      {
        id: 'creator1-slide-3',
        title: 'La photographie numérique',
        content: 'Avec un téléphone ou un appareil photo numérique, tu peux prendre des photos puis les modifier : ajouter des effets, changer les couleurs, recadrer... C\'est de la création !',
        emoji: '📸',
        funFact: 'Chaque jour, plus de 100 millions de photos sont publiées sur Internet !',
      },
      {
        id: 'creator1-slide-4',
        title: 'La musique numérique',
        content: 'Tu peux créer de la musique avec des logiciels spéciaux : GarageBand, FL Studio, ou même des applications gratuites sur tablette. Tu peux mixer des sons, créer des mélodies et enregistrer ta voix !',
        emoji: '🎶',
        funFact: 'Beaucoup de musiciens professionnels créent leurs musiques uniquement avec un ordinateur !',
      },
    ],
  },
  {
    id: 'lesson-creator-2',
    worldId: 'world-creator-studio',
    title: 'Les formats et le partage',
    description: 'Comprendre les fichiers et partager ses créations !',
    emoji: '📁',
    orderIndex: 1,
    slides: [
      {
        id: 'creator2-slide-1',
        title: 'Les formats de fichiers',
        content: 'Chaque type de création a son format : les images utilisent JPG ou PNG, la musique utilise MP3, les vidéos utilisent MP4. Chaque format a ses avantages : certains sont plus légers, d\'autres ont plus de qualité.',
        emoji: '📂',
        funFact: 'Le format PNG permet les images transparentes, c\'est pour ça qu\'il est très utilisé sur Internet !',
      },
      {
        id: 'creator2-slide-2',
        title: 'Partager en sécurité',
        content: 'Quand tu partages tes créations sur Internet, fais attention à ne pas y mettre tes informations personnelles. Demande toujours à un parent avant de publier quelque chose en ligne.',
        emoji: '🔒',
        funFact: 'Il existe des plateformes spécialement conçues pour les enfants pour partager leurs créations en toute sécurité !',
      },
      {
        id: 'creator2-slide-3',
        title: 'Le droit d\'auteur',
        content: 'Quand quelqu\'un crée quelque chose (un dessin, une chanson, une vidéo), c\'est son œuvre et il a des droits dessus. On ne peut pas copier le travail des autres sans leur permission. C\'est le droit d\'auteur !',
        emoji: '📜',
        funFact: 'Le droit d\'auteur protège les créateurs depuis des centaines d\'années !',
      },
    ],
  },
]

// Helper function to get lessons for a specific world
export function getLessonsForWorld(worldId: string): LessonData[] {
  return LESSONS.filter((l) => l.worldId === worldId).sort((a, b) => a.orderIndex - b.orderIndex)
}
