/* ===== Configuration du suivi des visites (Supabase) =====
   Renseignez ces 3 valeurs après avoir créé votre projet Supabase
   (voir le fichier SETUP-STATS.md). Tant que SUPABASE_URL est vide,
   aucune visite n'est enregistrée et admin.html affiche des données d'exemple. */
window.STATS_CONFIG = {
  SUPABASE_URL: "https://bvrewzgfldppugiutjuf.supabase.co",          // ex. https://abcdxyz.supabase.co
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ2cmV3emdmbGRwcHVnaXV0anVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNzMxMzYsImV4cCI6MjA5NDg0OTEzNn0.MMJ3fD99htYkdY47WSSCHoMEYSswSEjsUSr4xa5RAc0",     // clé "anon public" (Project Settings → API)
  ADMIN_EMAIL: "yasmineboumaiza92@gmail.com",
  GEO: true                  // pays/ville approximatifs via ipwho.is (l'adresse IP n'est jamais enregistrée)
};
