export type EstadoEntrar = {
  paso: "correo" | "codigo";
  correo: string;
  siguiente: string;
  error?: string;
};
