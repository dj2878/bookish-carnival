const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Autorise ton site web à envoyer des données au serveur
app.use(cors());
app.use(express.json());

// Connexion à Supabase avec les clés CACHÉES dans le fichier .env
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

// Route pour recevoir les demandes du formulaire de contact
app.post('/api/reserver', async (req, res) => {
    try {
        const { nom, email, date_event, lieu, formule, prix, message } = req.body;

        // 1. Vérification de sécurité (Disponibilité)
        const { data: existing } = await supabase
            .from('reservations')
            .select('id')
            .eq('date_evenement', date_event)
            .eq('statut', 'Signé');

        if (existing && existing.length > 0) {
            return res.status(400).json({ error: "Désolé, cette date est déjà réservée." });
        }

        // 2. Enregistrement en base de données
        const { error } = await supabase
            .from('reservations')
            .insert([{
                client_nom: nom,
                client_email: email,
                date_evenement: date_event,
                lieu: lieu,
                formule: formule,
                prix: prix,
                statut: 'Demande'
            }]);

        if (error) throw error;

        res.status(200).json({ message: "Demande de devis bien reçue !" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur lors de l'enregistrement." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur DJ 28 lancé sur le port ${PORT}`));