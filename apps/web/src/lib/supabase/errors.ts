export function databaseSetupMessage(error: unknown) {
  const candidate = error as { code?: string; message?: string } | null;
  if (candidate?.code === "PGRST205" || candidate?.code === "42P01" || candidate?.code === "PGRST204" || candidate?.code === "PGRST202") {
    return "Le schéma Nafikam n’est pas encore présent dans Supabase. Consultez la migration versionnée avant de l’appliquer.";
  }
  return "Les données n’ont pas pu être chargées. Réessayez plus tard ou vérifiez la configuration Supabase.";
}
