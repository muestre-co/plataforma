// Solo se permite volver a rutas internas: evita que un enlace mande a otra página tras entrar.
export function rutaSegura(siguiente: string | null | undefined, porDefecto = "/panel"): string {
  if (!siguiente || !siguiente.startsWith("/") || siguiente.startsWith("//") || siguiente.includes("\\")) {
    return porDefecto;
  }
  return siguiente;
}
