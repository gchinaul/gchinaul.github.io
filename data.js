// Projets validés (hors examens) : date de validation et charge estimée par 42, d'après le relevé du 24/12/2026.
(function (root) {
  const PROJECTS = [
    ["2024-11-16", "Libft", 70], ["2024-11-20", "ft_printf", 55], ["2024-11-25", "get_next_line", 55],
    ["2024-11-27", "Born2beroot", 50], ["2024-12-16", "minitalk", 50], ["2024-12-31", "FdF", 60],
    ["2025-06-02", "Philosophers", 70], ["2025-07-04", "minishell", 210], ["2025-07-07", "CPP Module 00", 22],
    ["2025-07-15", "CPP Module 01", 12], ["2025-07-23", "CPP Module 02", 12], ["2025-09-15", "CPP Module 03", 12],
    ["2025-09-15", "miniRT", 280], ["2025-09-19", "NetPractice", 50], ["2025-09-24", "CPP Module 04", 12],
    ["2025-09-25", "Inception", 150], ["2025-09-29", "CPP Module 05", 25], ["2025-09-29", "CPP Module 06", 25],
    ["2025-10-01", "CPP Module 07", 25], ["2025-10-06", "CPP Module 08", 25], ["2025-10-07", "CPP Module 09", 40],
    ["2025-12-05", "webserv", 175], ["2025-12-10", "push_swap", 50], ["2026-03-11", "ft_resume", 15],
    ["2026-03-16", "ft_transcendence", 245], ["2026-03-30", "libasm", 20], ["2026-04-02", "Inception-of-Things", 200],
    ["2026-06-19", "kfs-1", 294], ["2026-06-19", "kfs-2", 294], ["2026-07-08", "woody_woodpacker", 49],
    ["2026-09-22", "malloc", 49], ["2026-09-23", "ft_malcolm", 49], ["2026-09-30", "kfs-3", 294],
    ["2026-11-27", "taskmaster", 98],
  ];
  // Le programme pas encore validé, par domaine (relevé 42 du 24/12/2026) : [nom, ce que c'est, en anglais, dépôt public].
  // ONGOING : les projets en cours, en orange (le relevé 42 marque tout « in progress »).
  // READY : terminés, pas encore validés.
  // Un projet validé quitte ces listes et rejoint PROJECTS. Les étapes du noyau sans phrase vont sur la frise.
  const ONGOING = ["CC1", "Quantum", "BADASS", "strace", "lem-ipc", "dr-quine", "ft_ping", "ft_traceroute", "ft_ssl_md5", "ft_ssl_des", "ft_ssl_rsa", "ft_linear_regression", "gomoku", "rt"];
  const READY = ["kfs-4"];
  const FIELDS = [
    ["Noyau", "Kernel", [
      ["kfs-4", "Notre noyau réagit au clavier et à la souris : les interruptions.", "Our kernel reacts to the keyboard and mouse: interrupts.", "Kernel"],
      ["kfs-5"],
      ["kfs-6"],
      ["kfs-7"],
      ["kfs-8"],
      ["kfs-9"],
      ["kfs-x"],
      ["little-penguin-1", "Premiers pas dans le noyau Linux : le compiler, lui écrire des modules.", "First steps in the Linux kernel: build it, write modules for it."],
      ["drivers-and-interrupts", "Des pilotes et des interruptions dans le noyau Linux.", "Drivers and interrupts in the Linux kernel."],
      ["filesystem", "Écrire un système de fichiers.", "Write a file system."],
      ["process-and-memory", "Les processus et la mémoire, vus de l'intérieur du système.", "Processes and memory, seen from inside the system."],
    ]],
    ["Système", "Systems", [
      ["CC1", "Un compilateur C89, écrit en partant de zéro.", "A C89 compiler written from scratch.", "CC1"],
      ["strace", "Suivre les demandes qu'un programme fait au système.", "Trace the calls a program makes to the system."],
      ["lem-ipc", "Des programmes qui jouent ensemble et se parlent par mémoire partagée.", "Programs playing together, talking through shared memory."],
      ["dr-quine", "Des programmes capables d'écrire leur propre code.", "Programs that can print their own source."],
      ["42sh", "Un shell Unix complet, bien au-delà de minishell.", "A full Unix shell, far beyond minishell."],
      ["ft_ls", "Réécrire ls, la commande qui liste les fichiers.", "Rewrite ls, the command that lists files."],
      ["ft_select", "Choisir dans une liste au clavier, dans le terminal.", "Pick from a list with the keyboard, inside the terminal."],
      ["nm", "Lire les noms de fonctions contenus dans un programme compilé.", "Read the symbol names inside a compiled program."],
      ["ft_lex", "Fabriquer en C89 l'outil qui découpe un code source en mots.", "Build in C89 the tool that splits source code into words."],
      ["ft_yacc", "Fabriquer en C89 l'outil qui en comprend la grammaire.", "Build in C89 the tool that understands its grammar."],
      ["libftpp", "Une bibliothèque C++ maison, réutilisable.", "A reusable C++ library of my own."],
      ["ft_linux", "Construire sa propre distribution Linux.", "Build a Linux distribution from scratch."],
      ["userspace_digressions", "Écrire init, le premier programme que Linux lance.", "Write init, the first program Linux starts."],
    ]],
    ["Réseaux", "Networks", [
      ["BADASS", "BGP At Doors of Autonomous Systems is Simple : simuler un réseau d'opérateur et son routage BGP.", "BGP At Doors of Autonomous Systems is Simple: simulate a carrier network and its BGP routing."],
      ["ft_ping", "Réécrire ping : une machine répond-elle ?", "Rewrite ping: is a machine answering?"],
      ["ft_traceroute", "Réécrire traceroute : par où passent les paquets.", "Rewrite traceroute: which way packets travel."],
      ["cloud-1", "Déployer un site sur un serveur distant, de façon automatique.", "Deploy a website to a remote server, automatically."],
      ["ft_nmap", "Un scanner de ports : quels services sont ouverts.", "A port scanner: which services are open."],
    ]],
    ["Sécurité", "Security", [
      ["ft_ssl_md5", "Réécrire les empreintes MD5 et SHA-256.", "Rewrite the MD5 and SHA-256 hashes."],
      ["ft_ssl_des", "Réécrire le chiffrement DES.", "Rewrite DES encryption."],
      ["ft_ssl_rsa", "Réécrire RSA, le chiffrement à clé publique.", "Rewrite RSA, public-key encryption."],
      ["boot2root", "Prendre le contrôle d'une machine volontairement vulnérable.", "Take over a deliberately vulnerable machine."],
      ["UnleashTheBox", "Des machines à forcer sur HackTheBox, en toute légalité.", "Machines to break into on HackTheBox, legally."],
      ["Cybersecurity", "Une initiation à la cybersécurité.", "An introduction to cybersecurity."],
      ["famine", "Un programme qui se recopie dans d'autres, pour comprendre les virus.", "A self-copying program, to understand viruses."],
    ]],
    ["Maths et données", "Maths and data", [
      ["Quantum", "Des algorithmes pour ordinateur quantique, essayés sur une machine d'IBM.", "Quantum computing algorithms, run on an IBM machine.", "Quantum_Computer"],
      ["ft_linear_regression", "Un premier modèle qui apprend à prédire un prix.", "A first model that learns to predict a price."],
      ["gomoku", "Une intelligence artificielle en Rust qui joue au gomoku.", "An artificial intelligence in Rust that plays gomoku."],
      ["Python for Data Science", "La science des données en Python.", "Data science in Python."],
      ["Datomic", "Les bases de données.", "Databases."],
      ["matrix", "L'algèbre linéaire, codée à la main.", "Linear algebra, coded by hand."],
      ["ready set boole", "L'algèbre de Boole et les ensembles.", "Boolean algebra and sets."],
      ["ft_kleene", "La théorie des langages formels.", "Formal language theory."],
      ["computorv1", "Résoudre des équations du second degré.", "Solve second-degree equations."],
      ["computorv2", "Un interpréteur de calcul : complexes, matrices, fonctions.", "A maths interpreter: complex numbers, matrices, functions."],
      ["Abstract_data", "Réécrire les structures de données du C++.", "Rewrite the C++ data containers."],
      ["B", "Algorithmique et rigueur.", "Algorithms and rigour."],
    ]],
    ["Graphisme", "Graphics", [
      ["rt", "Un lancer de rayons bien plus poussé que miniRT, en équipe.", "A ray tracer well beyond miniRT, as a team."],
      ["scop", "Afficher un objet 3D avec la carte graphique.", "Render a 3D object on the graphics card."],
      ["RetroEmu", "Un émulateur de Game Boy.", "A Game Boy emulator."],
    ]],
  ];
  if (typeof module !== "undefined") { module.exports = PROJECTS; module.exports.ONGOING = ONGOING; module.exports.READY = READY; module.exports.FIELDS = FIELDS; }
  else { root.PROJECTS = PROJECTS; root.ONGOING = ONGOING; root.READY = READY; root.FIELDS = FIELDS; }
})(this);
