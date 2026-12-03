/**
 * Resuelve la siguiente posición válida del jugador en el Hall Universitario (lobby/pasillo)
 * y el auditorio 3D. Evita teletransportaciones en esquinas: solo permite cruzar el umbral
 * de la puerta (5.55 < z < 6.25) si el jugador está alineado frente al marco (|x| <= 0.68).
 */
export function resolverPosicionAuditorio(
  actualX: number,
  actualZ: number,
  nx: number,
  nz: number,
  puertaAbierta: boolean
): { x: number; z: number } {
  // Límites del Hall Universitario interactivo (5 zonas: descanso, pasillo, preparación, recreativa)
  const HALL_MAX_X = 7.1;
  const HALL_MIN_Z = 6.35;
  const HALL_MAX_Z = 15.8;

  if (!puertaAbierta) {
    return {
      x: Math.max(-HALL_MAX_X, Math.min(HALL_MAX_X, nx)),
      z: Math.max(HALL_MIN_Z, Math.min(HALL_MAX_Z, nz))
    };
  }

  let resX = Math.max(-8.8, Math.min(8.8, nx));
  let resZ = Math.max(-5.2, Math.min(HALL_MAX_Z, nz));

  const estabaEnAuditorio = actualZ <= 5.6;
  const estabaEnPasillo = actualZ >= 6.2;

  if (estabaEnAuditorio) {
    // Desde dentro del auditorio, solo se puede cruzar hacia la puerta si estás frente al marco
    if (resZ > 5.55) {
      if (Math.abs(actualX) <= 0.68 && Math.abs(resX) <= 0.68) {
        resX = Math.max(-0.62, Math.min(0.62, resX));
      } else {
        // Bloquear suavemente contra el muro trasero sin teletransportar X
        resZ = 5.55;
      }
    }
  } else if (estabaEnPasillo) {
    resX = Math.max(-HALL_MAX_X, Math.min(HALL_MAX_X, resX));
    if (resZ < 6.25) {
      if (Math.abs(actualX) <= 0.68 && Math.abs(resX) <= 0.68) {
        resX = Math.max(-0.62, Math.min(0.62, resX));
      } else {
        resZ = 6.25;
      }
    }
  } else {
    // Dentro del umbral de la puerta (5.6 < actualZ < 6.2)
    resX = Math.max(-0.62, Math.min(0.62, resX));
  }

  // Colisión con la mesa de la comisión (incluyendo extensión del 4º puesto)
  const chocaMesa = resX > -5.5 && resX < 4.5 && resZ > -0.1 && resZ < 2.25;
  if (chocaMesa) {
    return { x: actualX, z: actualZ };
  }

  return { x: resX, z: resZ };
}
