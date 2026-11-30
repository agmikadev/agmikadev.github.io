export const NO_MISSIONS_ERROR = "[ERRO]: Nenhuma missão registrada nos arquivos.";

export const getSkillColor = (value: number): string => {
  if (value >= 90) return "hsl(var(--skill-tier-1))";
  if (value >= 75) return "hsl(var(--skill-tier-2))";
  if (value >= 50) return "hsl(var(--skill-tier-3))";
  return "hsl(var(--skill-tier-4))";
};
