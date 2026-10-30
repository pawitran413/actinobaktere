interface MascotProps {
  width: number;
  /** 'g' = green uniform, 'b' = brown uniform with bear-ear hat */
  variant?: "g" | "b";
}
import hirono1 from "../../assets/hirono1.png";
import hirono2 from "../../assets/hirono2.png";

export function Mascot({ width, variant = "g" }: MascotProps) {
  const br = variant === "b";

  return br ? (
    <img src={hirono2} alt="hirono-mascot" width={width} />
  ) : (
    <img src={hirono1} alt="hirono-mascot" width={width} />
  );
}
