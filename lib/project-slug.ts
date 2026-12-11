export function alternateProjectSlug(slug: string): string | null {
  switch (slug) {
    case "credit-cards":
      return "tarjetas-de-credito";

    case "tarjetas-de-credito":
      return "credit-cards";

    case "trips":
      return "viajes";

    case "viajes":
      return "trips";

    default:
      return null;
  }
}