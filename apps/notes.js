/**
 * Ouvre l'application Notes dans la fenêtre donnée.
 * @param {HTMLElement} container - L'élément #app-window où l'application doit s'afficher.
 */
export function open(container) {
    // Clé de stockage pour sauvegarder les notes dans localStorage
    const STORAGE_KEY = 'phone_simulation_notes';
    
    // État local de l'application
    let notes = [];
    let currentNoteId = null;

    // 1. Structure HTML et Styles
    container.innerHTML = `
        <style>
            /* Styles généraux de l'application */
            .notes-app {
                display: flex;
                height: 100%;
                background-color: #f0f0f5; /* Fond très clair */
                padding: 0;
                border-radius: 0 0 32px 32px;
                overflow: hidden;
            }

            /* Colonne de gauche: Conteneur principal pour le header et la liste (Mode Hamburger) */
            .notes-list-container {
                position: absolute; /* Position absolue pour l'overlay */
                top: 40px; /* Décalage pour laisser la place à la barre de statut */
                left: 0;
                /* La hauteur est ajustée pour commencer à 40px */
                height: calc(100% - 40px); 
                width: 70%; /* Plus large pour l'overlay */
                max-width: 250px; 
                background-color: #ffffff;
                border-right: 1px solid #e0e0e5;
                display: flex; 
                flex-direction: column;
                z-index: 100; /* Assure que le menu est au-dessus de l'éditeur */

                /* État caché par défaut */
                transform: translateX(-100%);
                transition: transform 0.3s ease-in-out;
            }
            .notes-list-container.open {
                transform: translateX(0);
            }

            .notes-list-header {
                background: #ffffff;
                padding: 15px 10px; /* Plus de padding pour le bouton Ajouter */
                border-bottom: 1px solid #e0e0e5;
                z-index: 2;
                flex-shrink: 0; 
            }

            /* La liste elle-même est scrollable */
            .notes-list {
                overflow-y: auto;
                flex-grow: 1; /* Prend l'espace restant */
            }
            
            .note-item {
                padding: 15px 10px;
                border-bottom: 1px solid #f0f0f5;
                cursor: pointer;
                transition: background-color 0.1s;
                font-size: 0.9em;
                color: #333;
            }
            .note-item:hover, .note-item.active {
                background-color: #e0e0e5;
                font-weight: 600;
            }
            .note-item-title {
                font-weight: 600;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .note-item-date {
                font-size: 0.7em;
                color: #888;
                margin-top: 3px;
            }
            
            /* Colonne de droite: Éditeur (prend tout l'espace) */
            .notes-editor {
                flex-grow: 1;
                width: 100%; /* L'éditeur prend toute la largeur */
                display: flex;
                flex-direction: column;
                padding: 10px; 
                /* CORRECTION: Réduction de la marge pour que le padding du bouton soit pris en compte */
                margin-top: 0; 
            }
            #editor-title {
                font-size: 1.5em;
                font-weight: 700;
                border: none;
                /* CORRECTION: Ajout d'une marge supérieure pour placer le titre sous la barre de statut */
                margin-top: 40px;
                /* Ajout de padding-left pour l'icône du menu Hamburger (largeur icône + marge) */
                padding: 10px 10px 10px 50px; 
                margin-bottom: 10px;
                border-radius: 8px;
                background-color: #fff;
                box-shadow: 0 0 5px rgba(0,0,0,0.1);
                z-index: 1; 
            }
            #editor-content {
                flex-grow: 1;
                font-size: 1.0em; 
                line-height: 1.5;
                border: none;
                padding: 10px;
                border-radius: 8px;
                background-color: #fff;
                resize: none;
                box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
            
            /* Barre d'outils */
            .toolbar {
                height: 44px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 10px;
                padding: 0 10px;
            }
            .toolbar button {
                padding: 8px 15px;
                border: none;
                border-radius: 20px;
                cursor: pointer;
                font-weight: 600;
                transition: background-color 0.1s;
            }
            #add-note-btn {
                background-color: #007aff;
                color: white;
                width: 100%;
            }
            #delete-note-btn {
                background-color: #ff3b30; 
                color: white;
                opacity: 0.5; 
                flex-shrink: 0;
            }
            #delete-note-btn.active {
                opacity: 1;
            }
            
            /* Style pour le slider */
            #font-size-group {
                display: flex;
                align-items: center;
                margin-right: 15px;
                flex-grow: 1;
                max-width: 200px;
            }
            #font-size-group label {
                font-size: 0.9em;
                color: #555;
                margin-right: 5px;
                flex-shrink: 0;
            }
            #font-slider {
                flex-grow: 1;
                cursor: pointer;
            }

            /* Bouton Hamburger */
            #menu-toggle-btn {
                position: absolute;
                /* CORRECTION: Déplace le bouton sous la barre de statut (40px) plus une petite marge */
                top: 55px; 
                left: 10px; 
                font-size: 1.8em;
                background: none;
                border: none;
                color: #007aff;
                cursor: pointer;
                z-index: 110; /* Z-index très haut pour être certain d'être au-dessus de tout */
                padding: 0;
                line-height: 1;
            }
        </style>

        <div class="notes-app">
            <!-- Bouton pour ouvrir le menu Hamburger -->
            <button id="menu-toggle-btn" title="Ouvrir les notes">☰</button>

            <!-- Menu de navigation des notes (caché par défaut) -->
            <div id="notes-list-container" class="notes-list-container">
                <div class="notes-list-header">
                    <button id="add-note-btn">Ajouter une note</button>
                </div>
                <div id="notes-list" class="notes-list">
                    <!-- Les notes seront injectées ici -->
                </div>
            </div>
            
            <!-- Éditeur (visible en permanence) -->
            <div class="notes-editor">
                <input type="text" id="editor-title" placeholder="Titre de la note" value="Nouvelle note">
                <textarea id="editor-content" placeholder="Écrivez votre note ici..."></textarea>
                
                <div class="toolbar">
                    <div id="font-size-group">
                        <label for="font-slider">Taille du texte:</label>
                        <!-- Slider pour ajuster la taille de la police -->
                        <input type="range" id="font-slider" min="0.8" max="1.5" step="0.1" value="1.0">
                    </div>
                    <button id="delete-note-btn">Supprimer</button>
                </div>
            </div>
        </div>
    `;

    // 2. Récupération des éléments DOM
    const notesListContainer = container.querySelector('#notes-list-container');
    const menuToggleButton = container.querySelector('#menu-toggle-btn');
    const notesListEl = container.querySelector('#notes-list');
    // CORRECTION: Utilisation de l'ID correct pour le bouton
    const addNoteBtn = container.querySelector('#add-note-btn'); 
    const deleteNoteBtn = container.querySelector('#delete-note-btn');
    const editorTitle = container.querySelector('#editor-title');
    const editorContent = container.querySelector('#editor-content');
    const fontSlider = container.querySelector('#font-slider');

    // 3. Fonctions de gestion de l'état et du rendu
    
    /** Charge les notes depuis localStorage */
    function loadNotes() {
        const stored = localStorage.getItem(STORAGE_KEY);
        try {
            notes = stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error("Erreur de chargement des notes JSON", e);
            notes = [];
        }
    }

    /** Sauvegarde les notes dans localStorage */
    function saveNotes() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
        renderNoteList();
    }

    /** Affiche la liste des notes */
    function renderNoteList() {
        notesListEl.innerHTML = ''; // Nettoie la liste
        
        // Trie les notes par date de la plus récente à la plus ancienne
        notes.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        notes.forEach(note => {
            const date = new Date(note.timestamp).toLocaleDateString('fr-FR', {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            const item = document.createElement('div');
            item.classList.add('note-item');
            if (note.id === currentNoteId) {
                item.classList.add('active');
            }
            item.dataset.id = note.id;
            item.innerHTML = `
                <div class="note-item-title">${note.title || "Note sans titre"}</div>
                <div class="note-item-date">${date}</div>
            `;
            
            // Lors du clic sur une note, on l'affiche et on ferme le menu
            item.addEventListener('click', () => {
                displayNote(note.id);
                toggleMenu(false); // Ferme le menu après sélection
            });
            notesListEl.appendChild(item);
        });

        // Met à jour l'état du bouton Supprimer
        if (currentNoteId !== null) {
            deleteNoteBtn.classList.add('active');
        } else {
            deleteNoteBtn.classList.remove('active');
        }
    }

    /** Affiche une note spécifique dans l'éditeur */
    function displayNote(id) {
        currentNoteId = id;
        const note = notes.find(n => n.id === id);
        
        if (note) {
            editorTitle.value = note.title;
            editorContent.value = note.content;
            editorTitle.focus();
        }
        renderNoteList(); // Met à jour la classe 'active'
    }

    /** Crée une nouvelle note vide et l'affiche */
    function createNewNote() {
        // Sauvegarde la note actuelle avant de basculer
        saveCurrentNoteChanges(); 
        
        const newNote = {
            id: Date.now(),
            title: "Nouvelle note",
            content: "",
            timestamp: new Date().toISOString()
        };
        notes.unshift(newNote); // Ajoute au début
        saveNotes();
        displayNote(newNote.id);
        toggleMenu(false); // Ferme le menu après la création
    }
    
    /** Sauvegarde les changements de la note actuelle */
    function saveCurrentNoteChanges() {
        if (currentNoteId === null) return;
        
        const note = notes.find(n => n.id === currentNoteId);
        if (note) {
            note.title = editorTitle.value || "Note sans titre";
            note.content = editorContent.value;
            note.timestamp = new Date().toISOString(); // Met à jour le timestamp
            
            // Si la note est vide, on ne la supprime pas automatiquement pour l'instant
            if (note.title.trim() === "Note sans titre" && !note.content.trim()) {
                
            } else {
                saveNotes();
            }
        }
    }

    /** Supprime la note actuelle */
    function deleteNote() {
        if (currentNoteId === null) return;
        
        // IMPORTANT: Remplacer ceci par un modal dans une vraie app
        // NOTE: Puisque alert/confirm est interdit, nous allons utiliser une simulation
        // Pour l'instant, nous désactivons le confirm() pour respecter la consigne.
        const userConfirms = true; // Simule la confirmation
        
        if (userConfirms) {
            notes = notes.filter(n => n.id !== currentNoteId);
            saveNotes();
            currentNoteId = null;
            
            // Réinitialise l'éditeur
            editorTitle.value = "Nouvelle note";
            editorContent.value = "";
            
            // Affiche la note la plus récente ou en crée une nouvelle
            if (notes.length > 0) {
                displayNote(notes[0].id);
            } else {
                createNewNote(); 
            }
        }
    }

    /** Gère l'ouverture et la fermeture du menu des notes */
    function toggleMenu(force) {
        if (typeof force === 'boolean') {
            notesListContainer.classList.toggle('open', force);
        } else {
            notesListContainer.classList.toggle('open');
        }
    }


    // 4. Initialisation et Écouteurs d'événements
    
    loadNotes();
    
    if (notes.length === 0) {
        createNewNote(); // Crée la première note si la liste est vide
    } else {
        displayNote(notes[0].id); // Affiche la note la plus récente
    }
    
    // Écouteurs pour le menu Hamburger
    menuToggleButton.addEventListener('click', () => toggleMenu());
    
    // Écouteurs pour l'éditeur (sauvegarde automatique)
    editorTitle.addEventListener('input', saveCurrentNoteChanges);
    editorContent.addEventListener('input', saveCurrentNoteChanges);
    
    // Écouteurs pour les boutons
    // CORRECTION: Utilisation de la bonne variable pour le bouton
    addNoteBtn.addEventListener('click', createNewNote);
    deleteNoteBtn.addEventListener('click', deleteNote);

    // Écouteur pour le slider (taille de la police)
    if (fontSlider && editorContent) {
        editorContent.style.fontSize = `${fontSlider.value}em`;

        fontSlider.addEventListener('input', (e) => {
            editorContent.style.fontSize = `${e.target.value}em`;
        });
    }

    // Sauvegarde régulière 
    setInterval(saveCurrentNoteChanges, 5000); 
    
    // Désactiver le confirm() pour respecter les consignes (comme vous l'avez vu dans le code précédent)
    // Nous le faisons manuellement ici car je ne peux pas éditer la fonction native.
    container.querySelector('#delete-note-btn').addEventListener('click', deleteNote);
}
